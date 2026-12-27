port module DiscoverCli exposing (main)

import DiscoveryRules exposing (RegistryLookup, Target)
import Json.Decode as D
import Json.Encode as E

port printOut : String -> Cmd msg

main : Program String () ()
main =
    Platform.worker
        { init =
            \rawJson ->
                let
                    output =
                        case D.decodeString targetDecoder rawJson of
                            Ok target ->
                                E.encode 0
                                    (E.object
                                        [ ( "coa", encodePlan (DiscoveryRules.coatPlan target) )
                                        , ( "flag", encodePlan (DiscoveryRules.flagPlan target) )
                                        ]
                                    )

                            Err _ ->
                                "{}"
                in
                ( (), printOut output )
        , update = \_ m -> ( m, Cmd.none )
        , subscriptions = \_ -> Sub.none
        }

targetDecoder : D.Decoder Target
targetDecoder =
    D.map5 Target
        (D.field "name" D.string)
        (D.field "region" D.string)
        (D.field "file" D.string)
        (D.field "flagFile" D.string)
        (D.field "site" (D.nullable D.string))

encodePlan : DiscoveryRules.CandidatePlan -> E.Value
encodePlan plan =
    E.object
        [ ( "commonsFiles", E.list E.string plan.commonsFiles )
        , ( "localWikiFiles", E.list E.string plan.localWikiFiles )
        , ( "wikiTitles", E.list E.string plan.wikiTitles )
        , ( "wikiSite", Maybe.withDefault E.null (Maybe.map E.string plan.wikiSite) )
        , ( "directUrls", E.list E.string plan.directUrls )
        , ( "registryLookups", E.list encodeLookup plan.registryLookups )
        ]

encodeLookup : RegistryLookup -> E.Value
encodeLookup l =
    E.object
        [ ( "id", E.string l.id )
        , ( "entryUrl", E.string l.entryUrl )
        , ( "resultsUrl", E.string l.resultsUrl )
        , ( "query", E.string l.query )
        ]
