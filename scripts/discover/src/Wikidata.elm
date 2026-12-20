module Wikidata exposing (normalizeRawTsv, slugify)

import Dict
import Set
import Types exposing (PlaceNorm)

normalizeRawTsv : String -> List PlaceNorm
normalizeRawTsv raw =
    raw |> String.lines |> List.drop 1 |> List.foldl step ( Set.empty, [] ) |> Tuple.second |> List.reverse

step : String -> ( Set.Set String, List PlaceNorm ) -> ( Set.Set String, List PlaceNorm )
step line ( seen, acc ) =
    case String.split "\t" line of
        rawName :: rawCoord :: rawDist :: rawTown :: rest ->
            let
                name = stripLit rawName
                ( cRaw, fRaw, sRaw ) = extractTail rest
            in
            if String.isEmpty name || Set.member name seen then
                ( seen, acc )
            else
                case parsePoint rawCoord of
                    Nothing -> ( seen, acc )
                    Just ( lat, lon ) ->
                        ( Set.insert name seen
                        , { name = name, slug = slugify name, region = cleanRegion rawDist
                          , lat = lat, lon = lon, tier = if String.contains "1" rawTown then "town" else "village"
                          , coaFile = cleanWikiFile cRaw, flagFile = cleanWikiFile fRaw, site = cleanSite sRaw
                          } :: acc
                        )
        _ -> ( seen, acc )

extractTail : List String -> ( String, String, String )
extractTail list =
    case list of
        c :: f :: s :: _ -> ( c, f, s )
        [ c, f ] -> ( c, f, "" )
        [ c ] -> ( c, "", "" )
        [] -> ( "", "", "" )

stripLit : String -> String
stripLit s =
    let
        t = String.trim s
        noLang = if String.endsWith "@sk" t then String.dropRight 3 t else t
    in
    if String.startsWith "\"" noLang && String.endsWith "\"" noLang then String.slice 1 -1 noLang else noLang

cleanRegion : String -> String
cleanRegion raw =
    let
        d = stripLit raw
        stripped = if String.startsWith "Okres " d || String.startsWith "okres " d then String.dropLeft 6 d else d
    in
    if String.isEmpty stripped then "Slovensko" else "Okres " ++ stripped

parsePoint : String -> Maybe ( Float, Float )
parsePoint raw =
    case String.split "Point(" raw of
        _ :: after :: _ ->
            case String.split ")" after of
                coords :: _ ->
                    case String.words (String.trim coords) of
                        [ lonS, latS ] -> Maybe.map2 Tuple.pair (String.toFloat latS) (String.toFloat lonS)
                        _ -> Nothing
                _ -> Nothing
        _ -> Nothing

cleanWikiFile : String -> String
cleanWikiFile raw =
    let u = raw |> String.trim |> String.replace "<" "" |> String.replace ">" ""
    in if String.contains "wikimedia.org" u then u |> String.split "/" |> List.reverse |> List.head |> Maybe.withDefault "" else ""

cleanSite : String -> String
cleanSite raw =
    let u = raw |> String.trim |> String.replace "<" "" |> String.replace ">" ""
    in if String.startsWith "http" u then u else ""

skAccents : Dict.Dict Char Char
skAccents =
    Dict.fromList
        [ ( 'á', 'a' ), ( 'ä', 'a' ), ( 'č', 'c' ), ( 'ď', 'd' ), ( 'é', 'e' ), ( 'í', 'i' )
        , ( 'ĺ', 'l' ), ( 'ľ', 'l' ), ( 'ň', 'n' ), ( 'ó', 'o' ), ( 'ô', 'o' ), ( 'ŕ', 'r' )
        , ( 'š', 's' ), ( 'ť', 't' ), ( 'ú', 'u' ), ( 'ý', 'y' ), ( 'ž', 'z' )
        ]

slugify : String -> String
slugify s =
    let
        mapChar c = Dict.get c skAccents |> Maybe.withDefault (if Char.isAlphaNum c then c else '-')
        cleaned = s |> String.toLower |> String.map mapChar |> String.split "-" |> List.filter (not << String.isEmpty) |> String.join "-"
    in
    if String.isEmpty cleaned then "place" else cleaned
