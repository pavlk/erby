port module Main exposing (main)

import Audit
import Dedup
import Codegen
import Dict exposing (Dict)
import Json.Decode as D
import Json.Encode as E
import Learn
import Overrides exposing (ParsedOverrides)
import Sources.Homepage as Homepage
import Sources.Wiki as Wiki
import Types exposing (..)
import Wikidata

port sendCommand : E.Value -> Cmd msg
port recvEvent : (E.Value -> msg) -> Sub msg

type Stage
    = CheckDirect (List String)
    | CheckWikiApi (List String)
    | CheckPrefixApi (List String)
    | CheckWikiFiles (List ( String, String ))
    | CheckHomepage
    | CheckHomepageUrls (List String)

type alias Job =
    { place : PlaceNorm
    , kind : MediaKind
    , stage : Stage
    , best : MediaResult
    , rawFiles : List String
    , alts : List AltFile
    , currentFile : String
    }

type alias Model =
    { iso2 : String
    , iso3 : String
    , offline : Bool
    , slow : Bool
    , limit : Int
    , startedNet : Int
    , wikiLangs : List String
    , coatPrefixes : List String
    , targetGood : Int
    , overrides : ParsedOverrides
    , newDups : List ( String, String )
    , weights : Learn.Weights
    , cache : Dict ( String, String ) CachedFile
    , altCache : Dict String (List AltFile)
    , places : List PlaceNorm
    , pending : List ( PlaceNorm, MediaKind )
    , jobs : Dict String Job
    , results : Dict String ( Maybe ( MediaResult, List AltFile ), Maybe MediaResult )
    , doneCount : Int
    , goodCount : Int
    }

type Msg = Event E.Value

main : Program Flags Model Msg
main =
    Platform.worker { init = init, update = update, subscriptions = \_ -> recvEvent Event }


mergeAlts : List AltFile -> List AltFile
mergeAlts list =
    let
        step alt ( byKey, noKey ) =
            if String.isEmpty alt.visualKey then
                if List.any (\a -> a.file == alt.file) noKey then ( byKey, noKey ) else ( byKey, noKey ++ [ alt ] )
            else
                case Dict.get alt.visualKey byKey of
                    Nothing -> ( Dict.insert alt.visualKey alt byKey, noKey )
                    Just prev ->
                        if alt.score > prev.score then
                            ( Dict.insert alt.visualKey alt byKey, noKey )
                        else
                            ( byKey, noKey )
        ( keptMap, rest ) = List.foldl step ( Dict.empty, [] ) list
    in
    (Dict.values keptMap ++ rest) |> List.sortBy (\a -> -a.score)

init : Flags -> ( Model, Cmd Msg )
init flags =
    let
        places = Wikidata.normalizeRawTsv flags.rawTsv
        parsedOverrides = Overrides.parseOverrides flags.overridesTsv
        deduped = Dedup.filterFlagDuplicates flags.iso2 parsedOverrides flags.existingCache
        primaryCache =
            deduped.cleanCache
                |> List.filter (not << .isAlt)
                |> List.map (\c -> ( ( c.kind, c.slug ), c ))
                |> Dict.fromList

        altCache =
            deduped.cleanCache
                |> List.filter (\c -> c.kind == "coa")
                |> List.foldl
                    (\c acc -> Dict.update c.slug (\prev -> Just (mergeAlts (Maybe.withDefault [] prev ++ [ { file = c.file, commons = c.file, score = c.score, visualKey = c.visualKey } ]))) acc)
                    Dict.empty

        queue = List.concatMap (\p -> [ ( p, Coat ), ( p, Flag ) ]) places
        langs = if List.isEmpty flags.wikiLangs then [ flags.wikiLang ] else flags.wikiLangs
    in
    fillPool []
        { iso2 = flags.iso2
        , iso3 = flags.iso3
        , offline = flags.offline
        , slow = flags.slow
        , limit = flags.limit
        , startedNet = 0
        , wikiLangs = langs
        , coatPrefixes = flags.coatPrefixes
        , targetGood = if flags.targetGood > 0 then flags.targetGood else 1000
        , overrides = parsedOverrides
        , newDups = deduped.newDups
        , weights = Learn.train flags.trainingData
        , cache = primaryCache
        , altCache = altCache
        , places = places
        , pending = queue
        , jobs = Dict.empty
        , results = Dict.empty
        , doneCount = 0
        , goodCount = 0
        }

