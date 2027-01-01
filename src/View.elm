module View exposing (view)

import Chessboard
import Dict exposing (Dict)
import Html exposing (..)
import Html.Attributes as Attr exposing (class, href, placeholder, src, target, title, type_, value)
import Html.Events exposing (onClick, onDoubleClick, onInput, preventDefaultOn)
import Json.Decode as D
import Media
import MapLayer exposing (renderPinGroup, viewManualButton)
import Svg
import Svg.Attributes as SA
import Svg.Lazy
import Types exposing (..)
import WorldMap exposing (CountryPoly, isWorldOrContinent, renderWorldPolys)

type alias ViewState msg =
    { config : CountryConfig, selected : Place, hovered : Maybe Place, searchQuery : String
    , erbCache : Dict String ImageStatus, flagCache : Dict String ImageStatus, wikiCache : Dict String (Maybe WikiInfo)
    , filtered : List Place, nativeCoatSize : Bool, showChessboard : Bool
    , worldPolys : List CountryPoly, hoveredIso : Maybe String, onHoverIso : Maybe String -> msg, onSelectIso : String -> msg, onOpenCountry : String -> msg
    , onSelect : Place -> msg, onStep : Int -> msg, onHover : Maybe Place -> msg, onSearch : String -> msg, onToggleNativeCoat : msg, onToggleChessboard : msg, onSelectAlternativeFile : String -> msg, onMarkDuplicate : msg, duplicateFiles : List String, onSetQuality : String -> msg, ruleToast : Maybe String, onUndoRule : msg, onDismissToast : msg
    }

continentLabel : String -> String
continentLabel slug =
    case String.toLower slug of
        "europe" -> "Europe"
        "asia" -> "Asia"
        "africa" -> "Africa"
        "north-america" -> "North America"
        "south-america" -> "South America"
        "oceania" -> "Oceania"
        other -> other

viewBreadcrumb : CountryConfig -> Html msg
viewBreadcrumb cfg =
    let
        contSlug =
            if cfg.continent == "" then "europe" else String.toLower cfg.continent

        isWorld =
            cfg.iso2 == "world"

        isContinent =
            List.member cfg.iso2 [ "europe", "asia", "africa", "north-america", "south-america", "oceania" ]
    in
    div [ class "breadcrumb-bar", Attr.style "position" "absolute", Attr.style "z-index" "50", Attr.style "display" "flex", Attr.style "gap" "6px", Attr.style "font-size" "13px", Attr.style "background" "rgba(246,239,224,0.88)", Attr.style "padding" "4px 10px", Attr.style "border-radius" "6px", Attr.style "box-shadow" "0 1px 4px rgba(0,0,0,0.15)" ]
        ([ a [ href "?level=world", Attr.style "color" "inherit", Attr.style "text-decoration" "none" ] [ text "World" ] ]
            ++ (if isWorld then
                    []
                else if isContinent then
                    [ text "›", span [ Attr.style "font-weight" "600" ] [ text cfg.name ] ]
                else
                    [ text "›"
                    , a [ href ("?level=" ++ contSlug), Attr.style "color" "inherit", Attr.style "text-decoration" "none" ] [ text (continentLabel contSlug) ]
                    , text "›"
                    , span [ Attr.style "font-weight" "600" ] [ text cfg.name ]
                    ]
               )
        )

viewRuleToast : ViewState msg -> Html msg
viewRuleToast state =
    case state.ruleToast of
        Just msg ->
            div [ Attr.style "position" "fixed", Attr.style "bottom" "14px", Attr.style "left" "14px", Attr.style "z-index" "90", Attr.style "display" "flex", Attr.style "align-items" "center", Attr.style "gap" "8px", Attr.style "background" "#2c241b", Attr.style "color" "#f6efe0", Attr.style "padding" "8px 12px", Attr.style "border-radius" "8px", Attr.style "font-size" "12px", Attr.style "box-shadow" "0 4px 14px rgba(0,0,0,0.28)" ]
                [ span [] [ text msg ]
                , button [ type_ "button", onClick state.onUndoRule, Attr.style "background" "#d97706", Attr.style "color" "#fff", Attr.style "border" "none", Attr.style "border-radius" "5px", Attr.style "padding" "3px 8px", Attr.style "cursor" "pointer", Attr.style "font-weight" "600" ] [ text "Undo" ]
                , button [ type_ "button", onClick state.onDismissToast, Attr.style "background" "transparent", Attr.style "color" "#ccc", Attr.style "border" "none", Attr.style "cursor" "pointer" ] [ text "✕" ]
                ]
        Nothing -> text ""

