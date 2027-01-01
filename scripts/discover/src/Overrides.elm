module Overrides exposing (ParsedOverrides, empty, getMediaOverride, hasPlaceOverride, isDuplicateFile, isExplicitGood, parseOverrides, qualityFromString, qualityToString, resolveQuality)

import Dict exposing (Dict)
import Set exposing (Set)
import Types exposing (MediaKind(..), Quality(..))

type alias ParsedOverrides =
    { placeQualities : Dict String Quality
    , hashQualities : Dict String Quality
    , shapeRuleQualities : Dict String Quality
    , ruleQualities : Dict String Quality
    , dupFiles : Set ( String, String )
    , mediaUrls : Dict ( String, String ) String
    }

empty : ParsedOverrides
empty =
    { placeQualities = Dict.empty, hashQualities = Dict.empty, shapeRuleQualities = Dict.empty, ruleQualities = Dict.empty, dupFiles = Set.empty, mediaUrls = Dict.empty }

qualityFromString : String -> Maybe Quality
qualityFromString raw =
    case String.toLower (String.trim raw) of
        "good" -> Just Good
        "medium" -> Just Medium
        "low" -> Just Low
        "verylow" -> Just VeryLow
        "noisy" -> Just Noisy
        "missing" -> Just Missing
        _ -> Nothing

qualityToString : Quality -> String
qualityToString q =
    case q of
        Good -> "good"
        Medium -> "medium"
        Low -> "low"
        VeryLow -> "verylow"
        Noisy -> "noisy"
        Missing -> "missing"

parseOverrides : String -> ParsedOverrides
parseOverrides tsv =
    tsv |> String.lines |> List.foldl parseLine empty

parseLine : String -> ParsedOverrides -> ParsedOverrides
parseLine rawLine acc =
    let
        line = String.trim rawLine
    in
    if String.isEmpty line || String.startsWith "#" line then
        acc
    else
        case String.split "\t" line of
            col1 :: col2 :: target :: _ ->
                if not (String.isEmpty (String.trim target)) then
                    { acc | mediaUrls = Dict.insert ( String.trim col1, String.trim col2 ) (String.trim target) acc.mediaUrls }
                else
                    parseTwoCol (String.trim col1) (String.trim col2) acc
            [ col1, col2 ] ->
                parseTwoCol (String.trim col1) (String.trim col2) acc
            _ ->
                acc

parseTwoCol : String -> String -> ParsedOverrides -> ParsedOverrides
parseTwoCol k v acc =
    if String.startsWith "@dup:" k then
        case String.split ":" (String.dropLeft 5 k) of
            iso :: fileParts ->
                let
                    file = String.join ":" fileParts
                in
                if v == "1" && not (String.isEmpty iso) && not (String.isEmpty file) then
                    { acc | dupFiles = Set.insert ( String.toLower iso, file ) acc.dupFiles }
                else
                    acc
            _ ->
                acc
    else if String.startsWith "@hash:" k then
        qualityFromString v |> Maybe.map (\q -> { acc | hashQualities = Dict.insert (String.dropLeft 6 k) q acc.hashQualities }) |> Maybe.withDefault acc
    else if String.startsWith "@shape-rule:" k then
        qualityFromString v |> Maybe.map (\q -> { acc | shapeRuleQualities = Dict.insert (String.dropLeft 12 k) q acc.shapeRuleQualities }) |> Maybe.withDefault acc
    else if String.startsWith "@rule:" k then
        qualityFromString v |> Maybe.map (\q -> { acc | ruleQualities = Dict.insert (String.dropLeft 6 k) q acc.ruleQualities }) |> Maybe.withDefault acc
    else if String.startsWith "@" k then
        acc
    else
        qualityFromString v |> Maybe.map (\q -> { acc | placeQualities = Dict.insert k q acc.placeQualities }) |> Maybe.withDefault acc

getMediaOverride : MediaKind -> String -> ParsedOverrides -> Maybe String
getMediaOverride kind slug ovs =
    Dict.get ( slug, if kind == Coat then "coa" else "flag" ) ovs.mediaUrls

hasPlaceOverride : String -> ParsedOverrides -> Bool
hasPlaceOverride name ovs =
    Dict.member name ovs.placeQualities

isExplicitGood : String -> ParsedOverrides -> Bool
isExplicitGood name ovs =
    Dict.get name ovs.placeQualities == Just Good

isDuplicateFile : String -> String -> ParsedOverrides -> Bool
isDuplicateFile iso2 file ovs =
    Set.member ( String.toLower iso2, file ) ovs.dupFiles

resolveQuality : { name : String, contentHash : String, shapeRule : String, rule : String } -> ParsedOverrides -> Maybe Quality
resolveQuality item ovs =
    case Dict.get item.name ovs.placeQualities of
        Just q -> Just q
        Nothing ->
            case (if String.isEmpty item.contentHash then Nothing else Dict.get item.contentHash ovs.hashQualities) of
                Just hq -> Just hq
                Nothing ->
                    case Dict.get item.shapeRule ovs.shapeRuleQualities of
                        Just sq -> Just sq
                        Nothing -> Dict.get item.rule ovs.ruleQualities
