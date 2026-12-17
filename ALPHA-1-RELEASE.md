# Calculus III — v1.4.0-alpha.1 (development only)

Source baseline: `Calculus-III-v1.3.0-beta.10-sitewide-precision-development.zip`.

This is an independent, self-contained source archive. **Do not deploy.** No GitHub, Vercel, protected v1.2.0 site or live student data was changed.

## Delivered

- A shared `lib/intelligent-practice.ts` registry with seeded deterministic archetype selection, difficulty (1–3), learning objectives and complete generated solutions.
- Five new section-wide challenge practice cards, each rotating among five distinct mathematical problem structures rather than only adjusting coefficients. Existing cards remain in place and use their original generators.
- The 25 archetypes cover: segments, point-normal planes, three-point planes, plane intersections, distances; line/helix/circular/nonuniform polynomial/cycloid lengths; positive/negative/indefinite/degenerate extrema and absolute boundary extrema; vertical and horizontal regions, triangular moments, reversed order and piecewise splitting; mixed-quadratic, cubic and exponential potentials, nonzero curl and punctured-plane circulation.
- `nextIntelligentSeed` forces the next draw into a different archetype; other practice cards continue using the original seed advance function. Existing progress keys and module URLs remain unchanged.
- New practice cards have visible archetype, difficulty, objective, generated prompt and KaTeX math display, hints, labeled steps and exact answer. The original collapsible card interaction and gold palette remain.

## Regression and mathematical validation

Run from the package root:

```sh
npm run test:intelligent
npm run test:generators
npm run test:math-prose
node scripts/verify-unit16.mjs
node scripts/verify-offline.mjs
python3 scripts/verify-surface-area.py
```

Observed in this environment:

- **PASS** 5,000 sequential generated prototype instances (1,000 per section), all 25 archetypes exercised and no consecutive archetype repeated. Distinct prompt/display/answer combinations by section: 12.5 = 945; 13.3 = 142; 14.7 = 976; 15.2 = 262; 16.3 = 597. Some individual families intentionally have small finite parameter ranges; this engine does not claim literally unlimited unique formulas.
- **PASS** separate Python/SymPy checks for every one of 5,000 instances, including symbolic arc-length identities, independent 2D gradients/Hessian determinants, curve intersection geometry, exact double-integral formulas, region bounds, and loop circulation.
- **PASS** 33,600 legacy generator instances over all 168 original IDs; 21,800 existing mathematical invariant checks.
- **PASS** 33 unique lesson routes, 168 legacy IDs plus five new cards (173 total), Unit 16 continuity, progress key presence, math-prose regression, and offline generator transpilation.
- **PASS** preservation comparison: 101 of 109 original ZIP files byte-for-byte identical; all 109 retained. Only `components/practice-set.tsx`, `lib/content.ts`, `lib/practice-generators.ts`, `package.json`, `scripts/verify-generators.mts`, `scripts/verify-offline.mjs`, `scripts/verify-unit16.mjs`, and `tsconfig.generators.json` edited. The coordinate lab's SHA256 matches the supplied beta.10 ZIP.

## Release blockers and scope boundaries

- **Not production-build validated.** npm dependency installation received HTTP 403 (`packagefeedproxy.microsoft.io`); `npm run typecheck` cannot resolve Next/React/KaTeX packages, and `npm run build` stops because `next` is unavailable. No actual lesson browser rendering or interaction screenshot was completed. The structural TeX checks do not substitute for a KaTeX runtime render check.
- Several old beta.8 scripts hard-code obsolete 28-lesson/128-generator counts and a stale coordinate-lab SHA and therefore do not apply unchanged to beta.10. The current 33/168 baseline is checked by `verify-unit16.mjs`, `verify-offline.mjs` and the alpha tests.
- The 168 existing generators are **not** migrated to multi-archetype selection. Five additional challenge cards are implemented as the alpha architecture pilot; course-wide integration is a later milestone.
- No guarantee is made that each prototype produces unbounded structurally distinct types: the five defined archetypes per section cycle while parameters vary.

## Suggested production gate (not yet passed)

In a dependency-enabled environment, run `npm ci` or `npm install`, `npm run typecheck`, `npm run build`, `npm run test:intelligent`, `npm run test:generators`, `npm run test:math-prose`, and browser QA of five new practice cards across desktop/mobile. Check KaTeX for every archetype, saved progress and return navigation before considering a separate deployment decision.