recordResult : PlaceNorm -> MediaKind -> MediaResult -> List AltFile -> Model -> Model
recordResult p kind res alts model =
    let
        ( coa, flag ) = Dict.get p.slug model.results |> Maybe.withDefault ( Nothing, Nothing )
        updated = if kind == Coat then ( Just ( res, alts ), flag ) else ( coa, Just res )
        prevScore = coa |> Maybe.map (Tuple.first >> .score) |> Maybe.withDefault 0
        isNewGood = kind == Coat && res.score >= 360000 && prevScore < 360000
        nextGood = model.goodCount + (if isNewGood then 1 else 0)
        nextPending = if nextGood >= model.targetGood then [] else model.pending
    in
    { model | results = Dict.insert p.slug updated model.results, doneCount = model.doneCount + 1, goodCount = nextGood, pending = nextPending }

fillPool : List (Cmd Msg) -> Model -> ( Model, Cmd Msg )
fillPool cmds model =
    if Dict.size model.jobs >= 24 then
        ( model, Cmd.batch cmds )
    else
        case model.pending of
            ( p, kind ) :: rest ->
                let
                    kStr = if kind == Coat then "coa" else "flag"
                    jid = p.slug ++ ":" ++ kStr
                    cached = Dict.get ( kStr, p.slug ) model.cache
                    best =
                        { path = Maybe.withDefault "" (Maybe.map .path cached)
                        , dim = Maybe.withDefault "0x0" (Maybe.map .dim cached)
                        , score = Maybe.withDefault 0 (Maybe.map .score cached)
                        , contentHash = Maybe.withDefault "" (Maybe.map .contentHash cached)
                        }
                    existingAlts = if kind == Coat then Dict.get p.slug model.altCache |> Maybe.withDefault [] else []
                    isManualLocked = kind == Coat && best.score > 0 && Overrides.hasPlaceOverride p.name model.overrides
                    wfile = if isManualLocked then "" else if kind == Coat then p.coaFile else p.flagFile
                    direct = List.filterMap identity [ Overrides.getMediaOverride kind p.slug model.overrides, if String.isEmpty wfile then Nothing else Just (Wiki.commonsFileApiUrl wfile) ]
                    job = { place = p, kind = kind, stage = if isManualLocked then CheckHomepageUrls [] else CheckDirect direct, best = best, rawFiles = if String.isEmpty wfile then [] else [ wfile ], alts = existingAlts, currentFile = wfile }
                    isAlreadyGood = best.score >= 360000 || Overrides.isExplicitGood p.name model.overrides
                    overLimit = model.limit > 0 && model.startedNet >= model.limit
                    skipNet = model.offline || overLimit || (not model.slow && best.score > 0) || isAlreadyGood
                in
                if skipNet then
                    fillPool cmds (recordResult p kind best existingAlts { model | pending = rest })
                else
                    let
                        nextStarted = if kind == Coat then model.startedNet + 1 else model.startedNet
                        ( mNext, cmd ) = stepJob jid job { model | pending = rest, startedNet = nextStarted }
                    in
                    fillPool (cmd :: cmds) mNext

            [] ->
                if Dict.isEmpty model.jobs && List.isEmpty cmds then
                    let
                        rankRow r =
                            if r.coa.score >= 100000000 then 0
                            else if r.coa.score >= 360000 then 1
                            else if r.coa.score >= 90000 then 2
                            else if r.coa.score >= 22500 then 3
                            else if r.coa.score > 1 then 4
                            else if r.coa.score == 1 then 5
                            else 6

                        ordered =
                            model.places
                                |> List.filterMap (\p ->
                                    Dict.get p.slug model.results
                                        |> Maybe.andThen (\( c, f ) ->
                                            Maybe.map2 (\( coa, alts ) flag -> { place = p, coa = coa, flag = flag, alternatives = alts }) c f
                                           )
                                   )
                                |> List.sortBy (\r -> ( rankRow r, if r.place.tier == "town" then 0 else 1, r.place.name ))
                    in
                    ( model
                    , sendCommand
                        (E.object
                            [ ( "type", E.string "finish" )
                            , ( "auditTsv", E.string (Audit.toAuditTsv ordered) )
                            , ( "placesJson", E.string (Codegen.emitPlacesJson model.overrides ordered) )
                            , ( "weightsJson", E.string (Learn.encodeWeights model.weights) )
                            , ( "summary", E.string (Audit.formatSummary model.iso2 ordered) )
                            , ( "newDups", E.list (\( k, v ) -> E.list E.string [ k, v ]) model.newDups )
                            ]
                        )
                    )
                else
                    ( model, Cmd.batch cmds )