view : ViewState msg -> Html msg
view state =
    let ( towns, villages ) = List.partition (\p -> p.isTown || p.tier == Just "city" || p.tier == Just "town") state.filtered
    in
    main_ [ class "layout" ]
        [ section [ class "left-col" ] [ viewBreadcrumb state.config, viewRuleToast state, viewMap state towns villages, viewTitleNav state, viewErbFlagPanel state, viewSearch state ]
        , section [ class "erb-stage" ] [ div [ class "erb-frame", onDoubleClick state.onToggleChessboard ] [ if state.showChessboard then Chessboard.viewChessboard { nativeCoatSize = state.nativeCoatSize, onToggleNativeCoat = state.onToggleNativeCoat, baseMediaUrl = "data/" ++ state.config.iso2 ++ "/media/coats", activeFile = (if isWorldOrContinent state.config.iso2 then Maybe.withDefault state.selected.file state.selected.localPath else (state.selected.localPath |> Maybe.andThen (\lp -> String.split "/" lp |> List.reverse |> List.head) |> Maybe.withDefault state.selected.file)), alternatives = (if isWorldOrContinent state.config.iso2 then [{ file = Maybe.withDefault state.selected.file state.selected.localPath, commons = state.selected.name, sources = ["local"] }] else effectiveAlternatives state.selected), currentQuality = Maybe.withDefault "missing" state.selected.coatQuality, currentShape = Maybe.withDefault "" state.selected.shape, duplicateFiles = state.duplicateFiles, onSetQuality = state.onSetQuality, onMarkDuplicate = state.onMarkDuplicate, onSelectFile = state.onSelectAlternativeFile, onClose = state.onToggleChessboard } else viewCoat state ] ], Media.viewPreloadPool state.filtered state.selected
        ]

viewMap : ViewState msg -> List Place -> List Place -> Html msg
viewMap state towns villages =
    let
        b = state.config.bounds
        svgLabel cls ( x, y ) dy txt =
            let ( ox, anc ) = if x > b.vbW * 0.8 then ( -12, "end" ) else ( 12, "start" )
            in Svg.text_ [ SA.x (String.fromFloat (x + ox)), SA.y (String.fromFloat (y + dy)), SA.textAnchor anc, SA.class cls ] [ Svg.text txt ]
        perms =
            state.config.pins
                |> List.filter (\p -> normalizeText p.name /= normalizeText state.selected.name)
                |> List.map (\p -> svgLabel "permanent-town-label" (projectCoords b p.lat p.lon) 6 p.name)
        hoverEl =
            case state.hovered of
                Just h -> if isSamePlace state.selected h then [] else [ svgLabel "hover-town-label" (projectCoords b h.lat h.lon) -10 h.name ]
                Nothing -> []
    in
    div [ class "panel map-panel" ]
        [ div [ class "map-wrapper" ]
            ([ img [ class "base-map", src state.config.mapSvg, Attr.alt state.config.name ] []
            , Svg.svg [ SA.class "pin-overlay", SA.viewBox state.config.viewBox, SA.preserveAspectRatio "xMidYMid meet" ]
                [ Svg.Lazy.lazy6 renderPinGroup b state.onSelect state.onHover state.selected False villages
                , Svg.Lazy.lazy6 renderPinGroup b state.onSelect state.onHover state.selected True towns
                , Svg.g [] (perms ++ hoverEl ++ [ svgLabel "town-label" (projectCoords b state.selected.lat state.selected.lon) 8 state.selected.name ])
                ]
            ]
            ++ (if isWorldOrContinent state.config.iso2 && not (List.isEmpty state.worldPolys) then
                    [ renderWorldPolys { viewBox = state.config.viewBox, bounds = b, polys = state.worldPolys, places = state.filtered, selectedIso = Maybe.map String.toLower state.selected.iso2, hoveredIso = state.hoveredIso, onHoverIso = state.onHoverIso, onSelectIso = state.onSelectIso, onOpenCountry = state.onOpenCountry } ]
                else
                    []
               )
            )
        ]

