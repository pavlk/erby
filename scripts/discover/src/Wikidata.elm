module Wikidata exposing (normalizeRawTsv, slugify)

import Dict
import Types exposing (PlaceNorm)

normalizeRawTsv : String -> List PlaceNorm
normalizeRawTsv raw =
    raw
        |> String.lines
        |> List.drop 1
        |> List.foldl step Dict.empty
        |> Dict.values
        |> List.sortBy (\p -> ( if p.tier == "town" then 0 else 1, if String.isEmpty p.coaFile then 1 else 0, p.name ))

mergePlace : PlaceNorm -> PlaceNorm -> PlaceNorm
mergePlace newer older =
    { older

        | tier = if newer.tier == "town" || older.tier == "town" then "town" else "village"
        , region = if String.isEmpty older.region then newer.region else older.region
        , coaFile = if String.isEmpty older.coaFile then newer.coaFile else older.coaFile
        , flagFile = if String.isEmpty older.flagFile then newer.flagFile else older.flagFile
        , site = if String.isEmpty older.site then newer.site else older.site
    }

step : String -> Dict.Dict String PlaceNorm -> Dict.Dict String PlaceNorm
step line acc =
    case String.split "\t" line of
        rawName :: rawCoord :: rawDist :: rawTown :: rest ->
            let
                name = stripLit rawName
                ( cRaw, fRaw, sRaw ) = extractTail rest
            in
            if String.isEmpty name then
                acc
            else
                case parsePoint rawCoord of
                    Nothing -> acc
                    Just ( lat, lon ) ->
                        let
                            item =
                                { name = name, slug = slugify name, region = cleanRegion rawDist
                                , lat = lat, lon = lon, tier = if String.contains "1" rawTown then "town" else "village"
                                , coaFile = cleanWikiFile cRaw, flagFile = cleanWikiFile fRaw, site = cleanSite sRaw
                                }
                        in
                        Dict.update name (\prev -> Just (Maybe.map (mergePlace item) prev |> Maybe.withDefault item)) acc
        _ -> acc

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
        noLang = case String.split "@" t of
            lbl :: _ :: [] -> lbl
            _ -> t
    in
    if String.startsWith "\"" noLang && String.endsWith "\"" noLang then String.slice 1 -1 noLang else noLang

cleanRegion : String -> String
cleanRegion raw =
    let
        d = stripLit raw
        stripped = if String.startsWith "Okres " d || String.startsWith "okres " d then String.dropLeft 6 d else d
    in
    if String.isEmpty stripped then "" else stripped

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
        mapChar c = Dict.get c skAccents |> Maybe.withDefault (if Char.isAlphaNum c || Char.toCode c >= 0x00C0 then c else '-')
        cleaned = s |> String.toLower |> String.map mapChar |> String.split "-" |> List.filter (not << String.isEmpty) |> String.join "-"
    in
    if String.isEmpty cleaned then "place" else cleaned
