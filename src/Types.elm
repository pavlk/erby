module Types exposing
    ( ImageStatus(..)
    , Place
    , WikiInfo
    , comparePlacesByQuality
    , defaultPlace
    , isSamePlace
    , normalizeSlovak
    , placeKind
    , projectCoords
    , registryDetailUrl
    , stripLeadingTownName
    )

import Dict exposing (Dict)
import Regex


type alias Place =
    { name : String
    , region : String
    , lat : Float
    , lon : Float
    , file : String
    , flagFile : String
    , wikiUrl : Maybe String
    , isTown : Bool
    , tier : Maybe String
    , localPath : Maybe String
    , fallbackDataUri : Maybe String
    , idNositel : Maybe Int
    , coatQuality : Maybe String
    }


type ImageStatus
    = Loading
    | Loaded String
    | Failed String


type alias WikiInfo =
    { pageUrl : String
    , intro : String
    }


defaultPlace : Place
defaultPlace =
    Place "Bratislava" "Bratislavský kraj" 48.1486 17.1077 "Coat of Arms of Bratislava.svg" "Flag of Bratislava.svg" Nothing True (Just "city") Nothing Nothing (Just 229) (Just "good")


isSvgCoat : Place -> Bool
isSvgCoat p =
    String.endsWith ".svg" (String.toLower (Maybe.withDefault p.file p.localPath))

qualityRank : Place -> Int
qualityRank p =
    case p.coatQuality of
        Just "good" ->
            if isSvgCoat p then
                0

            else
                1

        Just "medium" ->
            2

        Just "low" ->
            3

        Just "verylow" ->
            4

        Just "noisy" ->
            5

        _ ->
            6

comparePlacesByQuality : Place -> Place -> Order
comparePlacesByQuality a b =
    case compare (qualityRank a) (qualityRank b) of
        EQ ->
            compare (normalizeSlovak a.name) (normalizeSlovak b.name)

        other ->
            other


isSamePlace : Place -> Place -> Bool
isSamePlace a b =
    a.name == b.name && a.lat == b.lat


placeKind : Place -> String
placeKind p =
    if p.isTown || p.tier == Just "town" || p.tier == Just "city" then
        "Mesto"

    else
        "Obec"


projectCoords : Float -> Float -> ( Float, Float )
projectCoords lat lon =
    ( ((lon - 16.6) / 6.4) * 1032.0
    , ((49.8 - lat) / 2.2) * 533.0
    )


normalizeSlovak : String -> String
normalizeSlovak str =
    let
        diacritics =
            [ ( "á", "a" ), ( "ä", "a" ), ( "č", "c" ), ( "ď", "d" ), ( "é", "e" ), ( "í", "i" )
            , ( "ĺ", "l" ), ( "ľ", "l" ), ( "ň", "n" ), ( "ó", "o" ), ( "ô", "o" ), ( "ŕ", "r" )
            , ( "š", "s" ), ( "ť", "t" ), ( "ú", "u" ), ( "ý", "y" ), ( "ž", "z" )
            ]
    in
    List.foldl (\( a, b ) acc -> String.replace a b acc) (str |> String.trim |> String.toLower) diacritics


knownNositelIds : Dict String Int
knownNositelIds =
    Dict.fromList
        [ ( "bratislava", 229 ), ( "košice", 3250 ), ( "prešov", 1938 ), ( "žilina", 2875 ), ( "banská bystrica", 89 )
        , ( "nitra", 1621 ), ( "trnava", 2539 ), ( "trenčín", 2517 ), ( "martin", 1432 ), ( "poprad", 1892 )
        , ( "prievidza", 1945 ), ( "zvolen", 2856 ), ( "považská bystrica", 1906 ), ( "michalovce", 1471 ), ( "nové zámky", 1665 )
        , ( "spišská nová ves", 2248 ), ( "komárno", 1094 ), ( "humenné", 771 ), ( "levice", 1272 ), ( "bardejov", 105 )
        , ( "liptovský mikuláš", 1308 ), ( "lučenec", 1344 ), ( "piešťany", 1811 ), ( "ružomberok", 2075 ), ( "topoľčany", 2495 )
        ]


registryDetailUrl : Place -> String
registryDetailUrl p =
    let
        key =
            String.trim p.name |> String.toLower

        extractedId =
            Regex.fromString "_(\\d+)_\\d+\\.(?:jpg|jpeg|png|svg)"
                |> Maybe.andThen (\re -> List.head (Regex.find re p.file))

                |> Maybe.andThen (\m -> List.head m.submatches |> Maybe.andThen identity)
                |> Maybe.andThen String.toInt

        maybeId =
            case p.idNositel of
                Just id ->
                    Just id

                Nothing ->
                    case extractedId of
                        Just id ->
                            Just id

                        Nothing ->
                            Dict.get key knownNositelIds
    in
    case maybeId of
        Just id ->
            "https://minv.sk" ++ String.fromInt id

        Nothing ->
            "https://minv.sk"


stripLeadingTownName : String -> String -> String
stripLeadingTownName intro town =
    let
        clean =
            String.trim intro

        escaped =
            Regex.fromString "[.*+?^${}()|[\\]\\\\]"
                |> Maybe.map (\re -> Regex.replace re (\m -> "\\" ++ m.match) (String.trim town))
                |> Maybe.withDefault (String.trim town)

        stripped =
            Regex.fromStringWith { caseInsensitive = True, multiline = False }
                ("^" ++ escaped ++ "\\s*(?:\\([^)]*\\)\\s*)?(?:je|sú|bol|bola)?\\s*")
                |> Maybe.map (\re -> Regex.replace re (\_ -> "") clean)
                |> Maybe.withDefault clean
                |> String.trim
    in
    case String.uncons stripped of
        Just ( first, rest ) ->
            String.cons (Char.toUpper first) rest

        Nothing ->
            clean
