# Calculus III / Multivariable Calculus — v1.3.0-beta.3 development handoff

Scope: additive Section **15.5: Surface Area** on the **v1.3.0-beta.2 QA-patched** development source. This archive does not include, replace, modify, or deploy the protected v1.2.0 baseline. GitHub and the live Vercel site have not been changed.

## Delivered

- 24 lesson modules; 95 distinct infinite-practice generator families (87 preexisting, 8 new).
- `/learn/surface-area`, chapter/section navigation, search indexing, completion and adjacent navigation through existing data-driven catalog.
- Seven worked examples with exact step-by-step solutions, reveal controls, and new SVG projection schematics. Four align to the source teacher key, and three are labeled website extensions.
- Two native, interactive visual tools: Projection & Tilt Explorer (xy/xz/yz selector, two slope controls, projected width/height, SVG and live exact tilt formula) and Curved Surface & Polar Area Explorer (paraboloid coefficient/radius sliders, polar integral and numeric area comparison).
- Eight seeded, parameterized practice families `sa-1` through `sa-8` covering rectangular slopes, first-octant plane triangles, alternate projections, saddle and paraboloid surfaces over disks, cones over annuli, and surface-to-shadow ratio.
- Independent tests `scripts/verify-surface-area.py`, `scripts/verify-surface-structure.mjs`; augmented generator invariant and syntax tests. No prior lesson slugs, practice IDs, localStorage keys, Desmos embed code, KaTeX code or previous generator function bodies changed.

## Verification on this runner

- `npm run test:generators`: **PASS** — 19,000 generated problem instances across 95 families; 7,200 mathematical checks across 36 additive families.
- `node scripts/verify-offline.mjs`: **PASS** — same generator math tests plus TS/TSX syntax transpilation of existing and new module/component entry points.
- `python3 scripts/verify-surface-area.py`: **PASS** — seven exact worked-example results and 40 symbolic radial integral identities.
- `node scripts/verify-surface-structure.mjs`: **PASS** — 24 distinct modules, all 95 generated practice IDs linked, 24 unique routes/numbers, zero broken connections, new route indexed in search.
- Dependency install: **BLOCKED** — npm proxy returned 403 fetching `@types/node`; `npm ci` is not possible without a lockfile (unchanged source characteristic).
- `npm run typecheck`: **BLOCKED / NOT PASSED** — missing React/Next/other modules' types.
- `npm run build`: **BLOCKED / NOT PASSED** — Next.js not installed (`next: command not found`).
- End-to-end full-page browser and visual testing: **NOT RUN** on this runner (no full production build or Chromium).

The last three are outstanding release checks, not failures established in the app's source code. Successful beta.2 build on another environment does not by itself validate beta.3. In an environment with working npm access, run `npm install`, `npm run typecheck`, `npm run test:generators`, `node scripts/verify-surface-structure.mjs`, `python3 scripts/verify-surface-area.py`, `npm run build`; then browser-test `/learn/surface-area` at mobile/tablet/desktop sizes, KaTeX, the two new explorers, all seven example steps, eight cards (seed/hint/answer/new problem/completion), search/navigation/Desmos/progress persistence, and old 15.2/15.3 interactions.

The previous QA-patched beta.2 archive is kept separately and unchanged for rollback. To remove the additive lesson from this beta.3 tree, reverse the imports/registration in `lib/content.ts` and `app/learn/[slug]/page.tsx`, remove `lib/unit15-surface-area.ts`, `components/surface-area-explorers.tsx`, and the eight `sa-` generator/test cases. Do not modify the baseline.
