module Sources.Wiki exposing (apiUrls, prefixApiUrls, commonsFileApiUrl, localFileApiUrl, decodeImageInfo, decodeAllImages, extractCandidates, rankFiles)

import Dict
import Json.Decode as D
import Learn
import Types exposing (Candidate, MediaKind(..), PlaceNorm)

encTitle : String -> String
encTitle s =
    s |> String.trim |> String.replace " " "_" |> String.replace "&" "%26" |> String.replace "?" "%3F" |> String.replace "+" "%2B"

localFileApiUrl : String -> String -> String
localFileApiUrl lang file =
    "https://" ++ lang ++ ".wikipedia.org/w/api.php?action=query&titles=File:" ++ encTitle file ++ "&prop=imageinfo&iiprop=url%7Csize&format=json"

commonsFileApiUrl : String -> String
commonsFileApiUrl file =
    "https://" ++ String.join "." [ "commons", "wikimedia", "org" ] ++ "/w/api.php?action=query&titles=File:" ++ encTitle file ++ "&prop=imageinfo&iiprop=url%7Csize&format=json"

countryPrefixes : String -> String -> List String
countryPrefixes iso2 slug =
    case iso2 of
        "de" -> [ "DEU_" ++ slug ++ "_COA", "Wappen_" ++ slug, "Wappen_von_" ++ slug ]
        "at" -> [ "AUT_" ++ slug ++ "_COA", "Wappen_" ++ slug ]
        "ch" -> [ slug ++ "_blazon", "Wappen_" ++ slug, "Armoiries_" ++ slug ]
        "it" -> [ slug ++ "-Stemma", "Stemma_di_" ++ slug ]
        "es" -> [ "Escudo_de_" ++ slug, "Escudo_de_armas_de_" ++ slug ]
        "pt" -> [ "Brasão_de_" ++ slug, "Brasao_de_" ++ slug ]
        "br" -> [ "Brasão_de_" ++ slug, "Brasao_de_" ++ slug ]
        "fr" -> [ "Blason_ville_fr_" ++ slug, "Blason_" ++ slug ]
        "nl" -> [ "Wapen_van_" ++ slug, slug ++ "_wapen" ]
        "be" -> [ "Wapen_van_" ++ slug, "Blason_" ++ slug ]
        "no" -> [ slug ++ "_komm", "Coat_of_arms_of_" ++ slug ]
        "se" -> [ slug ++ "_vapen", "Coat_of_arms_of_" ++ slug ]
        "fi" -> [ slug ++ ".vaakuna", slug ++ "_vaakuna" ]
        "dk" -> [ slug ++ "_Kommune_våben", "Coat_of_arms_of_" ++ slug ]
        "ua" -> [ "Coat_of_arms_of_" ++ slug, "Герб_" ++ slug ]
        "bg" -> [ "Герб_на_" ++ slug, "Coat_of_arms_of_" ++ slug ]
        "gb" -> [ "Arms_of_" ++ slug, "Coat_of_arms_of_" ++ slug, "Coat_of_arms_of_the_City_of_" ++ slug ]
        "au" -> [ "Coat_of_arms_of_" ++ slug, "Coat_of_arms_of_the_City_of_" ++ slug, "Arms_of_" ++ slug ]
        "ca" -> [ "Arms_of_" ++ slug, "Coat_of_arms_of_" ++ slug, "Coat_of_arms_of_the_City_of_" ++ slug ]
        "nz" -> [ "Coat_of_arms_of_" ++ slug, "Coat_of_arms_of_the_City_of_" ++ slug ]
        "us" -> [ "Seal_of_" ++ slug, "Coat_of_arms_of_" ++ slug, "Emblem_of_" ++ slug ]
        "in" -> [ "Emblem_of_" ++ slug, "Seal_of_" ++ slug, "Logo_of_" ++ slug ]
        "jp" -> [ "Emblem_of_" ++ slug, "Symbol_of_" ++ slug ]
        _ -> if List.member iso2 [ "ar", "cl", "co", "cr", "cu", "do", "ec", "gt", "hn", "mx", "ni", "pa", "pe", "py", "sv", "uy", "ve" ] then [ "Escudo_de_" ++ slug ] else []

