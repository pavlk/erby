module Sources.Wiki exposing (apiUrls, commonsFileApiUrl, decodeImageInfo, extractCandidates)

import Json.Decode as D
import Types exposing (Candidate, MediaKind(..), PlaceNorm)

commonsFileApiUrl : String -> String
commonsFileApiUrl file =
    String.join ""
        [ "https://wikimedia.org"
        , "/w/api.php?action=query&titles=File:"
        , String.replace " " "_" (String.trim file)
        , "&prop=imageinfo&iiprop=url%7Csize&format=json"
        ]

decodeImageInfo : Int -> String -> Maybe Candidate
decodeImageInfo minScore jsonBody =
    let
        infoDecoder =
            D.map3 (\u w h -> { url = u, w = w, h = h })
                (D.field "url" D.string)
                (D.oneOf [ D.field "width" D.int, D.succeed 0 ])
                (D.oneOf [ D.field "height" D.int, D.succeed 0 ])

        pagesDecoder =
            D.at [ "query", "pages" ] (D.keyValuePairs (D.oneOf [ D.field "imageinfo" (D.index 0 infoDecoder), D.fail "no info" ]))
    in
    case D.decodeString pagesDecoder jsonBody of
        Ok (( _, info ) :: _) ->
            let
                score = if String.endsWith ".svg" (String.toLower info.url) then 100000000 else info.w * info.h
            in
            if score > minScore then Just { source = "wikimedia_imageinfo", url = info.url } else Nothing

        _ ->
            Nothing

apiUrls : PlaceNorm -> List String
apiUrls place =
    let
        base = "https://wikipedia.org" ++ "/w/api.php?action=parse&prop=images%7Ctext&redirects=1&format=json&page="
        titles =
            if String.startsWith "Okres " place.region then
                [ place.name ++ " (" ++ String.toLower place.region ++ ")", place.name ]
            else
                [ place.name ]
    in
    List.map (\t -> base ++ String.replace " " "_" t) titles

extractCandidates : MediaKind -> String -> List String
extractCandidates kind jsonBody =
    let
        decoder =
            D.at [ "parse" ]
                (D.map2 Tuple.pair
                    (D.oneOf [ D.at [ "text", "*" ] D.string, D.succeed "" ])
                    (D.oneOf [ D.field "images" (D.list D.string), D.succeed [] ])
                )
    in
    case D.decodeString decoder jsonBody of
        Err _ -> []
        Ok ( html, images ) ->
            (extractThumbFiles html ++ List.filter (matchesKind kind) images)
                |> List.filter (not << isIgnored)
                |> List.foldl (\x acc -> if List.member x acc then acc else acc ++ [ x ]) []
                |> List.take 5

extractThumbFiles : String -> List String
extractThumbFiles html =
    html
        |> String.split "/thumb/"
        |> List.drop 1
        |> List.filterMap (\chunk -> case String.split "/" chunk of
            _ :: _ :: file :: _ -> Just (unquoteSk file)
            _ -> Nothing)

matchesKind : MediaKind -> String -> Bool
matchesKind kind fn =
    let l = String.toLower fn
        keys = if kind == Coat then [ "coat", "erb", "znak", "crest", "coa" ] else [ "flag", "vlajka" ]
    in List.any (\k -> String.contains k l) keys

isIgnored : String -> Bool
isIgnored fn =
    let l = String.toLower fn
    in List.any (\k -> String.contains k l) [ "flag_of_slovakia", "relief_map", "red_pog", "commons-logo", "disambig", "gnome-globe", "missing", "no_coat", "no_coa", "blank", "placeholder", "elements_of_heraldry" ]

unquoteSk : String -> String
unquoteSk =
    String.replace "%C3%A1" "á" >> String.replace "%C4%8D" "č" >> String.replace "%C3%A9" "é"
        >> String.replace "%C3%AD" "í" >> String.replace "%C5%88" "ň" >> String.replace "%C3%B3" "ó"
        >> String.replace "%C5%A1" "š" >> String.replace "%C5%A5" "ť" >> String.replace "%C3%BA" "ú"
        >> String.replace "%C3%BD" "ý" >> String.replace "%C5%BE" "ž" >> String.replace "%C5%98" "Ř"
