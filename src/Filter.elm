module Filter exposing (applyOverrides, filteredPlaces, keyDecoder, nextMaxTier, overridesToTsv, placeRank, selectAfterQuality, stepPlace)

import Dict exposing (Dict)
import Json.Decode as D
import Types exposing (..)

placeRank : Place -> Int
placeRank p =
    case p.coatQuality of
        Just "good" -> 1
        Just "medium" -> 2
        Just "low" -> 3
        Just "verylow" -> 4
        Just "noisy" -> 5
        _ -> 6

nextMaxTier : Int -> Int
nextMaxTier t = if t >= 2 && t < 6 then t + 1 else 2

applyOverrides : Dict String String -> List Place -> List Place
applyOverrides ovs list =
    let
        lookup p =
            case Dict.get p.name ovs of
                Just q -> Just q
                Nothing ->
                    case p.contentHash |> Maybe.andThen (\h -> if h == "" then Nothing else Dict.get ("@hash:" ++ h) ovs) of
                        Just hq -> Just hq
                        Nothing ->
                            case p.shapeRule |> Maybe.andThen (\sr -> Dict.get ("@shape-rule:" ++ sr) ovs) of
                                Just sq -> Just sq
                                Nothing -> p.rule |> Maybe.andThen (\r -> Dict.get ("@rule:" ++ r) ovs)
    in
    List.map (\p -> case lookup p of
        Just "missing" -> { p | coatQuality = Just "missing", localPath = Nothing }
        Just q -> { p | coatQuality = Just q }
        Nothing -> p
    ) list |> List.sortWith comparePlacesByQuality

filteredPlaces : { a | searchQuery : String, maxTier : Int, places : List Place } -> List Place
filteredPlaces m =
    let
        q = normalizeText m.searchQuery
        base = if m.maxTier < 6 then List.filter (\p -> placeRank p <= m.maxTier) m.places else m.places
    in
    if q == "" then base else List.filter (\p -> String.contains q (normalizeText p.name) || String.contains q (normalizeText p.region)) base

indexOfPlace : Place -> List Place -> Int
indexOfPlace target list =
    List.indexedMap Tuple.pair list |> List.filter (\( _, p ) -> isSamePlace target p) |> List.head |> Maybe.map Tuple.first |> Maybe.withDefault 0

stepPlace : Int -> Place -> List Place -> Maybe Place
stepPlace delta current list =
    case List.length list of
        0 -> Nothing
        n -> List.drop (modBy n (indexOfPlace current list + delta)) list |> List.head

selectAfterQuality : String -> Place -> List Place -> List Place -> Place
selectAfterQuality q selected oldList newList =
    List.drop (min (indexOfPlace selected oldList) (max 0 (List.length newList - 1))) newList |> List.head |> Maybe.withDefault { selected | coatQuality = Just q }

overridesToTsv : Dict String String -> String
overridesToTsv ovs = Dict.toList ovs |> List.map (\( k, v ) -> k ++ "\t" ++ v) |> String.join "\n"

keyDecoder : { step : Int -> msg, setQuality : String -> msg, copyOverrides : msg, cycleMaxTier : msg } -> D.Decoder msg
keyDecoder msgs =
    D.map2 Tuple.pair (D.field "key" D.string) (D.at [ "target", "tagName" ] D.string |> D.maybe)
        |> D.andThen (\( key, tag ) ->
            if tag == Just "INPUT" || tag == Just "TEXTAREA" then D.fail "ignore"
            else if key == "ArrowLeft" then D.succeed (msgs.step -1)
            else if key == "ArrowRight" then D.succeed (msgs.step 1)
            else if key == "1" then D.succeed (msgs.setQuality "good")
            else if key == "2" then D.succeed (msgs.setQuality "medium")
            else if key == "3" then D.succeed (msgs.setQuality "low")
            else if key == "4" then D.succeed (msgs.setQuality "verylow")
            else if key == "5" then D.succeed (msgs.setQuality "noisy")
            else if key == "6" then D.succeed (msgs.setQuality "missing")
            else if key == "0" then D.succeed msgs.copyOverrides
            else if key == "v" || key == "V" then D.succeed msgs.cycleMaxTier
            else D.fail "other"
        )
