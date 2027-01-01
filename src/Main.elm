port module Main exposing (main)

import Api
import Browser
import Browser.Events
import Browser.Navigation
import Dict exposing (Dict)
import Filter exposing (..)
import Chessboard exposing (KeyAction(..))
import Html
import Http
import Json.Decode as D
import Json.Encode as E
import Media
import Set exposing (Set)
import Types exposing (..)
import View
import WorldMap exposing (CountryPoly, isWorldOrContinent, parsePolys)

port saveOverrides : E.Value -> Cmd msg
port saveOverride : { id : String, slug : String, tier : Maybe Int, selectedCoat : Maybe String } -> Cmd msg
port copyOverridesTsv : String -> Cmd msg
port setPageTitle : String -> Cmd msg
port selectByName : (String -> msg) -> Sub msg

main : Program E.Value Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , subscriptions = \m -> Sub.batch [ Browser.Events.onKeyDown (D.oneOf [ Chessboard.decodeKeyAction m.showChessboard m.editMode |> D.andThen (\a -> if a == NoKeyAction then D.fail "" else D.succeed (ChessboardKey a)), keyDecoder { step = Step, setQuality = SetQuality, copyOverrides = CopyOverrides, cycleMaxTier = CycleMaxTier } ]), selectByName SelectByName ]
        , view = \m -> View.view { config = m.config, selected = m.selected, hovered = m.hovered, searchQuery = m.searchQuery, erbCache = m.erbCache, flagCache = m.flagCache, wikiCache = m.wikiCache, filtered = filteredPlaces m, nativeCoatSize = m.nativeCoatSize, showChessboard = m.showChessboard, worldPolys = m.worldPolys, hoveredIso = m.hoveredIso, onHoverIso = HoverIso, onSelectIso = SelectIso, onOpenCountry = OpenCountry, onToggleChessboard = ToggleChessboard, onSelectAlternativeFile = SelectAlternativeFile, onMarkDuplicate = MarkCurrentDuplicate, duplicateFiles = (Dict.keys m.overrides |> List.filterMap (\k -> if String.startsWith ("@dup:" ++ m.config.iso2 ++ ":") k then Just (String.dropLeft (String.length ("@dup:" ++ m.config.iso2 ++ ":")) k) else Nothing)), onSelect = Select, onStep = Step, onHover = Hover, onSearch = Search, onToggleNativeCoat = ToggleNativeCoatSize, onSetQuality = SetQuality, ruleToast = m.ruleToast, onUndoRule = UndoRulePropagation, onDismissToast = DismissToast }
        }

type alias Model =
    { config : CountryConfig, places : List Place, selected : Place, hovered : Maybe Place, searchQuery : String
    , erbCache : Dict String ImageStatus, flagCache : Dict String ImageStatus, wikiCache : Dict String (Maybe WikiInfo)
    , triedInfobox : Set String, nativeCoatSize : Bool, maxTier : Int, overrides : Dict String String, undoOverrides : Maybe (Dict String String), ruleToast : Maybe String, showChessboard : Bool, editMode : Bool, worldPolys : List CountryPoly, hoveredIso : Maybe String
    }

type Msg
    = Select Place | SelectByName String | Step Int | Hover (Maybe Place) | HoverIso (Maybe String) | SelectIso String | OpenCountry String | GotMapSvg (Result Http.Error String) | Search String | ToggleNativeCoatSize | CycleMaxTier | ToggleChessboard | ChessboardKey KeyAction | SelectAlternativeFile String | MarkCurrentDuplicate

    | SetQuality String | UndoRulePropagation | DismissToast | CopyOverrides | GotErb String (Result Http.Error String) | GotFlag String (Result Http.Error String)
    | GotWiki String Bool (Result Http.Error WikiInfo) | GotInfoboxMedia String (Result Http.Error { erbFile : Maybe String, flagFile : Maybe String })
    | GotResolvedInfoboxErb String (Result Http.Error String) | GotResolvedInfoboxFlag String (Result Http.Error String)

