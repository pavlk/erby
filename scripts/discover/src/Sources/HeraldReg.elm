module Sources.HeraldReg exposing (detailUrl, extractDetailUrls, extractSearchIds, searchUrl)

import Types exposing (MediaKind(..))

baseUrl : String
baseUrl =
    String.join "" [ "https://minv.sk", "/heraldreg/" ]

searchUrl : String -> String
searchUrl name =
    baseUrl ++ "VyberZoznam?nazov=" ++ String.replace " " "%20" (String.trim name)

detailUrl : Int -> String
detailUrl id =
    baseUrl ++ "detail?id_nositel=" ++ String.fromInt id

extractSearchIds : String -> List Int
extractSearchIds html =
    html
        |> String.split "id_nositel="
        |> List.drop 1
        |> List.filterMap
            (\chunk ->
                chunk
                    |> String.toList
                    |> takeWhile Char.isDigit
                    |> String.fromList
                    |> String.toInt
            )
        |> List.foldl (\x acc -> if List.member x acc then acc else acc ++ [ x ]) []
        |> List.take 3

extractDetailUrls : MediaKind -> String -> List String
extractDetailUrls kind html =
    let
        marker =
            case kind of
                Coat -> "erb"
                Flag -> "vlajk"
    in
    html
        |> String.split "src=\""
        |> List.drop 1
        |> List.filterMap (\part -> List.head (String.split "\"" part))
        |> List.filter (\u -> String.contains marker (String.toLower u))
        |> List.map (\u -> if String.startsWith "http" u then u else baseUrl ++ String.dropLeft (if String.startsWith "/" u then 1 else 0) u)

takeWhile : (a -> Bool) -> List a -> List a
takeWhile pred list =
    case list of
        x :: xs -> if pred x then x :: takeWhile pred xs else []
        [] -> []