viewTitleNav : ViewState msg -> Html msg
viewTitleNav state =
    let
        wikiUrl =
            case Dict.get state.selected.name state.wikiCache of
                Just (Just info) ->
                    if info.pageUrl /= "" then
                        Just info.pageUrl
                    else
                        state.selected.wikiUrl

                Just Nothing ->
                    state.selected.wikiUrl

                Nothing ->
                    if isWorldOrContinent state.config.iso2 then
                        Just ("https://wikipedia.org" ++ String.replace " " "_" state.selected.name)
                    else
                        Nothing
    in
    div [ class "title-nav-row" ]
        [ button [ type_ "button", class "nav-arrow-btn nav-arrow-prev", title "Previous (←)", onClick (state.onStep -1) ] [ text "←" ]
        , div [ class "panel selected-title-panel" ]
            [ h2 [ class "town-title" ]
                [ case wikiUrl of
                    Just url -> a [ class "town-wiki-link", href url, target "_blank", Attr.rel "noopener noreferrer" ] [ text state.selected.name ]
                    Nothing -> text state.selected.name
                ]
            , p [ class "town-region" ] [ text (placeKind state.config.labels state.selected ++ " • " ++ state.selected.region) ]
            ]
        , button [ type_ "button", class "nav-arrow-btn nav-arrow-next", title "Next (→)", onClick (state.onStep 1) ] [ text "→" ]
        ]

viewErbFlagPanel : ViewState msg -> Html msg
viewErbFlagPanel state =
    let introText = Dict.get state.selected.name state.wikiCache |> Maybe.andThen identity |> Maybe.map (\i -> stripLeadingTownName i.intro state.selected.name) |> Maybe.withDefault ""
    in div [ class "panel erb-flag-panel" ] [ div [ class "erb-details-col" ] [ p [ class "town-wiki-intro" ] [ text introText ] ], div [ class "flag-display-col" ] [ div [ class "flag-frame" ] [ viewFlag state ] ] ]

viewFlag : ViewState msg -> Html msg
viewFlag state =
    case Dict.get state.selected.name state.flagCache of
        Just (Loaded url) -> img [ src url, Attr.alt state.selected.name, Attr.attribute "referrerpolicy" "no-referrer" ] []
        Just (Failed _) -> text ""
        _ -> div [ class "flag-loading" ] [ Svg.svg [ SA.class "hourglass-icon", SA.viewBox "0 0 24 24", SA.width "28", SA.height "28", SA.fill "none", SA.stroke "currentColor", SA.strokeWidth "1.8" ] [ Svg.path [ SA.d "M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" ] [] ] ]

viewSearch : ViewState msg -> Html msg
viewSearch state =
    div [ class "panel list-panel", Attr.classList [ ( "has-query", state.searchQuery /= "" ) ] ]
        [ viewManualButton
        , input [ type_ "text", class "search-box", placeholder state.config.labels.searchPlaceholder, value state.searchQuery, onInput state.onSearch ] []
        , ul [ class "town-list" ]
            (List.take 80 state.filtered |> List.map (\i -> li ([ Attr.classList [ ( "active", isSamePlace state.selected i ) ], preventDefaultOn "mousedown" (D.succeed ( state.onSelect i, True )) ] ++ (case i.iso2 of
                Just iso -> [ onDoubleClick (state.onOpenCountry iso) ]
                Nothing -> []
            )) [ span [] [ text i.name ], small [] [ text (placeKind state.config.labels i ++ " • " ++ i.region) ] ]))
        ]

viewCoat : ViewState msg -> Html msg
viewCoat state =
    case Dict.get state.selected.name state.erbCache of
        Just (Loaded url) ->
            if state.nativeCoatSize then img [ src url, Attr.alt state.selected.name, Attr.attribute "referrerpolicy" "no-referrer", Attr.style "width" "auto", Attr.style "height" "auto", Attr.style "max-width" "27vw", Attr.style "max-height" "54vh", Attr.style "object-fit" "contain", Attr.style "image-rendering" "pixelated", Attr.style "cursor" "zoom-out" ] []
            else img [ src url, class "erb-img-scaled", Attr.alt state.selected.name, Attr.attribute "referrerpolicy" "no-referrer", Attr.style "cursor" "zoom-in" ] []
        Just (Failed _) -> text ""
        _ -> span [ class "status-msg" ] [ text state.config.labels.loadingCoat ]
