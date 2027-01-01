module Dedup exposing (filterFlagDuplicates)

import Dict exposing (Dict)
import Overrides exposing (ParsedOverrides)
import Set
import Types exposing (CachedFile)

filterFlagDuplicates : String -> ParsedOverrides -> List CachedFile -> { cleanCache : List CachedFile, newDups : List ( String, String ) }
filterFlagDuplicates iso2 overrides cache =
    let
        isoLower = String.toLower iso2
        flagBySlug : Dict String CachedFile
        flagBySlug =
            cache |> List.filter (\c -> c.kind == "flag" && not c.isAlt) |> List.map (\c -> ( c.slug, c )) |> Dict.fromList

        isFlagMatch coat =
            case Dict.get coat.slug flagBySlug of
                Nothing -> False
                Just flag ->
                    (not (String.isEmpty coat.contentHash) && coat.contentHash == flag.contentHash)
                        || (not (String.isEmpty coat.visualKey) && coat.visualKey == flag.visualKey)

        step item ( kept, detected ) =
            if item.kind /= "coa" then ( item :: kept, detected )
            else if Overrides.isDuplicateFile isoLower item.file overrides then ( kept, detected )
            else if isFlagMatch item then ( kept, ( "@dup:" ++ isoLower ++ ":" ++ item.file, "1" ) :: detected )
            else ( item :: kept, detected )

        ( revKept, revDetected ) = List.foldl step ( [], [] ) cache
        uniqueDups =
            revDetected
                |> List.reverse
                |> List.foldl (\( k, v ) ( seen, acc ) -> if Set.member k seen then ( seen, acc ) else ( Set.insert k seen, ( k, v ) :: acc )) ( Set.empty, [] )
                |> Tuple.second
                |> List.reverse
    in
    { cleanCache = List.reverse revKept, newDups = uniqueDups }