init : E.Value -> ( Model, Cmd Msg )
init rawFlags =
    let
        decoded = D.decodeValue flagsDecoder rawFlags |> Result.withDefault { config = defaultConfig, places = [], overrides = Dict.empty }
        places = applyOverrides decoded.overrides decoded.places
        sel = List.filter (\p -> p.name == decoded.config.defaultCity) places |> List.head |> Maybe.withDefault (List.head places |> Maybe.withDefault defaultPlace)
    in
    let
        ( m0, cmd0 ) = selectPlace sel { config = decoded.config, places = places, selected = sel, hovered = Nothing, searchQuery = "", erbCache = Dict.empty, flagCache = Dict.empty, wikiCache = Dict.empty, triedInfobox = Set.empty, nativeCoatSize = False, maxTier = 2, overrides = decoded.overrides, undoOverrides = Nothing, ruleToast = Nothing, showChessboard = False, editMode = (D.decodeValue (D.field "editMode" D.bool) rawFlags |> Result.withDefault False), worldPolys = [], hoveredIso = Nothing }
        mapCmd = if isWorldOrContinent decoded.config.iso2 then Http.get { url = decoded.config.mapSvg, expect = Http.expectString GotMapSvg } else Cmd.none
    in
    ( m0, Cmd.batch [ cmd0, mapCmd ] )

