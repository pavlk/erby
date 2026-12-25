module MapLayer exposing (renderPinGroup, viewManualButton)

import Html exposing (Html, button)
import Html.Attributes as Attr exposing (id, title, type_)
import Svg
import Svg.Attributes as SA
import Svg.Events as SE
import Types exposing (..)


viewManualButton : Html msg
viewManualButton =
    button
        [ id "manual-btn"
        , type_ "button"
        , title "Informácie a návod"
        , Attr.attribute "onmousedown" "event.preventDefault(); event.stopPropagation();"
        , Attr.attribute "onclick" "event.stopPropagation(); this.blur(); document.getElementById('manual-dialog').showModal();"
        ]
        [ Svg.svg
            [ SA.viewBox "0 0 24 24"
            , SA.width "13"
            , SA.height "13"
            , SA.fill "none"
            , SA.stroke "currentColor"
            , SA.strokeWidth "2.2"
            , SA.strokeLinecap "round"
            , SA.strokeLinejoin "round"
            ]
            [ Svg.path [ SA.d "M4 19.5A2.5 2.5 0 0 1 6.5 17H20" ] []
            , Svg.path [ SA.d "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" ] []
            ]
        ]


renderPinGroup : Bounds -> (Place -> msg) -> (Maybe Place -> msg) -> Place -> Bool -> List Place -> Svg.Svg msg
renderPinGroup bounds onSelect onHover selected _ places =
    Svg.g []
        (List.map
            (\p ->
                let
                    ( cx, cy ) =
                        projectCoords bounds p.lat p.lon

                    ( visR, dotClass ) =
                        if isSamePlace selected p then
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

