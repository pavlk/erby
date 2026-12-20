port module Main exposing (main)

import Audit
import Codegen
import Dict exposing (Dict)
import Json.Decode as D
import Json.Encode as E
import Overrides exposing (OverrideMap)
import Sources.HeraldReg as HeraldReg
import Sources.Homepage as Homepage
import Sources.Wiki as Wiki
import Types exposing (..)
import Wikidata

port sendCommand : E.Value -> Cmd msg
port recvEvent : (E.Value -> msg) -> Sub msg

type Stage
    = CheckDirect (List String)
    | CheckWikiApi (List String)
    | CheckWikiFiles (List String)
    | CheckHeraldSearch
    | CheckHeraldDetails (List Int)
    | CheckHeraldUrls (List String)
    | CheckHomepage
    | CheckHomepageUrls (List String)

type alias Job = { place : PlaceNorm, kind : MediaKind, stage : Stage, best : MediaResult }
type alias Model =
    { offline : Bool, slow : Bool, overrides : OverrideMap, cache : Dict ( String, String ) CachedFile
    , places : List PlaceNorm, pending : List ( PlaceNorm, MediaKind ), jobs : Dict String Job
    , results : Dict String ( Maybe MediaResult, Maybe MediaResult ), doneCount : Int
    }
type Msg = Event E.Value

main : Program Flags Model Msg
main = Platform.worker { init = init, update = update, subscriptions = \_ -> recvEvent Event }

init : Flags -> ( Model, Cmd Msg )
init flags =
    let
        places = Wikidata.normalizeRawTsv flags.rawTsv
        cache = flags.existingCache |> List.map (\c -> ( ( c.kind, c.slug ), c )) |> Dict.fromList
        queue = List.concatMap (\p -> [ ( p, Coat ), ( p, Flag ) ]) places
    in
    fillPool [] { offline = flags.offline, slow = flags.slow, overrides = Overrides.parseOverrides flags.overridesTsv, cache = cache, places = places, pending = queue, jobs = Dict.empty, results = Dict.empty, doneCount = 0 }

recordResult : PlaceNorm -> MediaKind -> MediaResult -> Model -> Model
recordResult p kind res model =
    let
        ( coa, flag ) = Dict.get p.slug model.results |> Maybe.withDefault ( Nothing, Nothing )
        updated = if kind == Coat then ( Just res, flag ) else ( coa, Just res )
    in
    { model | results = Dict.insert p.slug updated model.results, doneCount = model.doneCount + 1 }

fillPool : List (Cmd Msg) -> Model -> ( Model, Cmd Msg )
fillPool cmds model =
    if Dict.size model.jobs >= 48 then
        ( model, Cmd.batch cmds )
    else
        case model.pending of
            ( p, kind ) :: rest ->
                let
                    kStr = if kind == Coat then "coa" else "flag"
                    jid = p.slug ++ ":" ++ kStr
                    cached = Dict.get ( kStr, p.slug ) model.cache
                    best = { path = Maybe.withDefault "" (Maybe.map .path cached), dim = Maybe.withDefault "0x0" (Maybe.map .dim cached), score = Maybe.withDefault 0 (Maybe.map .score cached) }
                    wfile = if kind == Coat then p.coaFile else p.flagFile
                    direct = List.filterMap identity [ Overrides.getOverride kind p.slug model.overrides, if String.isEmpty wfile then Nothing else Just (Wiki.commonsFileApiUrl wfile) ]
                    job = { place = p, kind = kind, stage = CheckDirect direct, best = best }
                in
                if model.offline || (not model.slow && best.score > 0) || best.score >= 100000000 then
                    fillPool cmds (recordResult p kind best { model | pending = rest })
                else
                    let ( mNext, cmd ) = stepJob jid job { model | pending = rest }
                    in fillPool (cmd :: cmds) mNext

            [] ->
                if Dict.isEmpty model.jobs && List.isEmpty cmds then
                    let ordered = List.filterMap (\p -> Dict.get p.slug model.results |> Maybe.andThen (\( c, f ) -> Maybe.map2 (\coa flag -> { place = p, coa = coa, flag = flag }) c f)) model.places
                    in ( model, sendCommand (E.object [ ( "type", E.string "finish" ), ( "auditTsv", E.string (Audit.toAuditTsv ordered) ), ( "allPlacesElm", E.string (Codegen.emitAllPlaces ordered) ), ( "summary", E.string (Audit.formatSummary ordered) ) ]) )
                else
                    ( model, Cmd.batch cmds )

completeJob : String -> Job -> Model -> ( Model, Cmd Msg )
completeJob jid job model =
    fillPool [] (recordResult job.place job.kind job.best { model | jobs = Dict.remove jid model.jobs })

