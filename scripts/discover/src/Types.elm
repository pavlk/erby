module Types exposing (..)

type MediaKind = Coat | Flag
type Quality = Good | Medium | Low | VeryLow | Noisy | Missing

type alias Flags =
    { refresh : Bool, offline : Bool, slow : Bool, wikiLang : String, wikiLangs : List String, targetGood : Int
    , rawTsv : String, overridesTsv : String, existingCache : List CachedFile
    }

type alias CachedFile = { kind : String, slug : String, path : String, dim : String, score : Int }
type alias PlaceNorm = { name : String, slug : String, region : String, lat : Float, lon : Float, tier : String, coaFile : String, flagFile : String, site : String }
type alias Candidate = { source : String, url : String }
type alias MediaResult = { path : String, dim : String, score : Int }
type alias AuditRow = { place : PlaceNorm, coa : MediaResult, flag : MediaResult }
