module DiscoveryRules exposing
    ( CandidatePlan, RegistryLookup, Target
    , coatPlan, flagPlan, isCoatFilename, isFlagFilename
    )

type alias Target =
    { name : String, region : String, file : String, flagFile : String, site : Maybe String }

type alias RegistryLookup =
    { id : String, entryUrl : String, resultsUrl : String, query : String }

type alias CandidatePlan =
    { commonsFiles : List String
    , localWikiFiles : List String
    , wikiTitles : List String
    , wikiSite : Maybe String
    , directUrls : List String
    , registryLookups : List RegistryLookup
    }

coatPlan : Target -> CandidatePlan
coatPlan t =
    let
        names = dedupe [ t.name, stripAccents t.name ]
        regions = if String.trim t.region == "" then [] else dedupe [ t.region, stripAccents t.region ]
        countries = inferCountries t.region t.site
        scoped =
            List.concatMap
                (\n -> List.concatMap (\r -> (n ++ ", " ++ r) :: List.map (\c -> n ++ ", " ++ r ++ ", " ++ c) countries) regions)
                names
        allNames = dedupe (names ++ scoped)
        prefixes =
            [ "Coat of Arms of ", "Coat of arms of ", "Coat of arms of the City of "
            , "Seal of ", "Seal of the City of ", "Seal of the Town of "
            , "Emblem of ", "Logo of ", "Escudo de ", "Escudo de Armas de ", "Escudo de armas de "
            , "Blason de ", "Armoiries de ", "Stemma di ", "Brasão de ", "Wappen ", "Herb ", "Znak ", "Erb ", "Grb "
            ]
        suffixes =
            [ " seal", " Seal", " city seal", " logo", " Logo", " city logo", " City Logo"
            , " coat of arms", " Coat of Arms", " Belediyesinin logosu", " Belediyesi logosu", " Belediyesi logo"
            ]
        generated =
            List.concatMap
                (\n ->
                    List.concatMap
                        (\ext ->
                            List.map (\p -> p ++ n ++ ext) prefixes
                                ++ List.map (\s -> n ++ s ++ ext) suffixes
                                ++ [ "City of " ++ n ++ " seal" ++ ext, "City of " ++ n ++ " logo" ++ ext, "AUT_" ++ String.replace " " "_" n ++ "_COA" ++ ext, "Wappen_at_" ++ String.toLower (String.replace " " "_" n) ++ ext ]
                        )
                        [ ".svg", ".png", ".jpg" ]
                )
                allNames
        bare = List.concatMap (\n -> [ n ++ ".svg", n ++ ".png" ]) names
        files = dedupe (cleanFile t.file ++ generated ++ bare)
    in
    { commonsFiles = files
    , localWikiFiles = files
    , wikiTitles = dedupe (t.name :: scoped)
    , wikiSite = t.site
    , directUrls = []
    , registryLookups = skLookups t
    }

flagPlan : Target -> CandidatePlan
flagPlan t =
    let
        names = dedupe [ t.name, stripAccents t.name ]
        regions = if String.trim t.region == "" then [] else dedupe [ t.region, stripAccents t.region ]
        scoped = List.concatMap (\n -> List.map (\r -> n ++ ", " ++ r) regions) names
        allNames = dedupe (names ++ scoped)
        generated =
            List.concatMap
                (\n ->
                    [ "Flag of " ++ n ++ ".svg", "Flag of " ++ n ++ ".png"
                    , "Bandera de " ++ n ++ ".svg", "Bandera de " ++ n ++ ".png"
                    , "Drapeau de " ++ n ++ ".svg", "Vlajka " ++ n ++ ".svg"
                    ]
                )
                allNames
        files = dedupe (cleanFile t.flagFile ++ generated)
    in
    { commonsFiles = files
    , localWikiFiles = files
    , wikiTitles = dedupe (t.name :: scoped)
    , wikiSite = t.site
    , directUrls = []
    , registryLookups = skLookups t
    }

skLookups : Target -> List RegistryLookup
skLookups t =
    let
        r = String.toLower (stripAccents t.region)
        s = String.toLower (Maybe.withDefault "" t.site)
    in
    if String.contains "slovak" r || String.contains "slovensk" r || r == "sk" || String.endsWith "kraj" r || String.startsWith "sk." s then
        [ { id = "sk-heraldreg", entryUrl = "https://minv.sk", resultsUrl = "https://minv.sk", query = t.name } ]
    else
        []