selectPlace : Place -> Model -> ( Model, Cmd Msg )
selectPlace p model =
    let
        ( m1, c1 ) = Media.loadSelectedMedia (GotErb p.name) (GotFlag p.name) (GotWiki p.name True) p model
        ( m2, c2 ) = Media.preloadAround GotErb GotFlag p (filteredPlaces m1) m1
    in
    let
        titleStr =
            if isWorldOrContinent model.config.iso2 then
                p.name ++ " — Erby"
            else
                p.name ++ " (" ++ model.config.name ++ ") — Erby"
    in
    ( m2, Cmd.batch [ c1, c2, setPageTitle titleStr ] )

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Select p -> selectPlace p { model | searchQuery = "" }
        SelectByName name -> List.filter (\p -> p.name == name) model.places |> List.head |> Maybe.map (\p -> selectPlace p { model | searchQuery = "" }) |> Maybe.withDefault ( model, Cmd.none )
        Step delta -> stepPlace delta model.selected (filteredPlaces model) |> Maybe.map (\n -> selectPlace n model) |> Maybe.withDefault ( model, Cmd.none )
        Hover h -> ( { model | hovered = h }, Cmd.none )
        HoverIso mIso -> ( { model | hoveredIso = mIso }, Cmd.none )
        SelectIso iso -> List.filter (\p -> Maybe.map String.toLower p.iso2 == Just (String.toLower iso)) model.places |> List.head |> Maybe.map (\p -> selectPlace p { model | searchQuery = "" }) |> Maybe.withDefault ( model, Cmd.none )
        OpenCountry iso -> ( model, Browser.Navigation.load ("?country=" ++ String.toLower iso) )
        GotMapSvg (Ok svgText) -> ( { model | worldPolys = parsePolys svgText }, Cmd.none )
        GotMapSvg (Err _) -> ( model, Cmd.none )
        Search q -> ( { model | searchQuery = q }, Cmd.none )
        ToggleNativeCoatSize -> ( { model | nativeCoatSize = not model.nativeCoatSize }, Cmd.none )
        CycleMaxTier ->
            let m2 = { model | maxTier = nextMaxTier model.maxTier }
            in if placeRank m2.selected > m2.maxTier then List.head (filteredPlaces m2) |> Maybe.map (\p -> selectPlace p m2) |> Maybe.withDefault ( m2, Cmd.none ) else ( m2, Cmd.none )
        ToggleChessboard ->
            ( { model | showChessboard = not model.showChessboard }, Cmd.none )
        SelectAlternativeFile fileName ->
            let
                url = "data/" ++ model.config.iso2 ++ "/media/coats/" ++ fileName
                slug = normalizeText model.selected.name |> String.replace " " "-"
                oldSel = model.selected
                newOvs = Dict.remove ("@dup:" ++ model.config.iso2 ++ ":" ++ fileName) model.overrides |> Dict.insert oldSel.name "good"
                newSel = { oldSel | localPath = Just url, coatQuality = Just "good" }
                newPlaces = applyOverrides newOvs (List.map (\pl -> if pl.name == oldSel.name then newSel else pl) model.places)
            in
            ( { model | selected = newSel, places = newPlaces, overrides = newOvs, erbCache = Dict.insert model.selected.name (Loaded url) model.erbCache }
            , Cmd.batch [ saveOverrides (E.dict identity E.string newOvs), saveOverride { id = model.selected.name, slug = slug, tier = Just 1, selectedCoat = Just fileName } ]
            )
        MarkCurrentDuplicate ->
            let
                oldSel = model.selected
                targetHash = oldSel.contentHash |> Maybe.withDefault ""
                fileOf pl =
                    pl.localPath

                        |> Maybe.andThen (\lp -> String.split "/" lp |> List.reverse |> List.head)
                        |> Maybe.withDefault pl.file
                isTarget pl =
                    pl.name == oldSel.name || (targetHash /= "" && pl.contentHash == Just targetHash)
                targets = List.filter isTarget model.places
                matchCount = List.length targets
                extRank f =
                    let lf = String.toLower f in
                    if String.endsWith ".svg" lf then 0
                    else if String.endsWith ".png" lf then 1
                    else if String.endsWith ".webp" lf then 2
                    else if String.endsWith ".jpg" lf || String.endsWith ".jpeg" lf then 3
                    else 4
                ovsWithDups =
                    List.foldl
                        (\pl acc ->
                            let f = fileOf pl in
                            if f /= "" then Dict.insert ("@dup:" ++ model.config.iso2 ++ ":" ++ f) "1" acc else acc
                        )
                        (if targetHash /= "" then Dict.insert ("@hash:" ++ targetHash) "noisy" model.overrides else model.overrides)
                        targets
                findBestAlt pl ovs =
                    let af = fileOf pl in
                    effectiveAlternatives pl
                        |> List.filter (\a -> a.file /= af && not (Dict.member ("@dup:" ++ model.config.iso2 ++ ":" ++ a.file) ovs))
                        |> List.indexedMap (\idx a -> ( extRank a.file, idx, a ))
                        |> List.sortBy (\( r, idx, _ ) -> ( r, idx ))
                        |> List.head
                        |> Maybe.map (\( _, _, a ) -> a)
                accRes =
                    List.foldl
                        (\pl acc ->
                            if not (isTarget pl) then
                                { acc | places = pl :: acc.places }
                            else
                                let slug = normalizeText pl.name |> String.replace " " "-" in
                                case findBestAlt pl acc.ovs of
                                    Just alt ->
                                        let
                                            url = "data/" ++ model.config.iso2 ++ "/media/coats/" ++ alt.file
                                            nextOvs = Dict.insert pl.name "good" acc.ovs
                                            nextPl = { pl | localPath = Just url, coatQuality = Just "good" }
                                        in
                                        { ovs = nextOvs, places = nextPl :: acc.places, erb = Dict.insert pl.name (Loaded url) acc.erb, cmds = saveOverride { id = pl.name, slug = slug, tier = Just 1, selectedCoat = Just alt.file } :: acc.cmds }
                                    Nothing ->
                                        let
                                            nextOvs = Dict.insert pl.name "noisy" acc.ovs
                                            nextPl = { pl | localPath = Nothing, coatQuality = Just "noisy" }
                                        in
                                        { ovs = nextOvs, places = nextPl :: acc.places, erb = Dict.remove pl.name acc.erb, cmds = saveOverride { id = pl.name, slug = slug, tier = Just 5, selectedCoat = Nothing } :: acc.cmds }
                        )
                        { ovs = ovsWithDups, places = [], erb = model.erbCache, cmds = [] }
                        model.places
                newPlaces = applyOverrides accRes.ovs (List.reverse accRes.places)
                newSel = List.filter (\pl -> pl.name == oldSel.name) newPlaces |> List.head |> Maybe.withDefault oldSel
                toastMsg =
                    if matchCount > 1 then
                        Just ("Marked " ++ String.fromInt matchCount ++ " places sharing this duplicate image")
                    else
                        model.ruleToast
                m2 = { model | selected = newSel, places = newPlaces, overrides = accRes.ovs, undoOverrides = Just model.overrides, ruleToast = toastMsg, erbCache = accRes.erb }
            in
            if newSel.localPath == Nothing then
                let ( m3, stepCmd ) = selectPlace (selectAfterQuality "noisy" oldSel (filteredPlaces model) (filteredPlaces m2)) m2 in
                ( m3, Cmd.batch (stepCmd :: saveOverrides (E.dict identity E.string accRes.ovs) :: accRes.cmds) )
            else
                ( m2, Cmd.batch (saveOverrides (E.dict identity E.string accRes.ovs) :: accRes.cmds) )

        ChessboardKey action ->
            let slug = normalizeText model.selected.name |> String.replace " " "-"
            in
            case action of
                CloseChessboard -> ( { model | showChessboard = False }, Cmd.none )
                MarkDuplicate -> update MarkCurrentDuplicate model
                SelectAlternativeIndex idx ->
                    case List.drop idx (effectiveAlternatives model.selected) |> List.head of
                        Just alt -> update (SelectAlternativeFile alt.file) model
                        Nothing -> ( model, Cmd.none )
                SetQualityTier tier ->
                    let qStr = case tier of
                            1 -> "good"
                            2 -> "medium"
                            3 -> "low"
                            4 -> "verylow"
                            5 -> "noisy"
                            _ -> "missing"
                    in update (SetQuality qStr) model
                NoKeyAction -> ( model, Cmd.none )
        SetQuality q ->
            let
                withPlace = Dict.insert model.selected.name q model.overrides
                withHash =
                    if q == "noisy" || q == "missing" then
                        case model.selected.contentHash of
                            Just h -> if h /= "" then Dict.insert ("@hash:" ++ h) q withPlace else withPlace
                            Nothing -> withPlace
                    else withPlace
                withShape =
                    if q == "good" && model.selected.shape == Just "shield" then
                        case model.selected.shapeRule of
                            Just sr -> if sr /= "" then Dict.insert ("@shape-rule:" ++ sr) "good" withHash else withHash
                            Nothing -> withHash
                    else withHash
                newOvs =
                    if q == "good" then
                        case model.selected.rule of
                            Just r -> if r /= "" then Dict.insert ("@rule:" ++ r) q withShape else withShape
                            Nothing -> withShape
                    else
                        withShape
                newPlaces = applyOverrides newOvs model.places
                affected = List.length (List.filter identity (List.map2 (\a b -> a.coatQuality /= b.coatQuality) model.places newPlaces))
                toastLabel =
                    if q == "noisy" || q == "missing" then
                        Maybe.withDefault "" model.selected.contentHash
                    else if q == "good" && model.selected.shape == Just "shield" then
                        Maybe.withDefault "" model.selected.shapeRule
                    else
                        Maybe.withDefault "" model.selected.rule
                toast =
                    if toastLabel /= "" && affected > 1 then
                        Just (toastLabel ++ " -> " ++ q ++ " (" ++ String.fromInt affected ++ " places)")
                    else
                        Nothing
                m2 = { model | places = newPlaces, overrides = newOvs, undoOverrides = Just model.overrides, ruleToast = toast }
                ( m3, cmd ) = selectPlace (selectAfterQuality q model.selected (filteredPlaces model) (filteredPlaces m2)) m2
            in ( m3, Cmd.batch [ cmd, saveOverrides (E.dict identity E.string newOvs), saveOverride { id = model.selected.name, slug = normalizeText model.selected.name |> String.replace " " "-", tier = Just (tierNumber q), selectedCoat = Nothing } ] )
        UndoRulePropagation ->
            case model.undoOverrides of
                Just prev ->
                    let m2 = { model | places = applyOverrides prev model.places, overrides = prev, undoOverrides = Nothing, ruleToast = Nothing }
                    in ( m2, saveOverrides (E.dict identity E.string prev) )
                Nothing -> ( model, Cmd.none )
        DismissToast -> ( { model | ruleToast = Nothing }, Cmd.none )
        CopyOverrides -> ( model, copyOverridesTsv (overridesToTsv model.overrides) )
        GotErb name (Ok url) -> ( { model | erbCache = Dict.insert name (Loaded url) model.erbCache }, Cmd.none )
        GotErb name (Err _) -> if Set.member name model.triedInfobox then ( { model | erbCache = Dict.insert name (Media.fallbackErbStatus name model.places) model.erbCache }, Cmd.none ) else Media.triggerInfoboxLookup (GotInfoboxMedia name) name model
        GotFlag name (Ok url) -> ( { model | flagCache = Dict.insert name (Loaded url) model.flagCache }, Cmd.none )
        GotFlag name (Err _) -> if Set.member name model.triedInfobox then ( { model | flagCache = Dict.insert name (Failed model.config.labels.missingFlag) model.flagCache }, Cmd.none ) else Media.triggerInfoboxLookup (GotInfoboxMedia name) name model
        GotInfoboxMedia name (Ok files) -> Media.handleInfoboxOk (GotResolvedInfoboxErb name) (GotResolvedInfoboxFlag name) name files model
        GotInfoboxMedia name (Err _) -> Media.handleInfoboxErr name model
        GotResolvedInfoboxErb name (Ok url) -> ( { model | erbCache = Dict.insert name (Loaded url) model.erbCache }, Cmd.none )
        GotResolvedInfoboxErb name (Err _) -> ( { model | erbCache = Dict.insert name (Media.fallbackErbStatus name model.places) model.erbCache }, Cmd.none )
        GotResolvedInfoboxFlag name (Ok url) -> ( { model | flagCache = Dict.insert name (Loaded url) model.flagCache }, Cmd.none )
        GotResolvedInfoboxFlag name (Err _) -> ( { model | flagCache = Dict.insert name (Failed model.config.labels.missingFlag) model.flagCache }, Cmd.none )
        GotWiki name True (Ok info) ->
            if String.trim info.intro == "" && model.config.wikiLang /= "en" then
                ( model, Api.fetchWikiByTitle model.config.wikiLang (GotWiki name False) name )
            else
                ( { model | wikiCache = Dict.insert name (Just info) model.wikiCache }, Cmd.none )
        GotWiki name False (Ok info) ->
            ( { model | wikiCache = Dict.insert name (Just info) model.wikiCache }, Cmd.none )
        GotWiki name True (Err _) ->
            if model.config.wikiLang /= "en" then
                ( model, Api.fetchWikiByTitle model.config.wikiLang (GotWiki name False) name )
            else
                ( { model | wikiCache = Dict.insert name Nothing model.wikiCache }, Cmd.none )
        GotWiki name False (Err _) ->
            ( { model | wikiCache = Dict.insert name Nothing model.wikiCache }, Cmd.none )

tierNumber : String -> Int
tierNumber q =
    case q of
        "good" -> 1
        "medium" -> 2
        "low" -> 3
        "verylow" -> 4
        "noisy" -> 5
        _ -> 6
