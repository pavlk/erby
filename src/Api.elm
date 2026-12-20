module Api exposing
    ( fetchCoatOfArms
    , fetchCommonsFile
    , fetchFlag
    , fetchInfoboxMedia
    , fetchWikiByTitle
    , fetchWikiSummary
    )

import Dict
import DiscoveryRules
import Http
import Json.Decode as D
import Task
import Types exposing (..)
import Url

toTarget : Place -> DiscoveryRules.Target
toTarget p =
    { name = p.name
    , region = p.region
    , file = p.file
    , flagFile = p.flagFile
    , site = Nothing
    }

fetchCoatOfArms : (Result Http.Error String -> msg) -> Place -> Cmd msg
fetchCoatOfArms toMsg p =
    case p.localPath of
        Just resolvedUrl ->
            if resolvedUrl /= "" then
                Task.succeed (Ok resolvedUrl) |> Task.perform toMsg

            else
                fetchCoatFromCommons toMsg p

        Nothing ->
            fetchCoatFromCommons toMsg p

fetchCoatFromCommons : (Result Http.Error String -> msg) -> Place -> Cmd msg
fetchCoatFromCommons toMsg p =
    let
        plan =
            DiscoveryRules.coatPlan (toTarget p)

        titles =
            List.map (\f -> "File:" ++ f) plan.commonsFiles
    in
    commonsBatchQuery toMsg titles

fetchFlag : (Result Http.Error String -> msg) -> Place -> Cmd msg
fetchFlag toMsg p =
    let
        plan =
            DiscoveryRules.flagPlan (toTarget p)

        titles =
            List.map (\f -> "File:" ++ f) plan.commonsFiles
    in
    commonsBatchQuery toMsg titles

fetchCommonsFile : (Result Http.Error String -> msg) -> String -> Cmd msg
fetchCommonsFile toMsg filename =
    let
        title =
            if String.startsWith "File:" filename then
                filename

            else
                "File:" ++ filename
    in
    commonsBatchQuery toMsg [ title ]

commonsBatchQuery : (Result Http.Error String -> msg) -> List String -> Cmd msg
commonsBatchQuery toMsg titles =
    let
        url =
            "https://"
                ++ "commons.wikimedia.org"
                ++ "/w/api.php?action=query&redirects=1&prop=imageinfo&iiprop=url&format=json&origin=*&titles="
                ++ Url.percentEncode (String.join "|" titles)
    in
    Http.get
        { url = url
        , expect =
            Http.expectJson toMsg
                (D.at [ "query", "pages" ] (D.dict pageImageUrlDecoder)
                    |> D.andThen
                        (\pages ->
                            let
                                urls =
                                    Dict.values pages |> List.filterMap identity
                            in
                            case List.head urls of
                                Just foundUrl ->
                                    D.succeed foundUrl

                                Nothing ->
                                    D.fail "No image found on Commons"
                        )
                )
        }

pageImageUrlDecoder : D.Decoder (Maybe String)
pageImageUrlDecoder =
    D.oneOf
        [ D.at [ "imageinfo" ] (D.index 0 (D.field "url" D.string)) |> D.map Just
        , D.succeed Nothing
        ]

fetchWikiSummary : (Result Http.Error WikiInfo -> msg) -> Place -> Cmd msg
fetchWikiSummary toMsg p =
    let
        slug =
            case p.wikiUrl of
                Just u ->
                    String.split "/wiki/" u
                        |> List.drop 1
                        |> List.head
                        |> Maybe.andThen Url.percentDecode
                        |> Maybe.withDefault p.name

                Nothing ->
                    p.name
    in
    fetchWikiByTitle toMsg slug

fetchWikiByTitle : (Result Http.Error WikiInfo -> msg) -> String -> Cmd msg
fetchWikiByTitle toMsg title =
    let
        url =
            "https://"
                ++ "sk.wikipedia.org"
                ++ "/api/rest_v1/page/summary/"
                ++ Url.percentEncode (String.replace " " "_" title)
    in
    Http.get
        { url = url
        , expect = Http.expectJson toMsg wikiSummaryDecoder
        }

wikiSummaryDecoder : D.Decoder WikiInfo
wikiSummaryDecoder =
    D.map2 WikiInfo
        (D.oneOf
            [ D.at [ "content_urls", "desktop", "page" ] D.string
            , D.succeed ""
            ]
        )
        (D.oneOf [ D.field "extract" D.string, D.succeed "" ])


fetchInfoboxMedia : (Result Http.Error { erbFile : Maybe String, flagFile : Maybe String } -> msg) -> String -> Cmd msg
fetchInfoboxMedia toMsg pageTitle =
    let
        url =
            "https://"
                ++ "sk.wikipedia.org"
                ++ "/w/api.php?action=parse&prop=images&section=0&redirects=1&format=json&origin=*&page="
                ++ Url.percentEncode (String.replace " " "_" pageTitle)
    in
    Http.get
        { url = url
        , expect =
            Http.expectJson toMsg
                (D.at [ "parse", "images" ] (D.list D.string)
                    |> D.map
                        (\imgs ->
                            let
                                erbFile =
                                    imgs
                                        |> List.filter DiscoveryRules.isCoatFilename
                                        |> List.head

                                flagFile =
                                    imgs
                                        |> List.filter DiscoveryRules.isFlagFilename
                                        |> List.head
                            in
                            { erbFile = erbFile, flagFile = flagFile }
                        )
                )
        }

