module Learn exposing (Weights, CountrySample, emptyWeights, train, scoreCandidate, encodeWeights)

import Dict exposing (Dict)
import Json.Encode as E


type alias Bucket =
    { prefixes : Dict String Int
    , exts : Dict String Int
    , shapes : Dict String Int
    }


type alias Weights =
    { global : Bucket
    , byIso : Dict String Bucket
    }


type alias SampleItem =
    { file : String
    , chosen : Bool
    }


type alias CountrySample =
    { iso2 : String
    , overrides : List { name : String, quality : String }
    , places : List { name : String, quality : String, file : String, shape : String, alternatives : List String }
    }


emptyBucket : Bucket
emptyBucket =
    { prefixes = Dict.empty, exts = Dict.empty, shapes = Dict.empty }


emptyWeights : Weights
emptyWeights =
    { global = emptyBucket, byIso = Dict.empty }


getExt : String -> String
getExt fn =
    case List.reverse (String.split "." (String.toLower fn)) of
        ext :: _ :: _ ->
            ext

        _ ->
            ""


getPrefix : String -> String
getPrefix fn =
    let
        parts =
            String.split "_" (String.toLower fn)
    in
    case parts of
        a :: b :: _ :: _ ->
            if String.length a >= 2 && String.length a <= 12 && String.length b >= 2 && String.length b <= 6 then
                a ++ "_" ++ b ++ "_"

            else if String.length a >= 2 && String.length a <= 12 then
                a ++ "_"

            else
                ""

        a :: _ :: _ ->
            if String.length a >= 2 && String.length a <= 12 then
                a ++ "_"

            else
                ""

        _ ->
            ""


bump : String -> Int -> Dict String Int -> Dict String Int
bump key delta dict =
    if String.isEmpty key then
        dict

    else
        Dict.update key (\v -> Just (Maybe.withDefault 0 v + delta)) dict


bumpBucket : String -> String -> Int -> Bucket -> Bucket
bumpBucket fn shape delta b =
    { prefixes = bump (getPrefix fn) delta b.prefixes
    , exts = bump (getExt fn) delta b.exts
    , shapes = bump shape delta b.shapes
    }


clampBucket : Bucket -> Bucket
clampBucket b =
    let
        clampVal _ v =
            clamp -40 60 (v * 3)
    in
    { prefixes = Dict.map clampVal b.prefixes
    , exts = Dict.map clampVal b.exts
    , shapes = Dict.map clampVal b.shapes
    }


train : List CountrySample -> Weights
train countries =
    let
        stepCountry c acc =
            let
                ovDict = List.map (\o -> ( o.name, o.quality )) c.overrides |> Dict.fromList
                stepPlace p ( gB, iB ) =
                    let
                        ovStatus =
                            Dict.get p.name ovDict

                        isBadOv =
                            case ovStatus of
                                Just s ->
                                    List.member s [ "noisy", "missing", "verylow" ]

                                Nothing ->
                                    False

                        isGood =
                            ovStatus == Just "good" || (List.length p.alternatives > 1 && p.quality == "good")
                    in
                    if isBadOv && not (String.isEmpty p.file) then
                        ( bumpBucket p.file p.shape -2 gB, bumpBucket p.file p.shape -3 iB )

                    else if isGood && not (String.isEmpty p.file) then
                        let
                            items : List SampleItem
                            items =
                                if List.isEmpty p.alternatives then
                                    [ { file = p.file, chosen = True } ]

                                else
                                    List.map (\a -> { file = a, chosen = a == p.file }) p.alternatives

                            applyItem it ( gAcc, iAcc ) =
                                let
                                    d =
                                        if it.chosen then
                                            2

                                        else
                                            -1
                                in
                                ( bumpBucket it.file p.shape d gAcc, bumpBucket it.file p.shape (d * 2) iAcc )
                        in
                        List.foldl applyItem ( gB, iB ) items

                    else
                        ( gB, iB )

                ( nextGlobal, nextIso ) =
                    List.foldl stepPlace ( acc.global, emptyBucket ) c.places
            in
            { global = nextGlobal, byIso = Dict.insert c.iso2 (clampBucket nextIso) acc.byIso }

        raw =
            List.foldl stepCountry emptyWeights countries
    in
    { global = clampBucket raw.global, byIso = raw.byIso }


scoreCandidate : Weights -> String -> String -> Int
scoreCandidate weights iso2 filename =
    let
        ext =
            getExt filename

        pref =
            getPrefix filename

        scoreFrom b =
            let
                shieldBonus =
                    Dict.get "shield" b.shapes |> Maybe.withDefault 0 |> (\w -> w // 4)
            in
            (Dict.get ext b.exts |> Maybe.withDefault 0) + (Dict.get pref b.prefixes |> Maybe.withDefault 0) + shieldBonus

        isoScore =
            Dict.get iso2 weights.byIso |> Maybe.map scoreFrom |> Maybe.withDefault 0
    in
    scoreFrom weights.global + isoScore


encodeWeights : Weights -> String
encodeWeights w =
    let
        encBucket b =
            E.object
                [ ( "prefixes", E.dict identity E.int b.prefixes )
                , ( "exts", E.dict identity E.int b.exts )
                , ( "shapes", E.dict identity E.int b.shapes )
                ]
    in
    E.encode 2
        (E.object
            [ ( "global", encBucket w.global )
            , ( "byIso", E.dict identity encBucket w.byIso )
            ]
        )
        ++ "\n"