isCoatFilename : String -> Bool
isCoatFilename f =
    let l = String.toLower f in
    not (isIgnored l) && List.any (\k -> String.contains k l)
        [ "coat_of_arms", "coat of arms", "coa", "seal", "emblem", "escudo", "blason", "armoiries"
        , "stemma", "brasao", "brasão", "erb", "znak", "wappen", "herb", "grb", "cimer", "arma", "logo", "amblem"
        ]

isFlagFilename : String -> Bool
isFlagFilename f =
    let l = String.toLower f in
    not (isIgnored l) && List.any (\k -> String.contains k l)
        [ "flag", "vlajka", "flagge", "flaga", "bandera", "drapeau", "bandiera", "bandeira", "bayrak", "zastava" ]

isIgnored : String -> Bool
isIgnored l =
    List.any (\k -> String.contains k l)
        [ "relief_map", "location_map", "red_pog", "commons-logo", "wiki", "disambig"
        , "gnome-globe", "ambox", "oojs_ui", "pictogram", "increase", "decrease", "steady", "question_book"
        ]

inferCountries : String -> Maybe String -> List String
inferCountries region site =
    let
        r = String.toLower (stripAccents region)
        s = String.toLower (Maybe.withDefault "" site)
    in
    if List.member r [ "nuevo leon", "guanajuato", "sinaloa", "jalisco", "mexico", "estado de mexico", "puebla", "veracruz", "yucatan", "chihuahua", "sonora", "baja california" ] || String.startsWith "es." s then
        [ "México", "Mexico" ]
    else if List.member r [ "ontario", "quebec", "british columbia", "alberta", "manitoba", "saskatchewan", "nova scotia", "new brunswick" ] then
        [ "Canada" ]
    else if String.startsWith "tr." s then
        [ "Turkey", "Türkiye" ]
    else
        []

stripAccents : String -> String
stripAccents =
    String.map
        (\c ->
            case c of
                'á' -> 'a'
                'à' -> 'a'
                'ä' -> 'a'
                'â' -> 'a'
                'Á' -> 'A'
                'À' -> 'A'
                'Ä' -> 'A'
                'é' -> 'e'
                'è' -> 'e'
                'ë' -> 'e'
                'ê' -> 'e'
                'É' -> 'E'
                'È' -> 'E'
                'Ë' -> 'E'
                'í' -> 'i'
                'ì' -> 'i'
                'ï' -> 'i'
                'î' -> 'i'
                'Í' -> 'I'
                'Ì' -> 'I'
                'Ï' -> 'I'
                'ı' -> 'i'
                'İ' -> 'I'
                'ó' -> 'o'
                'ò' -> 'o'
                'ö' -> 'o'
                'ô' -> 'o'
                'Ó' -> 'O'
                'Ò' -> 'O'
                'Ö' -> 'O'
                'ú' -> 'u'
                'ù' -> 'u'
                'ü' -> 'u'
                'û' -> 'u'
                'Ú' -> 'U'
                'Ù' -> 'U'
                'Ü' -> 'U'
                'ñ' -> 'n'
                'Ñ' -> 'N'
                'ç' -> 'c'
                'Ç' -> 'C'
                'ğ' -> 'g'
                'Ğ' -> 'G'
                'ş' -> 's'
                'Ş' -> 'S'
                'č' -> 'c'
                'Č' -> 'C'
                'ď' -> 'd'
                'Ď' -> 'D'
                'ĺ' -> 'l'
                'Ĺ' -> 'L'
                'ľ' -> 'l'
                'Ľ' -> 'L'
                'ň' -> 'n'
                'Ň' -> 'N'
                'ŕ' -> 'r'
                'Ŕ' -> 'R'
                'š' -> 's'
                'Š' -> 'S'
                'ť' -> 't'
                'Ť' -> 'T'
                'ý' -> 'y'
                'Ý' -> 'Y'
                'ž' -> 'z'
                'Ž' -> 'Z'
                _ -> c
        )

cleanFile : String -> List String
cleanFile f =
    let
        strip p s = if String.startsWith p s then String.dropLeft (String.length p) s else s
    in
    case String.trim f of
        "" -> []
        t -> [ t |> strip "File:" |> strip "Archivo:" |> strip "Dosya:" |> strip "Fichier:" |> strip "Datei:" |> strip "Plik:" |> strip "Súbor:" |> strip "Файл:" ]

dedupe : List String -> List String
dedupe =
    List.foldl (\x acc -> if List.member x acc then acc else acc ++ [ x ]) []
