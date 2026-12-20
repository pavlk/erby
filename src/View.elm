module View exposing (view)

import Dict exposing (Dict)
import Html exposing (..)
import Html.Attributes as Attr exposing (class, href, placeholder, src, target, title, type_, value)
import Html.Events exposing (onClick, onDoubleClick, onInput)
import Svg
import Svg.Attributes as SA
import Svg.Events as SE
import Svg.Lazy
import Types exposing (..)

type alias ViewState msg =
    { selected : Place
    , hovered : Maybe Place
    , searchQuery : String
    , erbCache : Dict String ImageStatus
    , flagCache : Dict String ImageStatus
    , wikiCache : Dict String (Maybe WikiInfo)
    , filtered : List Place
    , nativeCoatSize : Bool
    , onSelect : Place -> msg
    , onStep : Int -> msg
    , onHover : Maybe Place -> msg
    , onSearch : String -> msg
    , onToggleNativeCoat : msg
    }

view : ViewState msg -> Html msg
view state =
    let
        ( towns, villages ) =
            List.partition (\p -> p.isTown || p.tier == Just "city" || p.tier == Just "town") state.filtered
    in
    main_ [ class "layout" ]
        [ section [ class "left-col" ]
            [ viewMap state towns villages
            , viewTitleNav state
            , viewErbFlagPanel state
            , viewSearch state
            ]
        , section [ class "erb-stage" ]
            [ div [ class "erb-frame" ] [ viewCoat state ]
            ]
        ]

renderPinGroup : (Place -> msg) -> (Maybe Place -> msg) -> Place -> Bool -> List Place -> Svg.Svg msg
renderPinGroup onSelect onHover selected isTownLayer places =
    Svg.g []
        (List.map
            (\p ->
                let
                    ( cx, cy ) =
                        projectCoords p.lat p.lon

                    isSelected =
                        isSamePlace selected p

                    ( visR, dotClass ) =
                        if isSelected then
                            ( "6.5", "town-dot active" )

                        else if p.tier == Just "city" || p.isTown then
                            ( "4.2", "town-dot" )

                        else if p.tier == Just "town" then
                            ( "3.0", "secondary-town-dot" )

                        else
                            ( "1.0", "village-dot" )
                in
                Svg.g []
                    [ Svg.circle
                        [ SA.cx (String.fromFloat cx)
                        , SA.cy (String.fromFloat cy)
                        , SA.r "5.5"
                        , SA.fill "transparent"
                        , SA.pointerEvents "all"
                        , SA.class "pin-hit-target"
                        , SE.onClick (onSelect p)
                        , SE.onMouseOver (onHover (Just p))
                        , SE.onMouseOut (onHover Nothing)
                        ]
                        []
                    , Svg.circle
                        [ SA.cx (String.fromFloat cx)
                        , SA.cy (String.fromFloat cy)
                        , SA.r visR
                        , SA.pointerEvents "none"
                        , SA.class dotClass
                        ]
                        []
                    ]
            )
            places
        )


viewMap : ViewState msg -> List Place -> List Place -> Html msg
viewMap state towns villages =
    let
        svgLabel : String -> ( Float, Float ) -> Float -> String -> Svg.Svg msg
        svgLabel cls ( x, y ) dy txt =
            let
                isRightEdge =
                    x > 820

                offsetX =
                    if isRightEdge then
                        -12

                    else
                        12

                anchor =
                    if isRightEdge then
                        "end"

                    else
                        "start"
            in
            Svg.text_
                [ SA.x (String.fromFloat (x + offsetX))
                , SA.y (String.fromFloat (y + dy))
                , SA.textAnchor anchor
                , SA.class cls
                ]
                [ Svg.text txt ]

        perms : List (Svg.Svg msg)
        perms =
            [ ( "Bratislava", 48.1486, 17.1077 )
            , ( "Trnava", 48.3774, 17.5883 )
            , ( "Trenčín", 48.8945, 18.0444 )
            , ( "Štúrovo", 47.7949, 18.7175 )
            , ( "Levice", 48.2156, 18.6071 )
            , ( "Žilina", 49.2231, 18.7394 )
            , ( "Zvolen", 48.5744, 19.1532 )
            , ( "Banská Bystrica", 48.7395, 19.1535 )
            , ( "Ružomberok", 49.0748, 19.3075 )
            , ( "Lučenec", 48.3325, 19.6671 )
            , ( "Poprad", 49.0614, 20.2979 )
            , ( "Prešov", 48.9984, 21.2339 )
            , ( "Bardejov", 49.2918, 21.2727 )
            , ( "Košice", 48.7164, 21.2611 )
            ]
                |> List.filter (\( n, _, _ ) -> normalizeSlovak n /= normalizeSlovak state.selected.name)
                |> List.map (\( n, lat, lon ) -> svgLabel "permanent-town-label" (projectCoords lat lon) 6 n)

        hoverEl : List (Svg.Svg msg)
        hoverEl =
            case state.hovered of
                Just h ->
                    if isSamePlace state.selected h then
                        []

                    else
                        [ svgLabel "hover-town-label" (projectCoords h.lat h.lon) -10 h.name ]

                Nothing ->
                    []

        selectedLabel : Svg.Svg msg
        selectedLabel =
            svgLabel "town-label" (projectCoords state.selected.lat state.selected.lon) 8 state.selected.name
    in
    div [ class "panel map-panel" ]
        [ div [ class "map-wrapper" ]
            [ img [ class "base-map", src "slovakia.svg", Attr.alt "Mapa Slovenska" ] []
            , Svg.svg
                [ SA.class "pin-overlay"
                , SA.viewBox "0 0 1032.3127 532.83154"
                , SA.preserveAspectRatio "xMidYMid meet"
                ]
                [ Svg.Lazy.lazy5 renderPinGroup state.onSelect state.onHover state.selected False villages
                , Svg.Lazy.lazy5 renderPinGroup state.onSelect state.onHover state.selected True towns
                , Svg.g [] (perms ++ hoverEl ++ [ selectedLabel ])
                ]
            ]
        ]

