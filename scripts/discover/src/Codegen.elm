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

encodeRow : Dict String String -> AuditRow -> E.Value
encodeRow ovs r =
    let
        qual = Dict.get r.place.name ovs |> Maybe.withDefault (qualityStr (Audit.classify r.coa))
        localPath = if String.isEmpty r.coa.path || qual == "missing" then E.null else E.string r.coa.path
        encAlt a = E.object [ ( "file", E.string a.file ), ( "commons", E.string a.commons ) ]
    in
    E.object
        [ ( "name", E.string r.place.name ), ( "region", E.string r.place.region )
        , ( "lat", E.float r.place.lat ), ( "lon", E.float r.place.lon )
        , ( "file", E.string r.place.coaFile ), ( "flagFile", E.string r.place.flagFile )
        , ( "tier", E.string r.place.tier ), ( "localPath", localPath )
        , ( "coatQuality", E.string qual ), ( "alternatives", E.list encAlt r.alternatives )
        ]

emitPlacesJson : Dict String String -> List AuditRow -> String
emitPlacesJson ovs rows =
    E.encode 2 (E.list (encodeRow ovs) rows) ++ "\n"
