---
name: type-integrity-review
description: Audit Haskell or Elm diffs and codebases for LLM constraint-evading compromises (string/field stuffing, sentinel values, weakened types, flat sum-type expansion, suppressed warnings, and un-updated callers).
---

# Type-Integrity & Constraint-Evasion Code Review (Haskell & Elm)

When reviewing a diff, PR, or existing module in Haskell or Elm, audit both **changed code** and **unchanged code that should have changed** for the following failure modes:

## 1. String Stuffing & Sentinel Abuse
- **Error / status strings**: Look for `String` payloads inside domain ADTs or records where a closed union type belongs (e.g., `coatQuality : Maybe String` instead of `Quality`, or `Err "Invalid group: ..."` instead of a dedicated constructor).
- **Magic string prefixes / compound keys**: Flag stringly-encoded keys (`"@dup:" ++ iso ++ ":" ++ file`, `"@hash:" ++ h`, `"src:" ++ src ++ "|pref:" ++ pref`) where structured keys/records should represent the domain invariant.
- **Sentinel values**: Flag magic numbers (`score = 1`, `dim = "100x10"`, `0` for missing dates/sizes) or `""` empty strings used in place of `Maybe` or a dedicated variant (`Banner | TooSmall`).

## 2. Field Abuse & Overloaded Record Fields
- Check every modified function to see if it reuses an existing record field or list for a different semantic purpose (e.g., stuffing region names or metadata into a list of places, or overloading `file` vs `localPath`).
- Verify that adding a new concept introduced a properly typed field or variant rather than overloading an existing `String`, `Int`, or `List`.

## 3. Flat Sum-Type Expansion & Non-Monotonic Pattern Matches
- When a domain expands (e.g., adding continents or world maps alongside countries), verify that sum types decompose hierarchically (`Region = World | Continent ContinentId | Country CountryConfig`) rather than flattening variants and adding dummy/no-op branches (`World -> []`, `"" -> Nothing`).
- Flag wildcard `_ ->` branches in `case` expressions over domain enums that silently swallow new constructors (especially in Elm, which lacks `-Werror=incomplete-patterns` once `_ ->` is introduced).

## 4. Weakened Types vs. Recorded Plans (`roadmap*.md`)
- Compare the diff against any recorded design or roadmap (`roadmap.md`, `roadmap2.md`):
  - Did a planned `NonEmpty` / custom type degrade into `List` or `String`?
  - Was business logic left in untyped JS/Python (`runner.mjs`, `./go` inline scripts) instead of modeled in Elm's type system?

## 5. Suppressed Warnings & Escape Hatches
- **Haskell**: Flag newly added `-Wno-*`, `{-# OPTIONS_GHC ... #-}`, `{- HLINT ignore -}`, `undefined`, `error`, or `unsafeCoerce`.
- **Elm**: Flag `Debug.todo`, `Debug.log`, overly broad `Result.withDefault` / `Maybe.withDefault ""` pipelines that mask parse failures, and catch-all `_ ->` branches that defeat exhaustiveness checking.

## Review Procedure
1. **Start from changed functions**: Inspect `git diff` (or recent commits) to list every modified function and type signature.
2. **Trace callers & unchanged siblings**: Check functions that *did not change* when a type or domain invariant expanded (e.g., did `Main.elm`, `View.elm`, `Filter.elm`, `Codegen.elm`, and `Learn.elm` all adapt structurally, or did some rely on sentinel strings?).
3. **Output a structured audit**: Group findings by severity (`High`: structural type abuse / silent wildcard bugs; `Medium`: string stuffing / sentinel values; `Low`: minor defensive defaults) with exact file/line references and concrete type-level refactorings.
