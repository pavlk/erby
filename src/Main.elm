port module Main exposing (main)

import AllPlaces
import Api
import Browser
import Browser.Events
import Dict exposing (Dict)
import Http
import Json.Decode as D
import Json.Encode as E
import Media
import PreseededCities
import Registry
import Set exposing (Set)
import Types exposing (..)
import View

port saveOverrides : E.Value -> Cmd msg

port copyOverridesTsv : String -> Cmd msg

main : Program E.Value Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , subscriptions = subscriptions
        , view =
            \m ->
                View.view
                    { selected = m.selected
                    , hovered = m.hovered
                    , searchQuery = m.searchQuery
                    , erbCache = m.erbCache
                    , flagCache = m.flagCache
                    , wikiCache = m.wikiCache
                    , filtered = filteredPlaces m
                    , nativeCoatSize = m.nativeCoatSize
                    , onSelect = Select
                    , onStep = Step
                    , onHover = Hover
                    , onSearch = Search
                    , onToggleNativeCoat = ToggleNativeCoatSize
                    }
        }

type alias Model =
    { places : List Place
    , selected : Place
    , hovered : Maybe Place
    , searchQuery : String
    , erbCache : Dict String ImageStatus
    , flagCache : Dict String ImageStatus
    , wikiCache : Dict String (Maybe WikiInfo)
    , triedInfobox : Set String
    , nativeCoatSize : Bool
    , maxTier : Int
    , overrides : Dict String String
    }

type Msg
    = Select Place
    | Step Int
    | Hover (Maybe Place)
    | Search String
    | ToggleNativeCoatSize
    | CycleMaxTier
    | SetQuality String
    | CopyOverrides
    | GotErb String (Result Http.Error String)
    | GotFlag String (Result Http.Error String)
    | GotWiki String Bool (Result Http.Error WikiInfo)
    | GotInfoboxMedia String (Result Http.Error { erbFile : Maybe String, flagFile : Maybe String })
    | GotResolvedInfoboxErb String (Result Http.Error String)
    | GotResolvedInfoboxFlag String (Result Http.Error String)

applyOverrides : Dict String String -> List Place -> List Place
applyOverrides ovs list =
    List.map
        (\p ->
            case Dict.get p.name ovs of
                Just "missing" ->
                    { p | coatQuality = Just "missing", localPath = Nothing }

                Just q ->
                    { p | coatQuality = Just q }

                Nothing ->
                    p
        )
        list
        |> List.sortWith comparePlacesByQuality

init : E.Value -> ( Model, Cmd Msg )
init flags =
    let
        ovs =
            D.decodeValue (D.dict D.string) flags
                |> Result.withDefault Dict.empty

        places =
            Registry.fromPlaces AllPlaces.allPlaces
                |> Registry.mergePlaces PreseededCities.cities25
                |> .ordered
                |> applyOverrides ovs

        sel =
            List.filter (\p -> p.name == "Banská Bystrica") places
                |> List.head

                |> Maybe.withDefault (List.head places |> Maybe.withDefault defaultPlace)

        baseModel =
            { places = places
            , selected = sel
            , hovered = Nothing
            , searchQuery = ""
            , erbCache = Dict.empty
            , flagCache = Dict.empty
            , wikiCache = Dict.empty
            , triedInfobox = Set.empty
            , nativeCoatSize = False
            , maxTier = 5
            , overrides = ovs
            }
    in
    selectPlace sel baseModel

selectPlace : Place -> Model -> ( Model, Cmd Msg )
selectPlace p model =
    Media.loadSelectedMedia (GotErb p.name) (GotFlag p.name) (GotWiki p.name True) p model

subscriptions : Model -> Sub Msg
subscriptions _ =
    Browser.Events.onKeyDown keyDecoder

