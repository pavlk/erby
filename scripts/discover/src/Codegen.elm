module Codegen exposing (emitAllPlaces)

import Audit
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

emitAllPlaces : List AuditRow -> String
emitAllPlaces rows =
    let
        header =
            [ "module AllPlaces exposing (allPlaces)"
            , ""
            , "import Types exposing (Place)"
            , ""
            , "p : String -> String -> Float -> Float -> String -> String -> Maybe String -> Maybe String -> Maybe String -> Place"
            , "p name region lat lon file flagFile tier localPath qual ="
            , "    Place name region lat lon file flagFile Nothing False tier localPath Nothing Nothing qual"
            , ""
            , "allPlaces : List Place"
            , "allPlaces ="
            ]

        renderRow idx r =
            let
                prefix = if idx == 0 then "    [ " else "    , "
                localPath = if String.isEmpty r.coa.path then "Nothing" else "(Just \"" ++ escape r.coa.path ++ "\")"
                qual = "(Just \"" ++ qualityStr (Audit.classify r.coa) ++ "\")"
            in
            prefix
                ++ "p \"" ++ escape r.place.name ++ "\" \"" ++ escape r.place.region ++ "\" "
                ++ String.fromFloat r.place.lat ++ " " ++ String.fromFloat r.place.lon ++ " "
                ++ "\"" ++ escape r.place.coaFile ++ "\" \"" ++ escape r.place.flagFile ++ "\" "
                ++ "(Just \"" ++ escape r.place.tier ++ "\") " ++ localPath ++ " " ++ qual
    in
    String.join "\n" (header ++ List.indexedMap renderRow rows ++ [ "    ]", "" ])

escape : String -> String
escape =
    String.replace "\\" "\\\\" >> String.replace "\"" "\\\""
