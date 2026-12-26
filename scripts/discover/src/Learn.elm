module Learn exposing (Weights, CountrySample, emptyWeights, train, scoreCandidate, scoreRichCandidate, encodeWeights)

import Dict exposing (Dict)
import Json.Encode as E


type alias Bucket =
    { prefixes : Dict String Int
    , exts : Dict String Int
    , shapes : Dict String Int
    , sources : Dict String Int
    , tokens : Dict String Int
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
    , places : List { name : String, quality : String, file : String, shape : String, source : String, alternatives : List String }
    }


emptyBucket : Bucket
emptyBucket =
    { prefixes = Dict.empty, exts = Dict.empty, shapes = Dict.empty, sources = Dict.empty, tokens = Dict.empty }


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


extractTokens : String -> List String
extractTokens fn =
    fn
        |> String.toLower
        |> String.map (\c -> if Char.isAlphaNum c then c else ' ')
        |> String.words
        |> List.filter (\t -> String.length t >= 3 && String.length t <= 12 && not (List.member t [ "svg", "png", "jpg", "jpeg", "the", "and", "of", "file" ]))


bump : String -> Int -> Dict String Int -> Dict String Int
bump key delta dict =
    if String.isEmpty key then
        dict

    else
        Dict.update key (\v -> Just (Maybe.withDefault 0 v + delta)) dict


bumpMany : List String -> Int -> Dict String Int -> Dict String Int
bumpMany keys delta dict =
    List.foldl (\k acc -> bump k delta acc) dict keys


bumpBucket : String -> String -> String -> Int -> Bucket -> Bucket
bumpBucket fn shape src delta b =
    { prefixes = bump (getPrefix fn) delta b.prefixes
    , exts = bump (getExt fn) delta b.exts
    , shapes = bump shape delta b.shapes
    , sources = bump src delta b.sources
    , tokens = bumpMany (extractTokens fn) delta b.tokens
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
    , sources = Dict.map clampVal b.sources
    , tokens = Dict.map (\_ v -> clamp -25 35 (v * 2)) b.tokens
    }


applyRuleOverride : { name : String, quality : String } -> ( Bucket, Bucket ) -> ( Bucket, Bucket )
applyRuleOverride ov ( gB, iB ) =
    let
        delta =
            if ov.quality == "good" then 3 else if List.member ov.quality [ "noisy", "missing", "verylow" ] then -3 else 0
    in
    if delta == 0 then
        ( gB, iB )
    else if String.startsWith "@shape-rule:" ov.name then
        let
            parts = String.dropLeft 12 ov.name |> String.split "|"
            getTag tagPref = parts |> List.filter (String.startsWith tagPref) |> List.head |> Maybe.map (String.dropLeft (String.length tagPref)) |> Maybe.withDefault ""
            ( src, shp ) = ( getTag "src:", getTag "shape:" )
            upd b = { b | sources = bump src delta b.sources, shapes = bump shp delta b.shapes }
        in
        ( upd gB, upd iB )
    else if String.startsWith "@rule:" ov.name then
        let
            parts = String.dropLeft 6 ov.name |> String.split "|"
            getTag tagPref = parts |> List.filter (String.startsWith tagPref) |> List.head |> Maybe.map (String.dropLeft (String.length tagPref)) |> Maybe.withDefault ""
            ( src, pref, ext ) = ( getTag "src:", getTag "pref:", getTag "ext:" )
            cleanPref = if pref == "none" then "" else pref
            cleanExt = if ext == "none" then "" else ext
            upd b = { b | sources = bump src delta b.sources, prefixes = bump cleanPref delta b.prefixes, exts = bump cleanExt delta b.exts }
        in
        ( upd gB, upd iB )
    else
        ( gB, iB )


train : List CountrySample -> Weights
train countries =
    let
        stepCountry c acc =
            let
                ovDict = List.map (\o -> ( o.name, o.quality )) c.overrides |> Dict.fromList
                ( gRule, iRule ) = List.foldl applyRuleOverride ( acc.global, emptyBucket ) c.overrides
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
                        ( bumpBucket p.file p.shape p.source -2 gB, bumpBucket p.file p.shape p.source -3 iB )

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
                                ( bumpBucket it.file p.shape p.source d gAcc, bumpBucket it.file p.shape p.source (d * 2) iAcc )
                        in
                        List.foldl applyItem ( gB, iB ) items

                    else
                        ( gB, iB )

                ( nextGlobal, nextIso ) =
                    List.foldl stepPlace ( gRule, iRule ) c.places
            in
            { global = nextGlobal, byIso = Dict.insert c.iso2 (clampBucket nextIso) acc.byIso }

        raw =
            List.foldl stepCountry emptyWeights countries
    in
    { global = clampBucket raw.global, byIso = raw.byIso }


scoreRichCandidate : Weights -> String -> String -> String -> String -> Int
scoreRichCandidate weights iso2 src shape filename =
    let
        ext = getExt filename
        pref = getPrefix filename
        toks = extractTokens filename

        scoreFrom b =
            let
                shieldBonus = Dict.get shape b.shapes |> Maybe.withDefault 0 |> (\w -> w // 4)
                srcBonus = Dict.get src b.sources |> Maybe.withDefault 0 |> (\w -> w // 4)
                tokBonus = toks |> List.filterMap (\t -> Dict.get t b.tokens) |> List.sum |> (\w -> w // 4)
            in
            (Dict.get ext b.exts |> Maybe.withDefault 0)
                + (Dict.get pref b.prefixes |> Maybe.withDefault 0)
                + shieldBonus
                + srcBonus
                + tokBonus

        isoScore =
            Dict.get iso2 weights.byIso |> Maybe.map scoreFrom |> Maybe.withDefault 0
    in
    scoreFrom weights.global + isoScore


scoreCandidate : Weights -> String -> String -> Int
scoreCandidate weights iso2 filename =
    scoreRichCandidate weights iso2 "wiki" "shield" filename


encodeWeights : Weights -> String
encodeWeights w =
    let
        encBucket b =
            E.object
                [ ( "prefixes", E.dict identity E.int b.prefixes )
                , ( "exts", E.dict identity E.int b.exts )
                , ( "shapes", E.dict identity E.int b.shapes )
                , ( "sources", E.dict identity E.int b.sources )
                , ( "tokens", E.dict identity E.int b.tokens )
                ]
    in
    E.encode 2
        (E.object
            [ ( "global", encBucket w.global )
            , ( "byIso", E.dict identity encBucket w.byIso )
            ]
        )
        ++ "\n"
