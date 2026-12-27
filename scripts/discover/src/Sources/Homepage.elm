module Sources.Homepage exposing (extractCandidates)

import Types exposing (Candidate, MediaKind(..))


extractCandidates : MediaKind -> String -> String -> List Candidate
extractCandidates kind siteUrl html =
    let
        lower = String.toLower html
        origin = extractOrigin siteUrl
    in
    if String.contains "hcaptcha" lower || String.contains "bezpečnostné overenie" lower || String.contains "cf-browser-verification" lower then
        []
    else
        (extractAttr "src=\"" html ++ extractAttr "src='" html ++ extractAttr "href=\"" html)
            |> List.map (resolveUrl origin)
            |> List.filter (isRelevantAsset kind)
            |> List.foldl (\x acc -> if List.member x acc then acc else acc ++ [ x ]) []
            |> List.take 4
            |> List.map (\u -> { source = "municipal_homepage", url = u })


extractAttr : String -> String -> List String
extractAttr marker html =
    let endChar = if String.endsWith "\"" marker then "\"" else "'"
    in html |> String.split marker |> List.drop 1 |> List.filterMap (\part -> List.head (String.split endChar part))


resolveUrl : String -> String -> String
resolveUrl origin raw =
    let clean = raw |> String.trim |> String.split "?" |> List.head |> Maybe.withDefault ""
    in
    if String.startsWith "http://" clean || String.startsWith "https://" clean then clean
    else if String.startsWith "//" clean then "https:" ++ clean
    else if String.startsWith "/" clean then origin ++ clean
    else origin ++ "/" ++ clean


extractOrigin : String -> String
extractOrigin u =
    case String.split "://" u of
        proto :: rest :: _ -> proto ++ "://" ++ (rest |> String.split "/" |> List.head |> Maybe.withDefault "")
        _ -> u


isRelevantAsset : MediaKind -> String -> Bool
isRelevantAsset kind url =
    let
        l = String.toLower url
        isImg = List.any (\ext -> String.endsWith ext l) [ ".svg", ".png", ".jpg", ".jpeg", ".webp" ]
        blocked = List.any (\b -> String.contains b l) [ "flag-sk", "flag-en", "logo-webex", "logo_sk_gc", "cookie", "banner", "plagat", "oznam", "pozvanka", "header", "slider", "uvod" ]
        keywords = case kind of
            Coat -> [ "erb", "znak", "pecat", "crest", "coat", "portals_pictures" ]
            Flag -> [ "vlajka", "flag", "portals_pictures" ]
    in
    isImg && not blocked && List.any (\k -> String.contains k l) keywords
