module Chessboard exposing
    ( AlternativeCoat
    , KeyAction(..)
    , decodeKeyAction
    , viewChessboard
    )

import Html exposing (Html, div, img, span, text)
import Html.Attributes exposing (alt, checked, src, style, title, type_)
import Html.Events exposing (onClick, stopPropagationOn)
import Json.Decode as Decode


type alias AlternativeCoat =
    { file : String
    , commons : String
    , sources : List String
    }


type KeyAction
    = SelectAlternativeIndex Int
    | SetQualityTier Int
    | MarkDuplicate
    | CloseChessboard
    | NoKeyAction


{-| Decodes keyboard events:
  - Ctrl + 1..9 -> SelectAlternativeIndex (0..8)
  - 1..6 (without Ctrl/Meta/Alt) when editMode is True -> SetQualityTier (1..6)
  - Escape -> CloseChessboard
-}
decodeKeyAction : Bool -> Bool -> Decode.Decoder KeyAction
decodeKeyAction showChessboard editMode =
    Decode.map5
        (\key ctrl meta altShift isInput ->
            if isInput then
                NoKeyAction

            else if key == "Escape" then
                CloseChessboard

            else if key == "7" && not ctrl && not meta && not altShift then
                MarkDuplicate

            else if showChessboard && not meta then
                case String.toInt key of
                    Just n ->
                        if n >= 1 && n <= 9 then
                            SelectAlternativeIndex (n - 1)

                        else
                            NoKeyAction

                    Nothing ->
                        NoKeyAction

            else if editMode && not ctrl && not meta && not altShift then
                case String.toInt key of
                    Just q ->
                        if q >= 1 && q <= 6 then
                            SetQualityTier q

                        else
                            NoKeyAction

                    Nothing ->
                        NoKeyAction

            else
                NoKeyAction
        )
        (Decode.field "key" Decode.string)
        (Decode.field "ctrlKey" Decode.bool)
        (Decode.field "metaKey" Decode.bool)
        (Decode.field "altKey" Decode.bool)
        (Decode.at [ "target", "tagName" ] Decode.string
            |> Decode.map (\tag -> List.member (String.toUpper tag) [ "INPUT", "TEXTAREA", "SELECT" ])
        )


{-| Renders all discovered coat alternatives side-by-side in a chessboard raster view
with numbered badges (1..9) in their top-left corner and a selection dot in the top-right.
-}
viewChessboard :
    { baseMediaUrl : String
    , activeFile : String
    , duplicateFiles : List String
    , alternatives : List AlternativeCoat
    , nativeCoatSize : Bool
    , onToggleNativeCoat : msg
    , currentQuality : String
    , currentShape : String
    , onSetQuality : String -> msg
    , onMarkDuplicate : msg
    , onSelectFile : String -> msg
    , onClose : msg
    }
    -> Html msg
viewChessboard cfg =
    let
        cols =
            if List.length cfg.alternatives <= 4 then
                2

            else
                3
    in
    div
        [ style "position" "relative"
        , style "width" "100%"
        , style "padding" "16px"
        , style "background" "#181a1f"
        , style "border-radius" "12px"
        , style "box-shadow" "0 12px 32px rgba(0,0,0,0.45)"
        ]
        [ div
            [ style "display" "flex"
            , style "justify-content" "space-between"
            , style "align-items" "center"
            , style "margin-bottom" "12px"
            , style "color" "#e5e7eb"
            , style "font-size" "13px"
            ]
            [ Html.div
                [ style "display" "flex"
                , style "align-items" "center"
                , style "gap" "14px"
                , style "flex-wrap" "wrap"
                ]
                [ span [] [ text ("Quality: " ++ String.toUpper cfg.currentQuality ++ (if cfg.currentShape /= "" then " • Shape: " ++ cfg.currentShape else "")) ]
                , Html.div [ style "display" "inline-flex", style "gap" "4px", style "flex-wrap" "wrap" ]
                    (List.map (\( idx, q, lbl ) ->
                        let active = cfg.currentQuality == q in
                        Html.button
                            [ type_ "button"
                            , onClick (cfg.onSetQuality q)
                            , style "background" (if active then "#2563eb" else "#262a33")
                            , style "color" "#fff"
                            , style "border" (if active then "1px solid #60a5fa" else "1px solid #374151")
                            , style "border-radius" "5px"
                            , style "padding" "2px 7px"
                            , style "font-size" "11px"
                            , style "cursor" "pointer"
                            ]
                            [ text (String.fromInt idx ++ ":" ++ lbl) ]
                    ) [ ( 1, "good", "Good" ), ( 2, "medium", "Med" ), ( 3, "low", "Low" ), ( 4, "verylow", "VLow" ), ( 5, "noisy", "Noisy" ), ( 6, "missing", "Miss" ) ])
                , Html.button [ type_ "button", onClick cfg.onMarkDuplicate, title "Mark duplicate (key 7)", style "background" "#7f1d1d", style "color" "#fecaca", style "border" "1px solid #ef4444", style "border-radius" "5px", style "padding" "2px 7px", style "font-size" "11px", style "cursor" "pointer" ] [ text "7:Dup" ]
                , Html.label
                    [ style "display" "inline-flex"
                    , style "align-items" "center"
                    , style "gap" "6px"
                    , style "cursor" "pointer"
                    , style "user-select" "none"
                    , style "background" "#262a33"
                    , style "padding" "3px 8px"
                    , style "border-radius" "6px"
                    ]
                    [ Html.input
                        [ type_ "checkbox"
                        , checked cfg.nativeCoatSize
                        , onClick cfg.onToggleNativeCoat
                        , style "cursor" "pointer"
                        ]
                        []
                    , text "Original resolution"
                    ]
                ]
            , Html.button
                [ onClick cfg.onClose
                , style "background" "#374151"
                , style "color" "#fff"
                , style "border" "none"
                , style "border-radius" "6px"
                , style "padding" "4px 10px"
                , style "cursor" "pointer"
                ]
                [ text "Close" ]
            ]
        , div
            [ style "display" "grid"
            , style "grid-template-columns" ("repeat(" ++ String.fromInt cols ++ ", minmax(160px, 1fr))")
            , style "gap" "8px"
            ]
            (List.indexedMap (viewTile cfg cols) cfg.alternatives)
        ]


