module Media exposing (MediaState, fallbackErbStatus, handleInfoboxErr, handleInfoboxOk, loadSelectedMedia, preloadAround, triggerInfoboxLookup, viewPreloadPool)

import Api
import Dict exposing (Dict)
import Html exposing (Html, div, img)
import Html.Attributes as Attr
import Http
import Set exposing (Set)
import Types exposing (..)

type alias MediaState a =
    { a | config : CountryConfig, places : List Place, selected : Place, erbCache : Dict String ImageStatus, flagCache : Dict String ImageStatus, wikiCache : Dict String (Maybe WikiInfo), triedInfobox : Set String }

fallbackErbStatus : String -> List Place -> ImageStatus
fallbackErbStatus name places =
    List.filter (\p -> p.name == name) places |> List.head |> Maybe.andThen .fallbackDataUri |> Maybe.map Loaded |> Maybe.withDefault (Failed "Coat not found")

loadSelectedMedia : (Result Http.Error String -> msg) -> (Result Http.Error String -> msg) -> (Result Http.Error WikiInfo -> msg) -> Place -> MediaState a -> ( MediaState a, Cmd msg )
loadSelectedMedia gotErb gotFlag gotWiki p model =
    let
        ( erbCache, erbCmd ) =
            case Dict.get p.name model.erbCache of
                Just (Loaded _) ->
                    ( model.erbCache, Cmd.none )

                _ ->
                    ( Dict.insert p.name Loading model.erbCache, Api.fetchCoatOfArms gotErb p )

        ( flagCache, flagCmd ) =
            case Dict.get p.name model.flagCache of
                Just (Loaded _) ->
                    ( model.flagCache, Cmd.none )

                Just (Failed _) ->
                    ( model.flagCache, Cmd.none )

                _ ->
                    ( Dict.insert p.name Loading model.flagCache, Api.fetchFlag gotFlag p )

        wikiCmd =
            if Dict.member p.name model.wikiCache then
                Cmd.none

            else
                Api.fetchWikiSummary "en" gotWiki p
    in
    ( { model | selected = p, erbCache = erbCache, flagCache = flagCache }, Cmd.batch [ erbCmd, flagCmd, wikiCmd ] )

preloadTargets : Place -> List Place -> List Place
preloadTargets selected filtered =
    let
        top12 =
            List.take 12 filtered

        total =
            List.length filtered

        selIdx =
            filtered
                |> List.indexedMap (\i pl -> ( i, pl ))
                |> List.filter (\( _, pl ) -> isSamePlace pl selected)
                |> List.head
                |> Maybe.map Tuple.first
                |> Maybe.withDefault 0

        neighborIndices =
            if total <= 1 then
                Set.empty

            else
                List.range -6 6
                    |> List.filter (\d -> d /= 0)
                    |> List.map (\d -> modBy total (selIdx + d))
                    |> Set.fromList

        neighbors =
            filtered
                |> List.indexedMap (\i pl -> ( i, pl ))
                |> List.filter (\( i, _ ) -> Set.member i neighborIndices)
                |> List.map Tuple.second

        dedup acc seen list =
            case list of
                [] ->
                    List.reverse acc

                x :: xs ->
                    if Set.member x.name seen then
                        dedup acc seen xs

                    else
                        dedup (x :: acc) (Set.insert x.name seen) xs
    in
    dedup [] (Set.singleton selected.name) (top12 ++ neighbors)

