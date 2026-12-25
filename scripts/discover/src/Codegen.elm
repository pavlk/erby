module Codegen exposing (emitPlacesJson)

import Audit
import Json.Encode as E
import Types exposing (AuditRow, Quality(..))

qualityStr : Quality -> String
qualityStr q =
    case q of
        Good -> "good"
        Medium -> "medium"
        Low -> "low"
        VeryLow -> "verylow"
        Noisy -> "noisy"
        Missing -> "missing"

encodeRow : AuditRow -> E.Value
encodeRow r =
    let
        qual =
            qualityStr (Audit.classify r.coa)

        localPath =
            if String.isEmpty r.coa.path || qual == "missing" then
                E.null

            else
                E.string r.coa.path
    in
    E.object
        [ ( "name", E.string r.place.name )
        , ( "region", E.string r.place.region )
        , ( "lat", E.float r.place.lat )
        , ( "lon", E.float r.place.lon )
        , ( "file", E.string r.place.coaFile )
        , ( "flagFile", E.string r.place.flagFile )
        , ( "tier", E.string r.place.tier )
        , ( "localPath", localPath )
        , ( "coatQuality", E.string qual )
        ]

emitPlacesJson : List AuditRow -> String
emitPlacesJson rows =
    E.encode 2 (E.list encodeRow rows) ++ "\n"
