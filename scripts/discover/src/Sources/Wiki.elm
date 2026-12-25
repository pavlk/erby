module Sources.Wiki exposing (apiUrls, commonsFileApiUrl, localFileApiUrl, decodeImageInfo, extractCandidates)

import Json.Decode as D
import Types exposing (Candidate, MediaKind(..), PlaceNorm)

encTitle : String -> String
encTitle s =
    s |> String.trim |> String.replace " " "_" |> String.replace "&" "%26" |> String.replace "?" "%3F" |> String.replace "+" "%2B"

localFileApiUrl : String -> String -> String
localFileApiUrl lang file = "https://" ++ lang ++ ".wikipedia.org/w/api.php?action=query&titles=File:" ++ encTitle file ++ "&prop=imageinfo&iiprop=url%7Csize&format=json"

commonsFileApiUrl : String -> String
commonsFileApiUrl file =
    String.join ""
        [ "https://" ++ "commons.wikimedia.org"
        , "/w/api.php?action=query&titles=File:"
        , encTitle file
        , "&prop=imageinfo&iiprop=url%7Csize&format=json"
        ]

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

apiUrls : String -> PlaceNorm -> List String
apiUrls lang place =
    let
        base = "https://" ++ lang ++ ".wikipedia.org/w/api.php?action=parse&prop=images%7Ctext&redirects=1&format=json&page="
        atStates = [ "Niederösterreich", "Oberösterreich", "Steiermark", "Tirol", "Kärnten", "Salzburg", "Vorarlberg", "Burgenland" ]
        titles =
            if lang == "de" then
                place.name :: List.map (\st -> place.name ++ " (" ++ st ++ ")") atStates
            else
                [ place.name ]
    in
    List.map (\t -> base ++ encTitle t) titles

extractCandidates : MediaKind -> String -> List String
extractCandidates kind jsonBody =
    let
        dec = D.at [ "parse" ] (D.map2 Tuple.pair (D.oneOf [ D.at [ "text", "*" ] D.string, D.succeed "" ]) (D.oneOf [ D.field "images" (D.list D.string), D.succeed [] ]))
    in
    case D.decodeString dec jsonBody of
        Err _ -> []
        Ok ( html, images ) ->
            (extractThumbFiles kind html ++ List.filter (matchesKind kind) images)
                |> List.filter (not << isIgnored)
                |> List.foldl (\x acc -> if List.member x acc then acc else acc ++ [ x ]) []
                |> List.take 5

extractThumbFiles : MediaKind -> String -> List String
extractThumbFiles kind html =
    html
        |> String.split "/thumb/"
        |> List.drop 1
        |> List.filterMap (\chunk -> case String.split "/" chunk of
            _ :: _ :: file :: _ -> Just file
            _ -> Nothing)

        |> List.filter (matchesKind kind)

matchesKind : MediaKind -> String -> Bool
matchesKind kind fn =
    let l = String.toLower fn
        isFlag = List.any (\fk -> String.contains fk l) [ "flag", "vlajka", "flagge", "flaga", "drapeau", "bandera", "banner", "header", "skyline", "panorama", "map" ]
        keys = if kind == Coat then [ "coat", "erb", "znak", "crest", "coa", "wappen", "herb", "blason", "escudo", "stemma", "seal", "emblem", "logo", "arma" ] else [ "flag", "vlajka", "flagge", "flaga", "drapeau" ]
    in (kind /= Coat || not isFlag) && List.any (\k -> String.contains k l) keys

isIgnored : String -> Bool
isIgnored fn =
    let l = String.toLower fn
    in List.any (\k -> String.contains k l) [ "relief_map", "red_pog", "commons-logo", "disambig", "gnome-globe", "missing", "no_coat", "no_coa", "blank", "placeholder", "elements_of_heraldry", "flag_of_slovakia", "flag_of_germany", "flag_of_switzerland", "flag_of_austria", "flag_of_poland", "flag_of_the_czech" ]
