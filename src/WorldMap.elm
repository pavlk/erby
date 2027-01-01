module WorldMap exposing (CountryPoly, isWorldOrContinent, parsePolys, renderWorldPolys)

import Dict
import Html.Events
import Regex
import Svg exposing (Svg)
import Svg.Attributes as SA
import Types exposing (Bounds, Place, projectCoords)


type alias CountryPoly =
    { iso : String
    , name : String
    , d : String
    }


isWorldOrContinent : String -> Bool
isWorldOrContinent iso2 =
    List.member (String.toLower iso2) [ "world", "europe", "asia", "africa", "north-america", "south-america", "oceania" ]


extractAttr : String -> String -> String
extractAttr attr tag =
    let
        pattern =
            attr ++ "=\"([^\"]*)\""
    in
    case Regex.fromString pattern of
        Just re ->
            Regex.find re tag
                |> List.head
                |> Maybe.andThen (.submatches >> List.head)
                |> Maybe.andThen identity
                |> Maybe.withDefault ""

        Nothing ->
            ""


parsePolys : String -> List CountryPoly
parsePolys svgText =
    String.split "<path " svgText
        |> List.drop 1
        |> List.filterMap
            (\chunk ->
                let
                    tag =
                        String.split ">" chunk |> List.head |> Maybe.withDefault ""

                    iso =
                        String.toLower (String.trim (extractAttr "data-iso" tag))

                    name =
                        String.trim (extractAttr "data-name" tag)

                    d =
                        extractAttr "d" tag
                in
                if iso /= "" && d /= "" then
                    Just { iso = iso, name = name, d = d }

                else
                    Nothing
            )


choroplethFill : Int -> Int -> Maybe String
choroplethFill goodCount maxGood =
    if goodCount <= 0 then
        Nothing

    else
        let
            denom =
                logBase e (toFloat (max 1 maxGood) + 1.0)

            t =
                if denom > 0 then
                    min 1.0 (logBase e (toFloat goodCount + 1.0) / denom)

                else
                    0.0

            r =
                round (219.0 - t * 189.0)

            g =
                round (234.0 - t * 170.0)

            b =
                round (254.0 - t * 79.0)
        in
        Just ("rgb(" ++ String.fromInt r ++ ", " ++ String.fromInt g ++ ", " ++ String.fromInt b ++ ")")


renderWorldPolys :
    { viewBox : String
    , bounds : Bounds
    , polys : List CountryPoly
    , places : List Place
    , selectedIso : Maybe String
    , hoveredIso : Maybe String
    , onHoverIso : Maybe String -> msg
    , onSelectIso : String -> msg
    , onOpenCountry : String -> msg
    }
    -> Svg msg
renderWorldPolys cfg =
    let
        placeByIso =
            cfg.places

                |> List.filterMap (\p -> p.iso2 |> Maybe.map (\iso -> ( String.toLower iso, p )))
                |> Dict.fromList

        maxGood =
            cfg.places
                |> List.map .goodCoats
                |> List.maximum
                |> Maybe.withDefault 1
                |> max 1

        renderOne poly =
            let
                goodCount =
                    Dict.get poly.iso placeByIso |> Maybe.map .goodCoats |> Maybe.withDefault 0

                isHovered =
                    cfg.hoveredIso == Just poly.iso

                isSelected =
                    cfg.selectedIso == Just poly.iso

                fillAttrs =
                    case choroplethFill goodCount maxGood of
                        Just rgbStr ->
                            [ SA.style ("fill: " ++ rgbStr) ]

                        Nothing ->
                            []
            in
            Svg.path
                ([ SA.class ("country-poly" ++ (if isHovered then " hovered" else "") ++ (if isSelected then " selected" else ""))
                 , SA.d poly.d
                 , Html.Events.onMouseEnter (cfg.onHoverIso (Just poly.iso))
                 , Html.Events.onMouseLeave (cfg.onHoverIso Nothing)
                 , Html.Events.onClick (cfg.onSelectIso poly.iso)
                 , Html.Events.onDoubleClick (cfg.onOpenCountry poly.iso)
                 ]
                    ++ fillAttrs
                )
                []

        hoverLabel =
            case cfg.hoveredIso of
                Just hIso ->
                    case Dict.get hIso placeByIso of
                        Just p ->
                            let
                                ( x, y ) =
                                    projectCoords cfg.bounds p.lat p.lon

                                ( ox, anc ) =
                                    if x > cfg.bounds.vbW * 0.8 then
                                        ( -12.0, "end" )

                                    else
                                        ( 12.0, "start" )
                            in
                            [ Svg.text_
                                [ SA.x (String.fromFloat (x + ox))
                                , SA.y (String.fromFloat (y - 10.0))
                                , SA.textAnchor anc
                                , SA.class "hover-town-label"
                                , SA.style "pointer-events: none;"
                                ]
                                [ Svg.text p.name ]
                            ]

                        Nothing ->
                            []

                Nothing ->
                    []
    in
    Svg.svg
        [ SA.class "country-poly-svg"
        , SA.viewBox cfg.viewBox
        , SA.preserveAspectRatio "xMidYMid meet"
        ]
        (List.map renderOne cfg.polys ++ hoverLabel)
