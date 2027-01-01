module Codegen exposing (emitPlacesJson)

import Audit
import Dict exposing (Dict)
import Json.Encode as E
import Overrides exposing (ParsedOverrides)
import Types exposing (AuditRow, Quality(..))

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
            _ ->
                ( "unknown", "lo" )

sourceTag : AuditRow -> String
sourceTag r =
    if not (String.isEmpty r.place.coaFile) then "wikidata-P94"
    else if not (String.isEmpty r.coa.path) then "wiki"
    else "none"

ruleSignature : AuditRow -> String
ruleSignature r =
    let
        fileName =
            if not (String.isEmpty r.place.coaFile) then r.place.coaFile
            else String.split "/" r.coa.path |> List.reverse |> List.head |> Maybe.withDefault ""
        lower = String.toLower fileName
        pref =
            case String.split "_" lower of
                p :: _ :: _ ->
                    if String.length p >= 2 && String.length p <= 10 then p ++ "_" else "none"
                _ ->
                    "none"
        ext =
            case List.reverse (String.split "." lower) of
                e :: _ :: _ ->
                    if String.length e <= 5 then e else "none"
                _ ->
                    "none"
    in
    "src:" ++ sourceTag r ++ "|pref:" ++ pref ++ "|ext:" ++ ext

encodeRow : ParsedOverrides -> Dict String Int -> AuditRow -> E.Value
encodeRow ovs hashCounts r =
    let
        rule = ruleSignature r
        ( shape, resB ) = classifyGeometry r.coa.dim
        shapeRule = "src:" ++ sourceTag r ++ "|shape:" ++ shape ++ "|res:" ++ resB
        h = r.coa.contentHash
        isDupPlaceholder = not (String.isEmpty h) && (Dict.get h hashCounts |> Maybe.withDefault 0) >= 2
        resolvedQual =
            case Overrides.resolveQuality { name = r.place.name, contentHash = h, shapeRule = shapeRule, rule = rule } ovs of
                Just q -> q
                Nothing -> if isDupPlaceholder then Noisy else Audit.classify r.coa
        qualStr = Overrides.qualityToString resolvedQual
        localPath = if String.isEmpty r.coa.path || resolvedQual == Missing then E.null else E.string r.coa.path
        encAlt a = E.object [ ( "file", E.string a.file ), ( "commons", E.string a.commons ) ]
    in
    E.object
        [ ( "name", E.string r.place.name ), ( "region", E.string r.place.region ), ( "lat", E.float r.place.lat ), ( "lon", E.float r.place.lon )
        , ( "file", E.string r.place.coaFile ), ( "flagFile", E.string r.place.flagFile ), ( "tier", E.string r.place.tier ), ( "localPath", localPath )
        , ( "coatQuality", E.string qualStr ), ( "rule", E.string rule ), ( "shape", E.string shape ), ( "shapeRule", E.string shapeRule )
        , ( "contentHash", E.string h ), ( "alternatives", E.list encAlt r.alternatives )
        ]

emitPlacesJson : ParsedOverrides -> List AuditRow -> String
emitPlacesJson ovs rows =
    let
        hashCounts =
            List.foldl
                (\r acc -> if String.isEmpty r.coa.contentHash then acc else Dict.update r.coa.contentHash (\v -> Just (Maybe.withDefault 0 v + 1)) acc)
                Dict.empty
                rows
    in
    E.encode 2 (E.list (encodeRow ovs hashCounts) rows) ++ "\n"
