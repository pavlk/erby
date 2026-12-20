module Overrides exposing (OverrideMap, getOverride, parseOverrides)

import Dict exposing (Dict)
import Types exposing (MediaKind(..))

type alias OverrideMap =
    Dict ( String, String ) String

parseOverrides : String -> OverrideMap
parseOverrides tsv =
    tsv
        |> String.lines
        |> List.filter (\l -> not (String.isEmpty (String.trim l)) && not (String.startsWith "#" l))
        |> List.filterMap
            (\line ->
                case String.split "\t" line of
                    slug :: kind :: target :: _ ->
                        Just ( ( String.trim slug, String.trim kind ), String.trim target )

                    _ ->
                        Nothing
            )
        |> Dict.fromList

getOverride : MediaKind -> String -> OverrideMap -> Maybe String
getOverride kind slug overrides =
    Dict.get ( slug, if kind == Coat then "coa" else "flag" ) overrides