preloadAround : (String -> Result Http.Error String -> msg) -> (String -> Result Http.Error String -> msg) -> Place -> List Place -> MediaState a -> ( MediaState a, Cmd msg )
preloadAround gotErb gotFlag selected filtered model =
    let
        targets =
            preloadTargets selected filtered

        step p ( m, cmds ) =
            let
                ( nextErb, c1 ) =
                    if Dict.member p.name m.erbCache then
                        ( m.erbCache, Cmd.none )

                    else
                        ( Dict.insert p.name Loading m.erbCache, Api.fetchCoatOfArms (gotErb p.name) p )

                ( nextFlag, c2 ) =
                    if Dict.member p.name m.flagCache then
                        ( m.flagCache, Cmd.none )

                    else
                        ( Dict.insert p.name Loading m.flagCache, Api.fetchFlag (gotFlag p.name) p )
            in
            ( { m | erbCache = nextErb, flagCache = nextFlag }, c1 :: c2 :: cmds )
    in
    List.foldl step ( model, [] ) targets
        |> Tuple.mapSecond Cmd.batch

viewPreloadPool : List Place -> Place -> Html msg
viewPreloadPool filtered selected =
    let
        targets =
            preloadTargets selected filtered

        urls =
            List.concatMap
                (\p ->
                    let
                        coatUrl =
                            case p.localPath of
                                Just lp ->
                                    [ lp ]

                                Nothing ->
                                    []

                        flagUrl =
                            if String.startsWith "data/" p.flagFile || String.startsWith "media/" p.flagFile then
                                [ p.flagFile ]

                            else
                                []
                    in
                    coatUrl ++ flagUrl
                )
                targets
    in
    div [ Attr.style "display" "none", Attr.attribute "aria-hidden" "true" ]
        (List.map (\u -> img [ Attr.src u, Attr.attribute "referrerpolicy" "no-referrer" ] []) urls)

triggerInfoboxLookup : (Result Http.Error { erbFile : Maybe String, flagFile : Maybe String } -> msg) -> String -> MediaState a -> ( MediaState a, Cmd msg )
triggerInfoboxLookup gotInfobox name model =
    if Set.member name model.triedInfobox then
        ( model, Cmd.none )

    else
        let
            title =
                Dict.get name model.wikiCache |> Maybe.andThen identity |> Maybe.andThen (\i -> String.split "/wiki/" i.pageUrl |> List.drop 1 |> List.head) |> Maybe.withDefault name
        in
        ( { model | triedInfobox = Set.insert name model.triedInfobox }, Api.fetchInfoboxMedia model.config.wikiLang gotInfobox title )

handleInfoboxOk : (Result Http.Error String -> msg) -> (Result Http.Error String -> msg) -> String -> { erbFile : Maybe String, flagFile : Maybe String } -> MediaState a -> ( MediaState a, Cmd msg )
handleInfoboxOk gotErb gotFlag name { erbFile, flagFile } model =
    let
        ( nextErb, erbCmd ) =
            if Dict.get name model.erbCache == Just Loading then
                case erbFile of
                    Just f ->
                        ( model.erbCache, Api.fetchCommonsFile gotErb f )

                    Nothing ->
                        ( Dict.insert name (fallbackErbStatus name model.places) model.erbCache, Cmd.none )

            else
                ( model.erbCache, Cmd.none )

        ( nextFlag, flagCmd ) =
            if Dict.get name model.flagCache == Just Loading then
                case flagFile of
                    Just f ->
                        ( model.flagCache, Api.fetchCommonsFile gotFlag f )

                    Nothing ->
                        ( Dict.insert name (Failed model.config.labels.missingFlag) model.flagCache, Cmd.none )

            else
                ( model.flagCache, Cmd.none )
    in
    ( { model | erbCache = nextErb, flagCache = nextFlag }, Cmd.batch [ erbCmd, flagCmd ] )

handleInfoboxErr : String -> MediaState a -> ( MediaState a, Cmd msg )
handleInfoboxErr name model =
    let
        nextErb =
            if Dict.get name model.erbCache == Just Loading then
                Dict.insert name (fallbackErbStatus name model.places) model.erbCache

            else
                model.erbCache

        nextFlag =
            if Dict.get name model.flagCache == Just Loading then
                Dict.insert name (Failed model.config.labels.missingFlag) model.flagCache

            else
                model.flagCache
    in
    ( { model | erbCache = nextErb, flagCache = nextFlag }, Cmd.none )
