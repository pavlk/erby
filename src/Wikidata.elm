module Wikidata exposing (fetchAllPlaces)

import Http
import Json.Decode as D
import Types exposing (Place)
import Url

fetchAllPlaces : (Result Http.Error (List Place) -> msg) -> Cmd msg
fetchAllPlaces toMsg =
    let
        sparql =
            """
            SELECT ?name (SAMPLE(?coord) AS ?c) (SAMPLE(?distName) AS ?dName) (SAMPLE(?isTown) AS ?town) WHERE {
              VALUES ?type { wd:Q262166 wd:Q532 }
              ?item wdt:P17 wd:Q214 ;
                    wdt:P31 ?type ;
                    wdt:P625 ?coord ;
                    rdfs:label ?name .
              FILTER(LANG(?name) = "sk")
              OPTIONAL {
                ?item wdt:P31 ?t .
                FILTER(?t IN (wd:Q515, wd:Q3957))
                BIND("1" AS ?isTown)
              }
              OPTIONAL {
                ?item wdt:P131 ?d .
                ?d wdt:P31 wd:Q6465 ;
                   rdfs:label ?distName .
                FILTER(LANG(?distName) = "sk")
              }
            }
            GROUP BY ?item ?name
            """

        url =
            "https://"
                ++ "query.wikidata.org"
                ++ "/sparql?format=json&query="
                ++ Url.percentEncode sparql
    in
    Http.get
        { url = url
        , expect = Http.expectJson toMsg bindingsDecoder
        }

bindingsDecoder : D.Decoder (List Place)
bindingsDecoder =
    D.at [ "results", "bindings" ] (D.list singleBindingDecoder)
        |> D.map (List.filterMap identity)

singleBindingDecoder : D.Decoder (Maybe Place)
singleBindingDecoder =
    D.map4
        (\name coordStr distName townFlag ->
            case parsePoint coordStr of
                Just ( lat, lon ) ->
                    let
                        cleanDistrict =
                            String.replace "Okres " "" distName
                                |> String.replace "okres " ""
                                |> String.trim

                        region =
                            if cleanDistrict /= "" then
                                "Okres " ++ cleanDistrict

                            else
                                "Slovensko"

                        isTown =
                            townFlag == "1"
                    in
                    Just
                        { name = name
                        , region = region
                        , lat = lat
                        , lon = lon
                        , file = ""
                        , flagFile = ""
                        , wikiUrl = Nothing
                        , isTown = False
                        , tier =
                            if isTown then
                                Just "town"

                            else
                                Just "village"
                        , localPath = Nothing
                        , fallbackDataUri = Nothing
                        , idNositel = Nothing
                        }

                Nothing ->
                    Nothing
        )
        (D.at [ "name", "value" ] D.string)
        (D.at [ "c", "value" ] D.string)
        (D.oneOf [ D.at [ "dName", "value" ] D.string, D.succeed "" ])
        (D.oneOf [ D.at [ "town", "value" ] D.string, D.succeed "0" ])

parsePoint : String -> Maybe ( Float, Float )
parsePoint raw =
    let
        cleaned =
            String.replace "Point(" "" raw
                |> String.replace ")" ""
                |> String.trim
    in
    case String.words cleaned of
        [ lonStr, latStr ] ->
            Maybe.map2 Tuple.pair (String.toFloat latStr) (String.toFloat lonStr)

        _ ->
            Nothing