prefixApiUrls : String -> String -> List String -> Learn.Weights -> PlaceNorm -> List String
prefixApiUrls iso2 iso3 cfgPrefixes weights place =
    let
        slugUnder = String.replace " " "_" place.name
        learnedPrefs =
            Dict.get iso2 weights.byIso
                |> Maybe.map (.prefixes >> Dict.toList >> List.filter (\( _, w ) -> w > 0) >> List.sortBy (\( _, w ) -> -w) >> List.take 2 >> List.map (\( p, _ ) -> p ++ slugUnder))
                |> Maybe.withDefault []
        configured =
            List.map (\tpl -> tpl |> String.replace "{place}" slugUnder |> String.replace "{place_lower}" (String.toLower slugUnder)) cfgPrefixes
        defaults =
            (if String.isEmpty iso3 then [] else [ String.toUpper iso3 ++ "_" ++ slugUnder ])
                ++ [ "Coat_of_Arms_of_" ++ slugUnder, "Emblem_of_" ++ slugUnder, "Seal_of_" ++ slugUnder, "Logo_of_" ++ slugUnder, "Symbol_of_" ++ slugUnder, slugUnder ++ "_" ]
        uniquePrefs =
            (configured ++ countryPrefixes iso2 slugUnder ++ learnedPrefs ++ defaults)
                |> List.foldl (\x acc -> if List.member x acc then acc else acc ++ [ x ]) []
                |> List.take 4
        prefixUrls =
            List.map (\p -> "https://" ++ String.join "." [ "commons", "wikimedia", "org" ] ++ "/w/api.php?action=query" ++ "&list=allimages&aiprefix=" ++ encTitle p ++ "&ailimit=6&format=json") uniquePrefs
        searchQ =
            "\"" ++ place.name ++ "\" (COA OR coat OR arms OR emblem OR seal OR logo OR symbol OR wappen OR blason OR herb OR escudo OR stemma OR crest OR gerb OR vapp OR grb OR cimer)"
        searchUrl =
            "https://" ++ String.join "." [ "commons", "wikimedia", "org" ] ++ "/w/api.php?action=query" ++ "&list=search&srnamespace=6&srlimit=10&format=json&srsearch=" ++ encTitle searchQ
    in
    prefixUrls ++ [ searchUrl ]

decodeAllImages : String -> List String
decodeAllImages jsonBody =
    let
        allImgs = D.decodeString (D.at [ "query", "allimages" ] (D.list (D.field "name" D.string))) jsonBody |> Result.withDefault []
        searchImgs =
            D.decodeString (D.at [ "query", "search" ] (D.list (D.field "title" D.string))) jsonBody
                |> Result.withDefault []
                |> List.map (\t -> if String.startsWith "File:" t then String.dropLeft 5 t else t)
    in
    (allImgs ++ searchImgs)
        |> List.filter (matchesKind Coat)
        |> List.filter (not << isIgnored)

decodeImageInfo : Int -> String -> Maybe Candidate
decodeImageInfo minScore jsonBody =
    let
        infoDec = D.map3 (\u w h -> { url = u, w = w, h = h }) (D.field "url" D.string) (D.oneOf [ D.field "width" D.int, D.succeed 0 ]) (D.oneOf [ D.field "height" D.int, D.succeed 0 ])
        pagesDec = D.at [ "query", "pages" ] (D.keyValuePairs (D.oneOf [ D.field "imageinfo" (D.index 0 infoDec), D.fail "no info" ]))
    in
    case D.decodeString pagesDec jsonBody of
        Ok (( _, info ) :: _) ->
            let score = if String.endsWith ".svg" (String.toLower info.url) then 100000000 else info.w * info.h
            in if score > minScore then Just { source = "wikimedia_imageinfo", url = info.url } else Nothing
        _ -> Nothing

apiUrls : String -> String -> PlaceNorm -> List String
apiUrls iso2 lang place =
    let
        base = "https://" ++ lang ++ ".wikipedia.org/w/api.php?action=parse&prop=images%7Ctext&redirects=1&format=json&page="
        extra =
            if iso2 == "in" && lang == "en" then
                [ base ++ encTitle ("Emblem of " ++ place.name)
                , base ++ encTitle (place.name ++ " Municipal Corporation")
                ]
            else
                []
    in
    (base ++ encTitle place.name) :: extra