keyDecoder : D.Decoder Msg
keyDecoder =
    D.map2 Tuple.pair
        (D.field "key" D.string)
        (D.at [ "target", "tagName" ] D.string |> D.maybe)
        |> D.andThen
            (\( key, tag ) ->
                if tag == Just "INPUT" || tag == Just "TEXTAREA" then
                    D.fail "ignore input"

                else if key == "ArrowLeft" then
                    D.succeed (Step -1)

                else if key == "ArrowRight" then
                    D.succeed (Step 1)

                else if key == "1" then
                    D.succeed (SetQuality "good")

                else if key == "2" then
                    D.succeed (SetQuality "medium")

                else if key == "3" then
                    D.succeed (SetQuality "low")

                else if key == "4" then
                    D.succeed (SetQuality "verylow")

                else if key == "5" then
                    D.succeed (SetQuality "noisy")

                else if key == "6" then
                    D.succeed (SetQuality "missing")

                else if key == "0" then
                    D.succeed CopyOverrides

                else if key == "v" || key == "V" then
                    D.succeed CycleMaxTier

                else
                    D.fail "other key"
            )

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Select p ->
            selectPlace p model

        Step delta ->
            let
                list =
                    filteredPlaces model

                curIdx =
                    List.indexedMap Tuple.pair list
                        |> List.filter (\( _, p ) -> isSamePlace model.selected p)
                        |> List.head
                        |> Maybe.map Tuple.first
                        |> Maybe.withDefault 0

                n =
                    List.length list

                nextIdx =
                    if n == 0 then
                        0

                    else
                        modBy n (curIdx + delta)
            in
            case List.drop nextIdx list |> List.head of
                Just nextPlace ->
                    selectPlace nextPlace model

                Nothing ->
                    ( model, Cmd.none )

        Hover h ->
            ( { model | hovered = h }, Cmd.none )

        Search q ->
            ( { model | searchQuery = q }, Cmd.none )

        ToggleNativeCoatSize ->
            ( { model | nativeCoatSize = not model.nativeCoatSize }, Cmd.none )

        CycleMaxTier ->
            let
                nextTier =
                    if model.maxTier == 3 then
                        4

                    else if model.maxTier == 4 then
                        5

                    else if model.maxTier == 5 then
                        6

                    else
                        3

                m2 =
                    { model | maxTier = nextTier }
            in
            if placeRank m2.selected > nextTier then
                case List.head (filteredPlaces m2) of
                    Just first ->
                        selectPlace first m2

                    Nothing ->
                        ( m2, Cmd.none )

            else
                ( m2, Cmd.none )

        SetQuality q ->
            let
                oldList =
                    filteredPlaces model

                curIdx =
                    List.indexedMap Tuple.pair oldList
                        |> List.filter (\( _, p ) -> isSamePlace model.selected p)
                        |> List.head
                        |> Maybe.map Tuple.first
                        |> Maybe.withDefault 0

                newOvs =
                    Dict.insert model.selected.name q model.overrides

                newPlaces =
                    applyOverrides newOvs model.places

                m2 =
                    { model | places = newPlaces, overrides = newOvs }

                newList =
                    filteredPlaces m2

                sel =
                    model.selected

                nextSel =
                    List.drop (min curIdx (max 0 (List.length newList - 1))) newList
                        |> List.head

                        |> Maybe.withDefault { sel | coatQuality = Just q }

                ( m3, cmd ) =
                    selectPlace nextSel m2
            in
            ( m3, Cmd.batch [ cmd, saveOverrides (E.dict identity E.string newOvs) ] )

        CopyOverrides ->
            let
                tsv =
                    Dict.toList model.overrides
                        |> List.map (\( k, v ) -> k ++ "\t" ++ v)
                        |> String.join "\n"
            in
            ( model, copyOverridesTsv tsv )

        GotErb name (Ok url) ->
            ( { model | erbCache = Dict.insert name (Loaded url) model.erbCache }, Cmd.none )

        GotErb name (Err _) ->
            if Set.member name model.triedInfobox then
                ( { model | erbCache = Dict.insert name (Media.fallbackErbStatus name model.places) model.erbCache }, Cmd.none )

            else
                Media.triggerInfoboxLookup (GotInfoboxMedia name) name model

        GotFlag name (Ok url) ->
            ( { model | flagCache = Dict.insert name (Loaded url) model.flagCache }, Cmd.none )

        GotFlag name (Err _) ->
            if Set.member name model.triedInfobox then
                ( { model | flagCache = Dict.insert name (Failed "Vlajka nie je k dispozícii") model.flagCache }, Cmd.none )

            else
                Media.triggerInfoboxLookup (GotInfoboxMedia name) name model

        GotInfoboxMedia name (Ok files) ->
            Media.handleInfoboxOk (GotResolvedInfoboxErb name) (GotResolvedInfoboxFlag name) name files model

        GotInfoboxMedia name (Err _) ->
            Media.handleInfoboxErr name model

        GotResolvedInfoboxErb name (Ok url) ->
            ( { model | erbCache = Dict.insert name (Loaded url) model.erbCache }, Cmd.none )

        GotResolvedInfoboxErb name (Err _) ->
            ( { model | erbCache = Dict.insert name (Media.fallbackErbStatus name model.places) model.erbCache }, Cmd.none )

        GotResolvedInfoboxFlag name (Ok url) ->
            ( { model | flagCache = Dict.insert name (Loaded url) model.flagCache }, Cmd.none )

        GotResolvedInfoboxFlag name (Err _) ->
            ( { model | flagCache = Dict.insert name (Failed "Vlajka nie je k dispozícii") model.flagCache }, Cmd.none )

        GotWiki name _ (Ok info) ->
            ( { model | wikiCache = Dict.insert name (Just info) model.wikiCache }, Cmd.none )

        GotWiki name canRetryDistrict (Err _) ->
            let
                maybeDistrict =
                    if canRetryDistrict then
                        List.filter (\p -> p.name == name) model.places
                            |> List.head
                            |> Maybe.andThen
                                (\p ->
                                    if String.startsWith "Okres " p.region then
                                        Just (p.name ++ " (" ++ String.toLower p.region ++ ")")

                                    else
                                        Nothing
                                )

                    else
                        Nothing
            in
            case maybeDistrict of
                Just districtTitle ->
                    ( model, Api.fetchWikiByTitle (GotWiki name False) districtTitle )

                Nothing ->
                    ( { model | wikiCache = Dict.insert name Nothing model.wikiCache }, Cmd.none )

placeRank : Place -> Int
placeRank p =
    case p.coatQuality of
        Just "good" ->
            1

        Just "medium" ->
            2

        Just "low" ->
            3

        Just "verylow" ->
            4

        Just "noisy" ->
            5

        _ ->
            6

filteredPlaces : Model -> List Place
filteredPlaces m =
    let
        q =
            normalizeSlovak m.searchQuery

        base =
            if m.maxTier < 6 then
                List.filter (\p -> placeRank p <= m.maxTier) m.places

            else
                m.places
    in
    if q == "" then
        base

    else
        List.filter (\p -> String.contains q (normalizeSlovak p.name) || String.contains q (normalizeSlovak p.region)) base