completeJob : String -> Job -> Model -> ( Model, Cmd Msg )
completeJob jid job model =
    fillPool [] (recordResult job.place job.kind job.best job.alts { model | jobs = Dict.remove jid model.jobs })


expandFileUrls : List String -> List String -> List ( String, String )
expandFileUrls langs files =
    List.concatMap
        (\fn -> ( fn, Wiki.commonsFileApiUrl fn ) :: List.map (\l -> ( fn, Wiki.localFileApiUrl l fn )) langs)
        files

stepJob : String -> Job -> Model -> ( Model, Cmd Msg )
stepJob jid job model =
    let
        maxAlts = if model.goodCount >= 1000 then 2 else 4
    in
    if job.kind == Flag && job.best.score >= 100000000 then
        completeJob jid job model
    else if job.kind == Coat && (job.best.score >= 100000000 || List.length job.alts >= maxAlts) then
        completeJob jid job model
    else
        case job.stage of
            CheckDirect (u :: rest) ->
                let mode = if String.contains "/w/api.php" u then "text" else "media"
                in ( { model | jobs = Dict.insert jid { job | stage = CheckDirect rest } model.jobs }, fetchCmd mode jid u 0 model )

            CheckDirect [] ->
                if job.kind == Flag && job.best.score > 0 then
                    completeJob jid job model
                else
                    stepJob jid { job | stage = CheckWikiApi (List.concatMap (\l -> Wiki.apiUrls model.iso2 l job.place) model.wikiLangs) } model

            CheckWikiApi (wu :: rest) ->
                ( { model | jobs = Dict.insert jid { job | stage = CheckWikiApi rest } model.jobs }, fetchCmd "text" jid wu 0 model )

            CheckWikiApi [] ->
                if job.kind == Coat then
                    stepJob jid { job | stage = CheckPrefixApi (Wiki.prefixApiUrls model.iso2 model.iso3 model.coatPrefixes model.weights job.place) } model
                else
                    stepJob jid { job | stage = CheckWikiFiles (expandFileUrls model.wikiLangs (List.take 3 job.rawFiles)) } model

            CheckPrefixApi (pu :: rest) ->
                ( { model | jobs = Dict.insert jid { job | stage = CheckPrefixApi rest } model.jobs }, fetchCmd "text" jid pu 0 model )

            CheckPrefixApi [] ->
                let ranked = Wiki.rankFiles model.iso2 model.iso3 model.weights job.place job.rawFiles
                in stepJob jid { job | stage = CheckWikiFiles (expandFileUrls model.wikiLangs (List.take 4 ranked)) } model

            CheckWikiFiles (( fn, apiUrl ) :: rest) ->
                let nextJob = { job | stage = CheckWikiFiles rest, currentFile = fn }
                in ( { model | jobs = Dict.insert jid nextJob model.jobs }, fetchCmd "text" jid apiUrl (List.length job.alts) model )

            CheckWikiFiles [] ->
                if job.best.score > 0 || String.isEmpty job.place.site then
                    completeJob jid job model
                else
                    ( { model | jobs = Dict.insert jid { job | stage = CheckHomepageUrls [] } model.jobs }, fetchCmd "html" jid job.place.site 0 model )

            CheckHomepage ->
                if String.isEmpty job.place.site then completeJob jid job model
                else ( { model | jobs = Dict.insert jid { job | stage = CheckHomepageUrls [] } model.jobs }, fetchCmd "html" jid job.place.site 0 model )

            CheckHomepageUrls (u :: rest) ->
                ( { model | jobs = Dict.insert jid { job | stage = CheckHomepageUrls rest, currentFile = u } model.jobs }, fetchCmd "media" jid u (List.length job.alts) model )

            CheckHomepageUrls [] ->
                completeJob jid job model

