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
                    isShield = ratio >= 0.74 && ratio <= 0.98
                in
                if ratio < 0.72 || ratio > 1.25 then Noisy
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

formatSummary : List AuditRow -> String
formatSummary rows =
    let
        towns = List.filter (\r -> r.place.tier == "town" || r.place.tier == "city") rows
        pad n s = s ++ String.repeat (max 0 (n - String.length s)) " "
        block title subset =
            let
                tot = List.length subset
                cnt getter q = List.length (List.filter (\r -> classify (getter r) == q) subset)
                pct n = if tot == 0 then "0 (0.0%)" else String.fromInt n ++ " (" ++ String.fromFloat (toFloat (round (toFloat n * 1000 / toFloat tot)) / 10) ++ "%)"
                line lbl q = pad 18 lbl ++ " | " ++ pad 18 (pct (cnt .flag q)) ++ " | " ++ pct (cnt .coa q)
            in
            String.join "\n"
                [ "\n" ++ title ++ " (n = " ++ String.fromInt tot ++ ")"
                , String.repeat 60 "-"
                , line "Good (>=600/SVG)" Good
                , line "Medium (300-599)" Medium
                , line "Low (150-299)" Low
                , line "VeryLow (<150px)" VeryLow
                , line "Noisy/Banner" Noisy
                , line "Missing" Missing
                ]
    in
    block "ALL MUNICIPALITIES (TOWNS & VILLAGES)" rows ++ "\n" ++ block "TOWNS ONLY" towns
