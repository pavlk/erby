module Registry exposing
    ( Registry
    , empty
    , fromPlaces
    , lookupByName
    , mergePlaces
    )

import Dict exposing (Dict)
import Types exposing (Place)

type alias Registry =
    { byName : Dict String Place
    , ordered : List Place
    }

empty : Registry
empty =
    { byName = Dict.empty
    , ordered = []
    }

fromPlaces : List Place -> Registry
fromPlaces places =
    mergePlaces places empty

tierRank : Place -> Int
tierRank p =
    case p.tier of
        Just "city" ->
            0

        Just "town" ->
            1

        _ ->
            if p.isTown then
                0

            else
                2

mergePlaces : List Place -> Registry -> Registry
mergePlaces incoming reg =
    let
        step p acc =
            let
                key =
                    String.trim p.name |> String.toLower
            in
            Dict.insert key p acc

        updatedDict =
            List.foldl step reg.byName incoming

        sorted =
            Dict.values updatedDict
                |> List.sortWith
                    (\a b ->
                        case compare (tierRank a) (tierRank b) of
                            EQ ->
                                compare a.name b.name

                            ord ->
                                ord
                    )
    in
    { byName = updatedDict
    , ordered = sorted
    }

lookupByName : String -> Registry -> Maybe Place
lookupByName name reg =
    Dict.get (String.trim name |> String.toLower) reg.byName

