module Audit exposing (classify, formatSummary, toAuditTsv)

import Types exposing (AuditRow, MediaResult, Quality(..))

classify : MediaResult -> Quality
classify res =
    if String.isEmpty res.path || res.dim == "0x0" then
        Missing
    else if res.dim == "SVG" then
        Good
    else
        case String.split "x" res.dim of
            [ wS, hS ] ->
                let
                    w = toFloat (Maybe.withDefault 0 (String.toInt wS))
                    h = toFloat (Maybe.withDefault 0 (String.toInt hS))
                    ratio = if h > 0 then w / h else 0
                    maxD = max w h
                    isShield = ratio >= 0.60 && ratio <= 1.02
                in
                if ratio < 0.58 || ratio > 1.35 then Noisy
                else if maxD >= 600 || (isShield && maxD >= 200) then Good
                else if maxD >= 300 then Medium
                else if maxD >= 150 then Low
                else VeryLow
            _ -> Low

toAuditTsv : List AuditRow -> String
toAuditTsv rows =
    let
        header = "name\tregion\tlat\tlon\ttier\tcoa_file\tcoa_url\tcoa_dim\tflag_file\tflag_url\tflag_dim"
        formatRow r =
            String.join "\t"
                [ r.place.name, r.place.region, String.fromFloat r.place.lat, String.fromFloat r.place.lon, r.place.tier
                , r.place.coaFile, r.coa.path, r.coa.dim, r.place.flagFile, r.flag.path, r.flag.dim
                ]
    in
    String.join "\n" (header :: List.map formatRow rows) ++ "\n"

formatSummary : String -> List AuditRow -> String
formatSummary iso2 rows =
    let
        tot = List.length rows
        towns = List.filter (\r -> r.place.tier == "town" || r.place.tier == "city") rows
        goodAll = List.length (List.filter (\r -> classify r.coa == Good) rows)
        goodTowns = List.length (List.filter (\r -> classify r.coa == Good) towns)
        pct n d = if d == 0 then "0%" else String.fromInt (round (toFloat n * 100 / toFloat d)) ++ "%"
    in
    "[" ++ String.toUpper iso2 ++ "] places: " ++ String.fromInt tot
        ++ " | good coats: " ++ String.fromInt goodAll ++ " (" ++ pct goodAll tot ++ ")"
        ++ " | towns: " ++ String.fromInt goodTowns ++ "/" ++ String.fromInt (List.length towns) ++ " (" ++ pct goodTowns (List.length towns) ++ ")"
