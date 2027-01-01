module DiscoveryTest exposing (suite)

import Audit
import Dedup
import Expect
import Overrides
import Test exposing (Test, describe, test)
import Types exposing (Quality(..))

suite : Test
suite =
    describe "Discovery Type-Integrity & Business Logic"
        [ test "Manual Law precedence: PlaceName > @hash > @shape-rule > @rule" <| \_ ->
            let
                parsed = Overrides.parseOverrides "@rule:r1\tnoisy\n@shape-rule:s1\tlow\n@hash:h1\tmedium\nZvolen\tgood\n"
            in
            Expect.equal (Just Good) (Overrides.resolveQuality { name = "Zvolen", contentHash = "h1", shapeRule = "s1", rule = "r1" } parsed)
        , test "Dedup detects coat matching flag via visualKey and emits @dup" <| \_ ->
            let
                coat = { kind = "coa", slug = "sk1", file = "sk1.jpg", path = "p", dim = "600x400", score = 240000, isAlt = False, contentHash = "h1", visualKey = "dhash:11" }
                flag = { kind = "flag", slug = "sk1", file = "sk1.jpg", path = "f", dim = "600x400", score = 240000, isAlt = False, contentHash = "h2", visualKey = "dhash:11" }
            in
            Expect.equal { cleanCache = [ flag ], newDups = [ ( "@dup:sk:sk1.jpg", "1" ) ] } (Dedup.filterFlagDuplicates "sk" Overrides.empty [ coat, flag ])
        , test "Audit.classify accepts SVG and slender Swiss/Czech shields, rejects wide banners" <| \_ ->
            Expect.equal [ Good, Good, Noisy ]
                [ Audit.classify { path = "a.svg", dim = "SVG", score = 100000000, contentHash = "s" }
                , Audit.classify { path = "b.jpg", dim = "220x300", score = 66000, contentHash = "c" }
                , Audit.classify { path = "c.jpg", dim = "600x200", score = 120000, contentHash = "w" }
                ]
        ]
