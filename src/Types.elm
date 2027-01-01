module Types exposing
    ( Bounds, CountryConfig, CountryLabels, Flags, ImageStatus(..), Pin, Place, WikiInfo
    , comparePlacesByQuality, effectiveAlternatives, defaultConfig, defaultPlace, flagsDecoder, isSamePlace
    , normalizeText, placeKind, projectCoords, stripLeadingTownName
    )

import Chessboard exposing (AlternativeCoat)
import Dict exposing (Dict)
import Json.Decode as D
import Regex

type alias Bounds = { minLon : Float, spanLon : Float, maxLat : Float, spanLat : Float, vbW : Float, vbH : Float }
type alias Pin = { name : String, lat : Float, lon : Float }
type alias CountryLabels = { town : String, village : String, searchPlaceholder : String, loadingCoat : String, missingFlag : String }
type alias CountryConfig =
    { iso2 : String, name : String, continent : String, wikiLang : String, defaultCity : String
    , mapSvg : String, viewBox : String, bounds : Bounds, labels : CountryLabels, pins : List Pin
    }

type alias Place =
    { name : String, region : String, lat : Float, lon : Float, file : String, flagFile : String
    , wikiUrl : Maybe String, isTown : Bool, tier : Maybe String, localPath : Maybe String
    , fallbackDataUri : Maybe String, idNositel : Maybe Int, coatQuality : Maybe String, rule : Maybe String, shape : Maybe String, shapeRule : Maybe String, contentHash : Maybe String, alternatives : List AlternativeCoat, iso2 : Maybe String, goodCoats : Int
    }

type alias Flags = { config : CountryConfig, places : List Place, overrides : Dict String String }
type ImageStatus = Loading | Loaded String | Failed String
type alias WikiInfo = { pageUrl : String, intro : String }

defaultConfig : CountryConfig
defaultConfig =
    { iso2 = "sk", name = "Slovensko", continent = "europe", wikiLang = "sk", defaultCity = "Banská Bystrica"
    , mapSvg = "data/sk/map.svg", viewBox = "0 0 1032.3127 532.83154"
    , bounds = { minLon = 16.6, spanLon = 6.4, maxLat = 49.8, spanLat = 2.2, vbW = 1032.3127, vbH = 532.83154 }
    , labels = { town = "Mesto", village = "Obec", searchPlaceholder = "Hľadať ...", loadingCoat = "Načítavam erb...", missingFlag = "Vlajka nie je k dispozícii" }
    , pins = []
    }

defaultPlace : Place
defaultPlace =
    Place "Bratislava" "Bratislavský kraj" 48.1486 17.1077 "Coat of Arms of Bratislava.svg" "Flag of Bratislava.svg" Nothing True (Just "city") Nothing Nothing Nothing (Just "good") Nothing Nothing Nothing Nothing [] Nothing 0

flagsDecoder : D.Decoder Flags
flagsDecoder =
    D.map3 Flags (D.field "config" configDecoder) (D.field "places" (D.list placeDecoder)) (D.field "overrides" (D.dict D.string))

configDecoder : D.Decoder CountryConfig
configDecoder =
    D.map8 (\iso2 name lang city svg vb b lbl -> CountryConfig iso2 name "europe" lang city svg vb b lbl [])
        (D.field "iso2" D.string) (D.field "name" D.string) (D.field "wikiLang" D.string)
        (D.field "defaultCity" D.string) (D.field "mapSvg" D.string) (D.field "viewBox" D.string)
        (D.field "bounds" (D.map4 (\minL spanL maxLat spanLat -> Bounds minL spanL maxLat spanLat 1032.0 533.0) (D.field "minLon" D.float) (D.field "spanLon" D.float) (D.field "maxLat" D.float) (D.field "spanLat" D.float)))
        (D.field "labels" (D.map5 CountryLabels (D.field "town" D.string) (D.field "village" D.string) (D.field "searchPlaceholder" D.string) (D.field "loadingCoat" D.string) (D.field "missingFlag" D.string)))

        |> D.andThen (\c ->
            let
                ( w, h ) =
                    case List.filterMap String.toFloat (String.words c.viewBox) of
                        [ _, _, vw, vh ] -> ( vw, vh )
                        _ -> ( 1032.0, 533.0 )
                b0 = c.bounds
            in
            D.field "pins" (D.list (D.map3 Pin (D.field "name" D.string) (D.field "lat" D.float) (D.field "lon" D.float)))

                |> D.andThen (\ps -> D.maybe (D.field "continent" D.string) |> D.map (\cont -> { c | pins = ps, continent = Maybe.withDefault "europe" cont, bounds = { b0 | vbW = w, vbH = h } }))
        )

