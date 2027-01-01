module Api exposing (fetchCoatOfArms, fetchCommonsFile, fetchFlag, fetchInfoboxMedia, fetchWikiByTitle, fetchWikiSummary)

import Dict
import DiscoveryRules
import Http
import Json.Decode as D
import Task
import Types exposing (..)
import Url

toTarget : Place -> DiscoveryRules.Target
toTarget p = { name = p.name, region = p.region, file = p.file, flagFile = p.flagFile, site = Nothing }

fetchCoatOfArms : (Result Http.Error String -> msg) -> Place -> Cmd msg
fetchCoatOfArms toMsg p =
    case p.localPath of
        Just u -> if u /= "" then Task.succeed (Ok u) |> Task.perform toMsg else commonsBatchQuery toMsg (List.map ((++) "File:") (DiscoveryRules.coatPlan (toTarget p)).commonsFiles)
        Nothing -> commonsBatchQuery toMsg (List.map ((++) "File:") (DiscoveryRules.coatPlan (toTarget p)).commonsFiles)

fetchFlag : (Result Http.Error String -> msg) -> Place -> Cmd msg
fetchFlag toMsg p =
    if String.startsWith "data/" p.flagFile || String.startsWith "media/" p.flagFile then
        Task.succeed (Ok p.flagFile) |> Task.perform toMsg
    else
        commonsBatchQuery toMsg (List.map ((++) "File:") (DiscoveryRules.flagPlan (toTarget p)).commonsFiles)

fetchCommonsFile : (Result Http.Error String -> msg) -> String -> Cmd msg
fetchCommonsFile toMsg fn =
    commonsBatchQuery toMsg [ if String.startsWith "File:" fn then fn else "File:" ++ fn ]

commonsBatchQuery : (Result Http.Error String -> msg) -> List String -> Cmd msg
commonsBatchQuery toMsg titles =
    let
        url = "https://" ++ "commons.wikimedia.org" ++ "/w/api.php?action=query&prop=imageinfo&iiprop=url&format=json&origin=*&titles=" ++ Url.percentEncode (String.join "|" titles)
        dec = D.oneOf [ D.at [ "imageinfo" ] (D.index 0 (D.field "url" D.string)) |> D.map Just, D.succeed Nothing ]
    in
    Http.get
        { url = url
        , expect = Http.expectJson toMsg (D.at [ "query", "pages" ] (D.dict dec) |> D.andThen (\pages -> case List.head (Dict.values pages |> List.filterMap identity) of
            Just u -> D.succeed u
            Nothing -> D.fail "No image"))
        }

fetchWikiSummary : String -> (Result Http.Error WikiInfo -> msg) -> Place -> Cmd msg
fetchWikiSummary lang toMsg p =
    let
        slug =
            if lang == "en" then
                p.name

            else
                case p.wikiUrl of
                    Just u ->
                        String.split "/wiki/" u |> List.drop 1 |> List.head |> Maybe.andThen Url.percentDecode |> Maybe.withDefault p.name

                    Nothing ->
                        p.name
    in
    fetchWikiByTitle lang toMsg slug

fetchWikiByTitle : String -> (Result Http.Error WikiInfo -> msg) -> String -> Cmd msg
fetchWikiByTitle lang toMsg title =
    Http.get
        { url = "https://" ++ lang ++ ".wikipedia.org/api/rest_v1/page/summary/" ++ Url.percentEncode (String.replace " " "_" title)
        , expect = Http.expectJson toMsg (D.map2 WikiInfo (D.oneOf [ D.at [ "content_urls", "desktop", "page" ] D.string, D.succeed "" ]) (D.oneOf [ D.field "extract" D.string, D.succeed "" ]))
        }

fetchInfoboxMedia : String -> (Result Http.Error { erbFile : Maybe String, flagFile : Maybe String } -> msg) -> String -> Cmd msg
fetchInfoboxMedia lang toMsg pageTitle =
    Http.get
        { url = "https://" ++ lang ++ ".wikipedia.org/w/api.php?action=parse&prop=images&section=0&redirects=1&format=json&origin=*&page=" ++ Url.percentEncode (String.replace " " "_" pageTitle)
        , expect = Http.expectJson toMsg (D.at [ "parse", "images" ] (D.list D.string) |> D.map (\imgs -> { erbFile = List.filter DiscoveryRules.isCoatFilename imgs |> List.head, flagFile = List.filter DiscoveryRules.isFlagFilename imgs |> List.head }))
        }