extractCandidates : MediaKind -> String -> List String
extractCandidates kind jsonBody =
    let
        dec = D.at [ "parse" ] (D.map2 Tuple.pair (D.oneOf [ D.at [ "text", "*" ] D.string, D.succeed "" ]) (D.oneOf [ D.field "images" (D.list D.string), D.succeed [] ]))
    in
    case D.decodeString dec jsonBody of
        Err _ -> []
        Ok ( html, images ) ->
            let thumbs = html |> String.split "/thumb/" |> List.drop 1 |> List.filterMap (\c -> case String.split "/" c of
                    _ :: _ :: file :: _ -> Just file
                    _ -> Nothing)
            in
            (thumbs ++ images)
                |> List.filter (matchesKind kind)
                |> List.filter (not << isIgnored)
                |> List.foldl (\x acc -> if List.member x acc then acc else acc ++ [ x ]) []

rankFiles : String -> String -> Learn.Weights -> PlaceNorm -> List String -> List String
rankFiles iso2 iso3 weights place files =
    let
        cleanPlace = String.toLower (String.replace " " "_" place.name)
        scoreOne fn =
            let
                l = String.toLower fn
                extB = if String.endsWith ".svg" l then 40 else if String.endsWith ".png" l then 20 else 0
                isoB = if not (String.isEmpty iso3) && String.startsWith (String.toLower iso3 ++ "_") l && String.contains "_coa." l then 80 else 0
                herB = if hasHeraldicToken l then 55 else 0
                logoP = if String.contains "logo" l then (if iso2 == "in" then 15 else -20) else 0
                placeB = if String.length cleanPlace >= 3 && String.contains cleanPlace l then 45 else 0
                neighP = if List.any (\prep -> String.contains (prep ++ cleanPlace) l) [ "bei_", "am_", "an_der_", "im_", "ob_", "pod_", "nad_", "(landkreis_" ] then -120 else 0
            in
            extB + isoB + herB + logoP + placeB + neighP + Learn.scoreCandidate weights iso2 fn
    in
    files
        |> List.filter (not << isIgnored)
        |> List.foldl (\x acc -> if List.member x acc then acc else acc ++ [ x ]) []
        |> List.sortBy (\fn -> -(scoreOne fn))
        |> List.take 9

hasHeraldicToken : String -> Bool
hasHeraldicToken fn =
    let
        toks = fn |> String.toLower |> String.map (\c -> if Char.isAlphaNum c then c else ' ') |> String.words
        shortKeys = [ "coa", "erb", "grb", "komm" ]
        longKeys = [ "coat", "emblem", "seal", "symbol", "chapter", "znak", "crest", "wappen", "herb", "blason", "escudo", "stemma", "arma", "gerb", "vapen", "vaakun", "vapp", "erbonis", "herbas", "brasao", "brasão", "cimer", "címer", "章" ]
    in
    List.any (\k -> List.member k toks) shortKeys || List.any (\k -> String.contains k (String.toLower fn)) longKeys

matchesKind : MediaKind -> String -> Bool
matchesKind kind fn =
    let
        l = String.toLower fn
        isFlag = List.any (\fk -> String.contains fk l) [ "flag", "vlajka", "flagge", "flaga", "drapeau", "bandera", "banner", "header", "skyline", "panorama", "map" ]
    in
    if kind == Coat then not isFlag && (hasHeraldicToken l || List.any (\k -> String.contains k l) [ "seal", "emblem", "logo" ])
    else List.any (\fk -> String.contains fk l) [ "flag", "vlajka", "flagge", "flaga", "drapeau" ]

isIgnored : String -> Bool
isIgnored fn =
    let l = String.toLower fn
    in List.any (\bad -> String.contains bad l)
        [ "commons-logo", "wikimedia", "wikidata", "wikivoyage", "wikisource", "question_book", "red_pog", "oojs_ui"
        , "nuvola_", "ambox", "edit-ltr", "cc_by", "arrow", "disambig", "blank", "locator", "location", "karte"
        , "mapa", "harita", "districts", "monument", "church", "ratusz", "rathaus", "station", "panorama"
        , "coat_of_arms_of_none", "emblem_of_india", "lion_capital_of_ashoka", "government_of_india", "symbol_", "portal-puzzle", "portal_puzzle", "folder_hexagonal", "padlock", "wikiversity", "wikiquote", "wikibooks", "wiktionary", "wikinews", "speaker_icon", "loudspeaker", "ambox", "stub_icon", "zastupitelstvo", "linka_", "city_parts", "zamok", "zámok", "hrad"
        ]
