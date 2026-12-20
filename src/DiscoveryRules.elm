module DiscoveryRules exposing (CandidatePlan, Target, coatPlan, extractCoatFromWikiHtml, extractFlagFromWikiHtml, flagPlan, isCoatFilename, isFlagFilename)

import Types
import Url


type alias Target =
    { name : String, region : String, file : String, flagFile : String, site : Maybe String }


type alias CandidatePlan =
    { commonsFiles : List String, wikiTitles : List String, directUrls : List String }


coatPlan : Target -> CandidatePlan
coatPlan t =
    let
        cap =
            capitalize (Types.normalizeSlovak t.name)

        commons =
            cleanFile t.file
                ++ [ "Coat of Arms of " ++ t.name ++ ".svg", "Coat of arms of " ++ t.name ++ ".svg"
                   , "Coat of Arms of " ++ t.name ++ ".png", "Coat of arms of " ++ t.name ++ ".png"
                   , "Coat of arms of " ++ t.name ++ ", Slovakia.svg"
                   , "Coa Slovakia Town " ++ cap ++ ".svg", "Coa Slovakia Village " ++ cap ++ ".svg"
                   , "SVK " ++ t.name ++ " COA.svg", "SVK " ++ t.name ++ " COA.png"
                   , "Erb " ++ t.name ++ ".svg", "Erb " ++ t.name ++ ".png", t.name ++ " erb.svg", t.name ++ " erb.png"
                   ]
    in
    { commonsFiles = dedupe commons, wikiTitles = wikiTitleCandidates t, directUrls = homepageUrls "coa" t.site }


flagPlan : Target -> CandidatePlan
flagPlan t =
    let
        slug =
            Types.normalizeSlovak t.name |> String.replace " " "-"

        commons =
            cleanFile t.flagFile
                ++ [ "Flag of " ++ t.name ++ ".svg", "Flag of " ++ t.name ++ ".png", t.name ++ "-" ++ slug ++ "-flag.svg", "Vlajka " ++ t.name ++ ".svg", "Vlajka " ++ t.name ++ ".png" ]
    in
    { commonsFiles = dedupe commons, wikiTitles = wikiTitleCandidates t, directUrls = homepageUrls "flag" t.site }


wikiTitleCandidates : Target -> List String
wikiTitleCandidates t =
    let
        v =
            if String.startsWith "Okres " t.region then
                [ t.name ++ " (" ++ String.toLower t.region ++ ")" ]

            else
                []
    in
    dedupe (v ++ [ t.name ])


homepageUrls : String -> Maybe String -> List String
homepageUrls kind maybeSite =
    case maybeSite |> Maybe.map extractOrigin |> Maybe.andThen (\o -> if o == "" then Nothing else Just o) of
        Nothing ->
            []

        Just origin ->
            let
                host =
                    origin |> String.replace "https://" "" |> String.replace "http://" ""

                bare =
                    if String.startsWith "www." host then String.dropLeft 4 host else host

                slug =
                    String.split "." bare |> List.head |> Maybe.withDefault bare

                lego =
                    List.map (\h -> origin ++ "/skins/" ++ h ++ "_lego2/images/") [ host, bare, slug ]
            in
            if kind == "coa" then
                List.concatMap (\p -> [ p ++ "crest.svg", p ++ "crest.png" ]) lego
                    ++ [ origin ++ "/skins/" ++ slug ++ "_lego/images/crest.png", origin ++ "/images/erb.svg", origin ++ "/images/erb.png", origin ++ "/images/crest.svg", origin ++ "/images/crest.png" ]

            else
                [ origin ++ "/skins/" ++ host ++ "_lego2/images/flag.svg", origin ++ "/skins/" ++ host ++ "_lego2/images/flag.png", origin ++ "/images/vlajka.svg", origin ++ "/images/vlajka.png" ]



-- HTML LOCATION-BASED DISCOVERY


extractCoatFromWikiHtml : String -> Maybe String
extractCoatFromWikiHtml =
    extractFileBeforeLabel [ "Znak", "Erb" ]


extractFlagFromWikiHtml : String -> Maybe String
extractFlagFromWikiHtml =
    extractFileBeforeLabel [ "Vlajka" ]


extractFileBeforeLabel : List String -> String -> Maybe String
extractFileBeforeLabel labels html =
    html
        |> String.split "<td"
        |> List.filterMap
            (\raw ->
                let
                    cell =
                        String.split "</td>" raw |> List.head |> Maybe.withDefault ""

                    norm =
                        cell |> String.replace "\n" " " |> String.replace "\t" " "
                in
                if List.any (\l -> List.any (\p -> String.contains p norm) [ ">" ++ l ++ "<", "> " ++ l ++ " <", ">" ++ l ++ " <", "> " ++ l ++ "<" ]) labels then
                    extractLastWikiFile cell

                else
                    Nothing
            )
        |> List.head


extractLastWikiFile : String -> Maybe String
extractLastWikiFile cell =
    let
        clean s =
            let
                t =
                    (Url.percentDecode s |> Maybe.withDefault s) |> String.replace "_" " " |> String.trim
            in
            if t == "" || isIgnoredWikiAsset (String.toLower t) then Nothing else Just t

        fromMarker m =
            case List.reverse (String.split m cell) of
                after :: _ :: _ ->
                    after |> String.split "\"" |> List.head |> Maybe.andThen (String.split "&" >> List.head) |> Maybe.andThen clean

                _ ->
                    Nothing

        fromThumb =
            case String.split "/thumb/" cell of
                _ :: after :: _ ->
                    case String.split "/" after of
                        _ :: _ :: name :: _ ->
                            clean name

                        _ ->
                            Nothing

                _ ->
                    Nothing
    in
    ([ "Súbor:", "S%C3%BAbor:", "File:" ] |> List.filterMap fromMarker |> List.head)
        |> (\res -> if res == Nothing then fromThumb else res)



-- FILENAME FALLBACK & HELPERS


isCoatFilename : String -> Bool
isCoatFilename f =
    let l = String.toLower f in
    not (isIgnoredWikiAsset l) && List.any (\k -> String.contains k l) [ "coat_of_arms", "coat of arms", "coa", "erb", "znak", "crest" ]


isFlagFilename : String -> Bool
isFlagFilename f =
    let l = String.toLower f in
    not (isIgnoredWikiAsset l) && (String.contains "flag" l || String.contains "vlajka" l)


isIgnoredWikiAsset : String -> Bool
isIgnoredWikiAsset l =
    List.any (\k -> String.contains k l) [ "flag_of_slovakia", "relief_map", "red_pog", "commons-logo", "disambig", "gnome-globe" ]


cleanFile : String -> List String
cleanFile f =
    case String.trim f of
        "" -> []
        t -> [ if String.startsWith "File:" t then String.dropLeft 5 t else t ]


extractOrigin : String -> String
extractOrigin url =
    case String.split "/" url of
        p :: "" :: h :: _ -> if p == "http:" || p == "https:" then p ++ "//" ++ h else ""
        _ -> ""


capitalize : String -> String
capitalize s =
    String.uncons s |> Maybe.map (\( c, r ) -> String.cons (Char.toUpper c) r) |> Maybe.withDefault s


dedupe : List String -> List String
dedupe =
    List.foldl (\x acc -> if List.member x acc then acc else acc ++ [ x ]) []

