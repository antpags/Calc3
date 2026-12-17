# Calculus III — v1.4.0-alpha.3 — objective-locked archetype expansion

**Separate development-only source archive, not deployed.** Based on the user-approved, successfully running `Calculus-III-v1.4.0-alpha.2-curriculum-wide-intelligent-practice-development.zip`. No protected baseline, GitHub repository, Vercel deployment, or student storage was written.

## Scope and genuine new work

- Preserves the 33 lessons, 168 original generators/IDs, five independent pilot challenge cards (173 total visible cards), existing student progress keys, URLs, CSS, KaTeX components and interactive visualization assets. `generateLegacyPracticeProblem` still calls the unchanged original 168 generator bodies.
- **33 newly authored mathematical families, one per lesson**, attached directly to a *specific original practice card*. These involve a new mathematical structure, not merely random coefficients: for example shortest point-to-axis distance, two-leg vector composition, an angle-defined dot product, bilinear cross products, a line trimmed by planes, nonuniform circular curvature, polynomial space-curve tangents, two-parabola enclosed areas, nonconstant polar boundaries, paraboloid intersections, translated-circle optimization, variable-curl circulation, and polar-basis vector fields.
- Each of those 33 specific cards has two available objective-aligned families (its own original generator plus the new family). Rotating these cards no longer swaps to another objective within the lesson. The remaining 135 original cards deliberately **retain alpha.2's lesson-wide rotation** until independently authored, objective-locked families exist for them. Five pilot challenge cards retain their original 25 archetypes.
- For upgraded cards, the initial seed chooses either original or new family by parity. `nextIntelligentSeed` prohibits consecutive repetition. Each new family provides seed-deterministic parameter generation, a complete hint, labeled worked steps, formula display, and exact result; each retains the original ID and completion key.
- This release does **not** claim all 168 cards have multiple fully objective-locked independently authored archetypes; 33 cards were upgraded. No new lesson routes or cards were added.

## QA results in this environment

| Gate | Result |
|---|---|
| 33 lessons, 168 generator identities, 173 visible cards | PASS |
| 33 new objective-locked archetypes, one in each lesson | PASS |
| 3,300 new-card sequential generations, 2/2 family coverage, zero consecutive repeats | PASS |
| 1,650 independent new-family SymPy instance checks, 12 symbolic identity/integral checks | PASS |
| 42,000 whole-course rotation generations, zero adjacent repeats | PASS |
| 33,600 legacy generator samples, 21,800 numeric-invariant checks | PASS |
| 5,000 pilot generations and independent SymPy checks | PASS |
| Math prose, module resolution, offline syntax, Unit 16 and surface-area checks | PASS |
| Original archive file preservation | PASS: all 120 files retained; 114 byte-for-byte identical, 6 updated |
| Generator TypeScript isolated compile | PASS |
| Full Next.js typecheck and production build | BLOCKED: dependencies unavailable (`next` missing); registry HTTP 403 |
| Live interactive browser / runtime KaTeX / progress reload testing | NOT VERIFIED: Next.js server cannot start without dependencies |

## How to reproduce with network-approved Node 22 environment

```sh
npm install
npm run test:generators
npm run test:rotation
npm run test:objective
npm run test:intelligent
npm run test:math-prose
npm run test:module-resolution
node scripts/verify-offline.mjs
node scripts/verify-unit16.mjs
python3 scripts/verify-surface-area.py
npm run typecheck
npm run build
npm run dev
```

Visually test desktop and mobile practice cards in all units, generation, hint/steps, math rendering, KaTeX errors, progress persistence and 3-D interactive labs before promoting beyond development status. The package still specifies Node 22.x as the project runtime.
