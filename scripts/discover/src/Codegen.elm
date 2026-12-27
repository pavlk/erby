module Codegen exposing (emitPlacesJson, parseNameOverrides)

import Audit
import Dict exposing (Dict)
import Json.Encode as E
import Types exposing (AltFile, AuditRow, Quality(..))

parseNameOverrides : String -> Dict String String
parseNameOverrides tsv =
    tsv
        |> String.lines
        |> List.filterMap (\line ->
            case String.split "\t" line of
                name :: qual :: _ ->
                    let ( n, q ) = ( String.trim name, String.trim qual )
                    in if String.isEmpty n || String.startsWith "#" n || String.isEmpty q then Nothing else Just ( n, q )
                _ -> Nothing
           )
        |> Dict.fromList

qualityStr : Quality -> String
qualityStr q =
    case q of
        Good -> "good"
        Medium -> "medium"
        Low -> "low"
        VeryLow -> "verylow"
        Noisy -> "noisy"
        Missing -> "missing"

classifyGeometry : String -> ( String, String )
classifyGeometry dim =
    if dim == "SVG" then
        ( "shield", "svg" )
    else
        case String.split "x" dim of
            [ wS, hS ] ->
                let
                    w = toFloat (Maybe.withDefault 0 (String.toInt wS))
                    h = toFloat (Maybe.withDefault 0 (String.toInt hS))
                    ratio = if h > 0 then w / h else 0
                    maxD = max w h
                    shape =
                        if ratio >= 0.72 && ratio <= 0.98 then "shield"
                        else if ratio > 0.98 && ratio <= 1.15 then "square"
                        else if ratio > 1.15 then "wide"
                        else "tall"
                    resB =
                        if maxD >= 400 then "hi"
                        else if maxD >= 200 then "mid"
                        else "lo"
                in
                ( shape, resB )
            _ -> ( "unknown", "lo" )

sourceTag : AuditRow -> String
sourceTag r =
    if not (String.isEmpty r.place.coaFile) then "wikidata-P94"
    else if not (String.isEmpty r.coa.path) then "wiki"
    else "none"

ruleSignature : AuditRow -> String
ruleSignature r =
    let
        src = sourceTag r
        fileName =
            if not (String.isEmpty r.place.coaFile) then r.place.coaFile
            else String.split "/" r.coa.path |> List.reverse |> List.head |> Maybe.withDefault ""
        lower = String.toLower fileName
        pref =
            case String.split "_" lower of
                p :: _ :: _ -> if String.length p >= 2 && String.length p <= 10 then p ++ "_" else "none"
                _ -> "none"
        ext =
            case List.reverse (String.split "." lower) of
                e :: _ :: _ -> if String.length e <= 5 then e else "none"
                _ -> "none"
    in
    "src:" ++ src ++ "|pref:" ++ pref ++ "|ext:" ++ ext

encodeRow : Dict String String -> Dict String Int -> AuditRow -> E.Value
encodeRow ovs hashCounts r =
    let
        rule = ruleSignature r
        ( shape, resB ) = classifyGeometry r.coa.dim
        shapeRule = "src:" ++ sourceTag r ++ "|shape:" ++ shape ++ "|res:" ++ resB
        h = r.coa.contentHash
        isDupPlaceholder = not (String.isEmpty h) && (Dict.get h hashCounts |> Maybe.withDefault 0) >= 3
        qual =
            case Dict.get r.place.name ovs of
                Just q -> q
                Nothing ->
                    case ( if String.isEmpty h then Nothing else Dict.get ("@hash:" ++ h) ovs ) of
                        Just hq -> hq
                        Nothing ->
                            case Dict.get ("@shape-rule:" ++ shapeRule) ovs of
                                Just sq -> sq
                                Nothing ->
                                    case Dict.get ("@rule:" ++ rule) ovs of
                                        Just rq -> rq
                                        Nothing -> if isDupPlaceholder then "noisy" else qualityStr (Audit.classify r.coa)
        localPath = if String.isEmpty r.coa.path || qual == "missing" then E.null else E.string r.coa.path
        encAlt a = E.object [ ( "file", E.string a.file ), ( "commons", E.string a.commons ) ]
    in
    E.object
        [ ( "name", E.string r.place.name ), ( "region", E.string r.place.region )
        , ( "lat", E.float r.place.lat ), ( "lon", E.float r.place.lon )
        , ( "file", E.string r.place.coaFile ), ( "flagFile", E.string r.place.flagFile )
        , ( "tier", E.string r.place.tier ), ( "localPath", localPath )
        , ( "coatQuality", E.string qual ), ( "rule", E.string rule )
        , ( "shape", E.string shape ), ( "shapeRule", E.string shapeRule )
        , ( "contentHash", E.string h ), ( "alternatives", E.list encAlt r.alternatives )
        ]

emitPlacesJson : Dict String String -> List AuditRow -> String
emitPlacesJson ovs rows =
    let
        hashCounts =
            List.foldl
                (\r acc -> if String.isEmpty r.coa.contentHash then acc else Dict.update r.coa.contentHash (\v -> Just (Maybe.withDefault 0 v + 1)) acc)
                Dict.empty
                rows
    in
    E.encode 2 (E.list (encodeRow ovs hashCounts) rows) ++ "\n"