fetchCmd : String -> String -> String -> Int -> Model -> Cmd Msg
fetchCmd mode jid url altIdx model =
    sendCommand
        (E.object
            [ ( "type", E.string mode )
            , ( "jid", E.string jid )
            , ( "url", E.string url )
            , ( "altIdx", E.int altIdx )
            , ( "done", E.int model.doneCount )
            , ( "total", E.int (List.length model.places * 2) )
            , ( "dir", E.string (if String.endsWith ":coa" jid then "media/coats" else "media/flags") )
            , ( "slug", E.string (String.split ":" jid |> List.head |> Maybe.withDefault "") )
            ]
        )

update : Msg -> Model -> ( Model, Cmd Msg )
update (Event val) model =
    let
        jid = D.decodeValue (D.field "jid" D.string) val |> Result.withDefault ""
        body = D.decodeValue (D.field "body" D.string) val |> Result.withDefault ""
    in
    case Dict.get jid model.jobs of
        Nothing ->
            ( model, Cmd.none )

        Just job ->
            case D.decodeValue (D.field "type" D.string) val of
                Ok "text" ->
                    case job.stage of
                        CheckWikiApi _ ->
                            stepJob jid { job | rawFiles = job.rawFiles ++ Wiki.extractCandidates job.kind body } model

                        CheckPrefixApi _ ->
                            stepJob jid { job | rawFiles = job.rawFiles ++ Wiki.decodeAllImages body } model

                        _ ->
                            case Wiki.decodeImageInfo 0 body of
                                Just cand ->
                                    ( model, fetchCmd "media" jid cand.url (List.length job.alts) model )

                                Nothing ->
                                    stepJob jid job model

                Ok "html" ->
                    stepJob jid { job | stage = CheckHomepageUrls (Homepage.extractCandidates job.kind job.place.site body |> List.map .url) } model

                Ok "media" ->
                    let
                        sc = D.decodeValue (D.field "score" D.int) val |> Result.withDefault 0
                        p = D.decodeValue (D.field "path" D.string) val |> Result.withDefault ""
                        dim = D.decodeValue (D.field "dim" D.string) val |> Result.withDefault "0x0"
                        cHash = D.decodeValue (D.field "contentHash" D.string) val |> Result.withDefault ""
                        vKey = D.decodeValue (D.field "visualKey" D.string) val |> Result.withDefault ""
                        fname = String.split "/" p |> List.reverse |> List.head |> Maybe.withDefault ""
                        nextAlts =
                            if job.kind == Coat && sc > 0 && not (String.isEmpty fname) then
                                mergeAlts (job.alts ++ [ { file = fname, commons = job.currentFile, score = sc, visualKey = vKey } ])
                            else
                                job.alts
                        best =
                            if sc > job.best.score then
                                { path = p, dim = dim, score = sc, contentHash = cHash }
                            else
                                job.best
                    in
                    stepJob jid { job | best = best, alts = nextAlts } model

                _ ->
                    ( model, Cmd.none )
