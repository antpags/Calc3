# Calculus III — v1.4.0-alpha.2 — curriculum-wide intelligent practice

**Development-only source archive. Not deployed.** Based on `Calculus-III-v1.4.0-alpha.1-Vercel-import-resolution-patched.zip` (the corrected alpha.1 source). This is a separate package; no GitHub, Vercel, protected v1.2.0 baseline, or live student data was changed.

## Scope and implementation

- Preserves all 33 lesson routes, 168 original generator IDs, five alpha.1 section-wide challenge cards (173 visible cards total), and current progress storage keys.
- The 168 original cards now draw from their lesson's existing, independently solved mathematical generator archetypes. A `lib/lesson-practice-catalog.ts` registry explicitly names each archetype, learning objective, difficulty level (1–3) and section. Each original card draws from 3–9 distinct archetypes depending on the lesson. The original card ID and progress identity never change.
- Rotation is deterministic based on the original seeded workflow. `nextIntelligentSeed` skips any candidate that would repeat the last archetype on the same card. `generateLegacyPracticeProblem` continues to expose every unchanged original mathematical generator for direct regression verification.
- The pilot's original five independent cards and 25 additional challenge archetypes remain in place. The curriculum-wide rotation uses all 168 mathematically different existing families rather than inventing additional untested templates. Thus **each card has multiple archetypes, but the course does not have 168 × 5 newly authored families**. A lesson may have several closely related families (such as different integral orders), and the rotation changes the mathematical question, not merely its numeric parameters.
- The UI retains its original black-and-gold visual styles, problem seed, learning objective, difficulty chip, New Problem, Show Hint, Show Steps, and completion interaction. All existing practice IDs and storage keys are unchanged.
- A formerly inherited TeX string-escape defect in the Section 15.5 Surface Area generators was corrected (backslashes in math templates). No mathematical expressions or solutions were altered by that repair.

## Verification observed in this sandbox

- **PASS** `npm run test:rotation`: 42,000 sequential generated cards across all 168 legacy IDs; every ID visited every archetype available in its lesson, no consecutive repeats, deterministic outputs, identical prompt/solution/answer to each underlying legacy generator, balanced TeX braces and no control chars in mathematical expressions.
- **PASS** `npm run test:generators`: 33,600 legacy generator samples over all 168 IDs and 21,800 numeric-invariant checks over 109 prior new families.
- **PASS** `npm run test:intelligent`: 5,000 existing pilot samples across 25 pilot archetypes, no repeats; independent SymPy mathematical spot-checks.
- **PASS** `npm run test:math-prose`, `npm run test:module-resolution`, `node scripts/verify-unit16.mjs`, `node scripts/verify-offline.mjs`, and `python3 scripts/verify-surface-area.py`.
- **PASS** 33 route/lesson identity checks, 168 preserved progress IDs, 173 total visible cards, source-resolution check. The bundled coordinate laboratory is byte-for-byte identical to the corrected alpha.1 ZIP (SHA256 `a77acc799642c50ae1c5695da0e2f55c045e5b54039c32411a9d3a3f4b4c3a4d`).

## Gates not demonstrated

- **BLOCKED**: `npm install` returned HTTP 403 from `https://packagefeedproxy.microsoft.io/npm/@types%2fnode`. Accordingly `npm run build` could not start (`next` missing), and `npm run typecheck` lacks external Next/React/KaTeX type packages.
- **NOT PERFORMED**: actual Next.js browser render, desktop/mobile interactions, runtime KaTeX rendering, or persisted progress across browser reloads. Structural TeX checks are not substitutes for browser verification.
- Earlier beta.8 scripts `verify-change-variables.mjs`, `verify-cylindrical.mjs`, `verify-spherical.mjs`, `verify-surface-structure.mjs` have pre-alpha loaders and/or stale 28-lesson/128-family assertions; the old `verify-coordinate-lab.mjs` pins an outdated lab hash. These scripts are not valid release gates as written for the 33-lesson checkpoint; the current unit 16, offline, math, generator, and alpha verification scripts were used instead.

## Reproduction (dependency-enabled Node 22 environment)

```sh
npm install
npm run test:module-resolution
npm run test:generators
npm run test:rotation
npm run test:intelligent
npm run test:math-prose
node scripts/verify-unit16.mjs
node scripts/verify-offline.mjs
python3 scripts/verify-surface-area.py
npm run typecheck
npm run build
npm run dev
```

Complete browser and KaTeX visual checks across all 33 lessons are required before considering any deployment. The `node: 22.x` package engine setting and protected production assets are retained from alpha.1.