stepJob : String -> Job -> Model -> ( Model, Cmd Msg )
stepJob jid job model =
    if job.best.score >= 100000000 then
        completeJob jid job model
    else
        case job.stage of
            CheckDirect (u :: rest) ->
                let mode = if String.contains "wikimedia.org/w/api.php" u then "text" else "media"
                in ( { model | jobs = Dict.insert jid { job | stage = CheckDirect rest } model.jobs }, fetchCmd mode jid u model )
            CheckDirect [] ->
                if job.best.score > 0 then stepJob jid { job | stage = CheckHeraldSearch } model
                else stepJob jid { job | stage = CheckWikiApi (Wiki.apiUrls job.place) } model
            CheckWikiApi (wu :: rest) -> ( { model | jobs = Dict.insert jid { job | stage = CheckWikiApi rest } model.jobs }, fetchCmd "text" jid wu model )
            CheckWikiApi [] -> stepJob jid { job | stage = CheckHeraldSearch } model
            CheckWikiFiles (fn :: rest) -> ( { model | jobs = Dict.insert jid { job | stage = CheckWikiFiles rest } model.jobs }, fetchCmd "text" jid (Wiki.commonsFileApiUrl fn) model )
            CheckWikiFiles [] -> stepJob jid { job | stage = CheckHeraldSearch } model
            CheckHeraldSearch ->
                ( { model | jobs = Dict.insert jid { job | stage = CheckHeraldDetails [] } model.jobs }, fetchCmd "html" jid (HeraldReg.searchUrl job.place.name) model )
            CheckHeraldDetails (id :: rest) ->
                ( { model | jobs = Dict.insert jid { job | stage = CheckHeraldDetails rest } model.jobs }, fetchCmd "html" jid (HeraldReg.detailUrl id) model )
            CheckHeraldDetails [] -> stepJob jid { job | stage = CheckHomepage } model
            CheckHeraldUrls (u :: rest) ->
                ( { model | jobs = Dict.insert jid { job | stage = CheckHeraldUrls rest } model.jobs }, fetchCmd "media" jid u model )
            CheckHeraldUrls [] -> stepJob jid { job | stage = CheckHomepage } model
            CheckHomepage ->
                if String.isEmpty job.place.site then completeJob jid job model
                else ( { model | jobs = Dict.insert jid { job | stage = CheckHomepageUrls [] } model.jobs }, fetchCmd "html" jid job.place.site model )
            CheckHomepageUrls (u :: rest) ->
                ( { model | jobs = Dict.insert jid { job | stage = CheckHomepageUrls rest } model.jobs }, fetchCmd "media" jid u model )
            CheckHomepageUrls [] -> completeJob jid job model

fetchCmd : String -> String -> String -> Model -> Cmd Msg
fetchCmd mode jid url model =
    sendCommand (E.object [ ( "type", E.string mode ), ( "jid", E.string jid ), ( "url", E.string url ), ( "done", E.int model.doneCount ), ( "total", E.int (List.length model.places * 2) ), ( "dir", E.string (if String.endsWith ":coa" jid then "media/coats" else "media/flags") ), ( "slug", E.string (String.split ":" jid |> List.head |> Maybe.withDefault "") ) ])

update : Msg -> Model -> ( Model, Cmd Msg )
update (Event val) model =
    let
        jid = D.decodeValue (D.field "jid" D.string) val |> Result.withDefault ""
        body = D.decodeValue (D.field "body" D.string) val |> Result.withDefault ""
    in
    case Dict.get jid model.jobs of
        Nothing -> ( model, Cmd.none )
        Just job -> case D.decodeValue (D.field "type" D.string) val of
            Ok "text" -> case job.stage of
                CheckWikiApi _ ->
                    let files = Wiki.extractCandidates job.kind body
                    in if List.isEmpty files then stepJob jid job model else stepJob jid { job | stage = CheckWikiFiles files } model
                _ -> case Wiki.decodeImageInfo job.best.score body of
                    Just cand -> ( model, fetchCmd "media" jid cand.url model )
                    Nothing -> stepJob jid job model
            Ok "html" -> case job.stage of
                CheckHeraldDetails [] -> stepJob jid { job | stage = CheckHeraldDetails (HeraldReg.extractSearchIds body) } model
                CheckHeraldDetails _ -> stepJob jid { job | stage = CheckHeraldUrls (HeraldReg.extractDetailUrls job.kind body) } model
                _ -> stepJob jid { job | stage = CheckHomepageUrls (Homepage.extractCandidates job.kind job.place.site body |> List.map .url) } model
            Ok "media" ->
                let sc = D.decodeValue (D.field "score" D.int) val |> Result.withDefault 0
                    best = if sc > job.best.score then { path = D.decodeValue (D.field "path" D.string) val |> Result.withDefault "", dim = D.decodeValue (D.field "dim" D.string) val |> Result.withDefault "0x0", score = sc } else job.best
                in stepJob jid { job | best = best } model
            _ -> ( model, Cmd.none )
