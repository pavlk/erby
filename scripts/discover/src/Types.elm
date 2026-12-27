module Types exposing (..)

import Learn

type MediaKind = Coat | Flag
type Quality = Good | Medium | Low | VeryLow | Noisy | Missing

type alias Flags =
    { iso2 : String, iso3 : String, refresh : Bool, offline : Bool, slow : Bool, limit : Int
    , wikiLang : String, wikiLangs : List String, targetGood : Int, coatPrefixes : List String
    , rawTsv : String, overridesTsv : String, existingCache : List CachedFile
    , trainingData : List Learn.CountrySample
    }

type alias CachedFile =
    { kind : String, slug : String, file : String, path : String, dim : String, score : Int, isAlt : Bool, contentHash : String, visualKey : String }

type alias PlaceNorm =
    { name : String, slug : String, region : String, lat : Float, lon : Float, tier : String, coaFile : String, flagFile : String, site : String }

type alias AltFile = { file : String, commons : String, score : Int, visualKey : String }
type alias Candidate = { source : String, url : String }
type alias MediaResult = { path : String, dim : String, score : Int, contentHash : String }
type alias AuditRow = { place : PlaceNorm, coa : MediaResult, flag : MediaResult, alternatives : List AltFile }