viewTitleNav : ViewState msg -> Html msg
viewTitleNav state =
    let
        wikiUrl =
            Dict.get state.selected.name state.wikiCache
                |> Maybe.andThen identity
                |> Maybe.map .pageUrl
                |> (\fetched ->
                        if fetched /= Nothing then
                            fetched

                        else
                            state.selected.wikiUrl
                   )
    in
    div [ class "title-nav-row" ]
        [ button
            [ type_ "button"
            , class "nav-arrow-btn nav-arrow-prev"
            , title "Predchádzajúce mesto / obec (←)"
            , onClick (state.onStep -1)
            ]
            [ text "←" ]
        , div [ class "panel selected-title-panel" ]
            [ h2 [ class "town-title" ]
                [ case wikiUrl of
                    Just url ->
                        a
                            [ class "town-wiki-link"
                            , href url
                            , target "_blank"
                            , Attr.rel "noopener noreferrer"
                            , title ("Otvoriť " ++ state.selected.name ++ " na Wikipédii")
                            ]
                            [ text state.selected.name ]

                    Nothing ->
                        text state.selected.name
                ]
            , p [ class "town-region" ] [ text (placeKind state.selected ++ " • " ++ state.selected.region) ]
            ]
        , button
            [ type_ "button"
            , class "nav-arrow-btn nav-arrow-next"
            , title "Nasledujúce mesto / obec (→)"
            , onClick (state.onStep 1)
            ]
            [ text "→" ]
        ]

viewErbFlagPanel : ViewState msg -> Html msg
viewErbFlagPanel state =
    let
        introText =
            Dict.get state.selected.name state.wikiCache
                |> Maybe.andThen identity
                |> Maybe.map (\info -> stripLeadingTownName info.intro state.selected.name)
                |> Maybe.withDefault ""
    in
    div [ class "panel erb-flag-panel" ]
        [ div [ class "erb-details-col" ] [ p [ class "town-wiki-intro" ] [ text introText ] ]
        , div [ class "flag-display-col" ] [ div [ class "flag-frame" ] [ viewFlag state ] ]
        ]

viewFlag : ViewState msg -> Html msg
viewFlag state =
    case Dict.get state.selected.name state.flagCache of
        Just (Loaded url) ->
            img [ src url, Attr.alt ("Vlajka — " ++ state.selected.name), Attr.attribute "referrerpolicy" "no-referrer" ] []

        Just (Failed _) ->
            text ""

        _ ->
            div [ class "flag-loading", title "Hľadám vlajku..." ]
                [ Svg.svg [ SA.class "hourglass-icon", SA.viewBox "0 0 24 24", SA.width "28", SA.height "28", SA.fill "none", SA.stroke "currentColor", SA.strokeWidth "1.8" ]
                    [ Svg.path [ SA.d "M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" ] [] ]
                ]

viewSearch : ViewState msg -> Html msg
viewSearch state =
    div [ class "panel list-panel", Attr.classList [ ( "has-query", state.searchQuery /= "" ) ] ]
        [ input [ type_ "text", class "search-box", placeholder "Hľadať ...", value state.searchQuery, onInput state.onSearch ] []
        , ul [ class "town-list" ]
            (List.take 80 state.filtered
                |> List.map
                    (\i ->
                        li [ Attr.classList [ ( "active", isSamePlace state.selected i ) ], onClick (state.onSelect i) ]
                            [ span [] [ text i.name ]
                            , small [] [ text (placeKind i ++ " • " ++ i.region) ]
                            ]
                    )
            )
        ]

viewCoat : ViewState msg -> Html msg
viewCoat state =
    case Dict.get state.selected.name state.erbCache of
        Just (Loaded url) ->
            let
                imgAttrs =
                    if state.nativeCoatSize then
                        [ src url
                        , Attr.alt ("Erb: " ++ state.selected.name)
                        , Attr.attribute "referrerpolicy" "no-referrer"
                        , onDoubleClick state.onToggleNativeCoat
                        , Attr.title "Dvojklik: prispôsobiť veľkosť"
                        , Attr.style "width" "auto"
                        , Attr.style "height" "auto"
                        , Attr.style "max-width" "none"
                        , Attr.style "max-height" "none"
                        , Attr.style "image-rendering" "pixelated"
                        , Attr.style "cursor" "zoom-out"
                        ]

                    else
                        [ src url
                        , class "erb-img-scaled"
                        , Attr.alt ("Erb: " ++ state.selected.name)
                        , Attr.attribute "referrerpolicy" "no-referrer"
                        , onDoubleClick state.onToggleNativeCoat
                        , Attr.title "Dvojklik: pôvodné 1:1 rozlíšenie"
                        , Attr.style "cursor" "zoom-in"
                        ]
            in
            img imgAttrs []

        Just (Failed _) ->
            text ""
        _ ->
            span [ class "status-msg" ] [ text "Načítavam erb..." ]