placeDecoder : D.Decoder Place
placeDecoder =
    D.map8 (\n r lat lon f ff t loc -> \q rule shape shapeRule cHash alts iso2 goodCoats -> Place n r lat lon f ff Nothing (t == "city" || t == "town") (Just t) loc Nothing Nothing q rule shape shapeRule cHash alts iso2 goodCoats)
        (D.field "name" D.string) (D.field "region" D.string) (D.field "lat" D.float) (D.field "lon" D.float)
        (D.field "file" D.string) (D.field "flagFile" D.string) (D.field "tier" D.string)
        (D.field "localPath" (D.nullable D.string))

        |> D.andThen (\fn -> D.field "coatQuality" (D.nullable D.string) |> D.map fn) |> D.andThen (\fn -> D.maybe (D.field "rule" D.string) |> D.map fn) |> D.andThen (\fn -> D.maybe (D.field "shape" D.string) |> D.map fn) |> D.andThen (\fn -> D.maybe (D.field "shapeRule" D.string) |> D.map fn) |> D.andThen (\fn -> D.maybe (D.field "contentHash" D.string) |> D.map fn) |> D.andThen (\fn -> D.maybe (D.field "alternatives" (D.list (D.map3 AlternativeCoat (D.field "file" D.string) (D.maybe (D.field "commons" D.string) |> D.map (Maybe.withDefault "")) (D.maybe (D.field "sources" (D.list D.string)) |> D.map (Maybe.withDefault []))))) |> D.map (Maybe.withDefault [] >> fn)) |> D.andThen (\fn -> D.maybe (D.field "iso2" D.string) |> D.map fn) |> D.andThen (\fn -> D.maybe (D.field "goodCoats" D.int) |> D.map (Maybe.withDefault 0 >> fn))

qualityRank : Place -> Int
qualityRank p =
    case p.coatQuality of
        Just "good" -> if String.endsWith ".svg" (String.toLower (Maybe.withDefault p.file p.localPath)) then 0 else 1
        Just "medium" -> 2
        Just "low" -> 3
        Just "verylow" -> 4
        Just "noisy" -> 5
        _ -> 6

comparePlacesByQuality : Place -> Place -> Order
comparePlacesByQuality a b =
    case compare (qualityRank a) (qualityRank b) of
        EQ -> compare (normalizeText a.name) (normalizeText b.name)
        other -> other

isSamePlace : Place -> Place -> Bool
isSamePlace a b = a.name == b.name && a.lat == b.lat

placeKind : CountryLabels -> Place -> String
placeKind lbl p =
    if p.isTown || p.tier == Just "town" || p.tier == Just "city" then lbl.town else lbl.village

projectCoords : Bounds -> Float -> Float -> ( Float, Float )
projectCoords b lat lon =
    ( ((lon - b.minLon) / b.spanLon) * b.vbW, ((b.maxLat - lat) / b.spanLat) * b.vbH )

normalizeText : String -> String
normalizeText str =
    let
        repl = [ ( "á", "a" ), ( "ä", "a" ), ( "č", "c" ), ( "ď", "d" ), ( "é", "e" ), ( "í", "i" ), ( "ĺ", "l" ), ( "ľ", "l" ), ( "ň", "n" ), ( "ó", "o" ), ( "ô", "o" ), ( "ŕ", "r" ), ( "š", "s" ), ( "ť", "t" ), ( "ú", "u" ), ( "ý", "y" ), ( "ž", "z" ), ( "č", "c" ), ( "ř", "r" ), ( "ů", "u" ), ( "ě", "e" ), ( "ł", "l" ), ( "ą", "a" ), ( "ę", "e" ), ( "ś", "s" ), ( "ć", "c" ), ( "ń", "n" ), ( "ź", "z" ), ( "ż", "z" ), ( "ö", "o" ), ( "ü", "u" ), ( "ő", "o" ), ( "ű", "u" ) ]
    in
    List.foldl (\( a, b ) acc -> String.replace a b acc) (str |> String.trim |> String.toLower) repl

stripLeadingTownName : String -> String -> String
stripLeadingTownName intro town =
    let
        clean = String.trim intro
        esc = Regex.fromString "[.*+?^${}()|[\\]\\\\]" |> Maybe.map (\re -> Regex.replace re (\m -> "\\" ++ m.match) (String.trim town)) |> Maybe.withDefault (String.trim town)
        stripped = Regex.fromStringWith { caseInsensitive = True, multiline = False } ("^" ++ esc ++ "\\s*(?:\\([^)]*\\)\\s*)?(?:je|sú|bol|bola)?\\s*") |> Maybe.map (\re -> Regex.replace re (\_ -> "") clean) |> Maybe.withDefault clean |> String.trim
    in
    case String.uncons stripped of
        Just ( first, rest ) -> String.cons (Char.toUpper first) rest
        Nothing -> clean

effectiveAlternatives : Place -> List AlternativeCoat
effectiveAlternatives p =
    if List.isEmpty p.alternatives then
        let f = p.localPath |> Maybe.andThen (\lp -> String.split "/" lp |> List.reverse |> List.head) |> Maybe.withDefault p.file
        in [ { file = f, commons = p.file, sources = [ "current" ] } ]
    else p.alternatives