viewTile : { cfg | baseMediaUrl : String, activeFile : String, duplicateFiles : List String, onSelectFile : String -> msg } -> Int -> Int -> AlternativeCoat -> Html msg
viewTile cfg cols idx altCoat =
    let
        row =
            idx // cols

        col =
            modBy cols idx

        isDarkSquare =
            modBy 2 (row + col) == 1

        isSelected =
            altCoat.file == cfg.activeFile

        isDup =
            List.member altCoat.file cfg.duplicateFiles

        bgColor =
            if isDarkSquare then
                "#e2e8f0"

            else
                "#ffffff"

        borderStyle =
            if isSelected then
                "3px solid #2563eb"

            else
                "1px solid #94a3b8"
    in
    div
        [ stopPropagationOn "click" (Decode.succeed ( cfg.onSelectFile altCoat.file, True ))
        , title (altCoat.commons ++ " (" ++ String.join ", " altCoat.sources ++ ")")
        , style "position" "relative"
        , style "aspect-ratio" "1 / 1"
        , style "background-color" bgColor
        , style "border" borderStyle
        , style "border-radius" "8px"
        , style "display" "flex"
        , style "align-items" "center"
        , style "justify-content" "center"
        , style "padding" "18px"
        , style "cursor" "pointer"
        , style "box-sizing" "border-box"
        ]
        [ -- Number badge (top-left)
          span
            [ style "position" "absolute"
            , style "top" "8px"
            , style "left" "8px"
            , style "min-width" "24px"
            , style "height" "24px"
            , style "padding" "0 6px"
            , style "border-radius" "6px"
            , style "background"
                (if isSelected then
                    "#2563eb"

                 else
                    "rgba(15, 23, 42, 0.85)"
                )
            , style "color" "#ffffff"
            , style "font-weight" "700"
            , style "font-size" "13px"
            , style "display" "flex"
            , style "align-items" "center"
            , style "justify-content" "center"
            ]
            [ text (String.fromInt (idx + 1)) ]
        , -- Selection dot icon (top-right)
          viewSelectionDot isSelected
        , if isDup then span [ style "position" "absolute", style "bottom" "8px", style "left" "8px", style "padding" "2px 6px", style "border-radius" "4px", style "background" "#991b1b", style "color" "#fff", style "font-size" "10px", style "font-weight" "700" ] [ text "DUP (click to restore)" ] else text ""
        , img
            [ src (cfg.baseMediaUrl ++ "/" ++ altCoat.file)
            , alt altCoat.commons
            , style "max-width" "100%"
            , style "max-height" "100%"
            , style "object-fit" "contain"
            , style "opacity" (if isDup then "0.38" else "1")
            , style "pointer-events" "none"
            ]
            []
        ]


viewSelectionDot : Bool -> Html msg
viewSelectionDot isSelected
        , if isDup then span [ style "position" "absolute", style "bottom" "8px", style "left" "8px", style "padding" "2px 6px", style "border-radius" "4px", style "background" "#991b1b", style "color" "#fff", style "font-size" "10px", style "font-weight" "700" ] [ text "DUP (click to restore)" ] else text "" =
    span
        [ style "position" "absolute"
        , style "top" "8px"
        , style "right" "8px"
        , style "width" "22px"
        , style "height" "22px"
        , style "border-radius" "50%"
        , style "background"
            (if isSelected then
                "#2563eb"

             else
                "rgba(255, 255, 255, 0.85)"
            )
        , style "border"
            (if isSelected then
                "2px solid #1d4ed8"

             else
                "2px solid #94a3b8"
            )
        , style "box-shadow" "0 1px 3px rgba(0,0,0,0.25)"
        , style "display" "flex"
        , style "align-items" "center"
        , style "justify-content" "center"
        , style "box-sizing" "border-box"
        ]
        [ if isSelected then
            span
                [ style "width" "8px"
                , style "height" "8px"
                , style "border-radius" "50%"
                , style "background" "#ffffff"
                ]
                []

          else
            text ""
        ]

