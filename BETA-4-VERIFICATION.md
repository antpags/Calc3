# Calculus III beta.4 verification — Section 15.6

**Status:** Development package with offline mathematical and structural checks passed; full Next.js production/browser certification blocked by dependency installation failure.

**Source:** `Multivariable-Calculus-v1.3.0-beta.3-consolidated-patched.zip` (55 files), unchanged as an archived source. Instructional reference: Harmonized Comprehensive Library / Unit 15 student and teacher edition for Stewart 15.5–15.6, pp. 4–8.

## Passed

- `node scripts/verify-offline.mjs`: 20,800 seeded instances × 104 distinct generators; 9,000 invariant verifications × 45 recently added families; syntax transpilation for edited/new TS/TSX entrypoints.
- `node scripts/verify-surface-structure.mjs`: 25 unique lesson routes and module numbers; 104 unique generator IDs; complete practice registration; valid connections and search entries; previous Surface Area module remains number 24; Triple Integrals is new number 25.
- `python3 scripts/verify-triple-regression.py`: original 95 generator implementations unchanged; old curriculum definitions byte-identical; original progress-provider, practice component, CSS, layout, region/polar/surface labs remain byte-identical. Existing progress storage keys and schema untouched.
- `python3 scripts/verify-triple-math.py`: 9 independently evaluated, exact worked answers from source teacher key/website extensions, plus all six symbolic tetrahedron integration orders, passed.
- Source teacher-key PDF page 6 rendered and inspected to confirm tetrahedron order descriptions and bounds.
- New practice families `ti-1` through `ti-9` compute parameters, solutions, and steps from each seed, using the unchanged practice interface.
- Native graphics are dependency-free SVG React components built into the existing black/gold lesson layout. Static checks confirm both explorers are referenced by the Section 15.6 route and that its 9 worked examples have diagrams.

## Pending / environment blocked

- `npm install` from public registry and default enterprise package feed: both rejected by **HTTP 403** retrieving `@types/node`.
- `npm run typecheck`: cannot complete because dependencies (`next`, React/JSX types, etc.) are absent. Its missing-module errors do not establish whether project types pass or fail in a properly provisioned environment.
- `npm run lint`, `npm run build`: not successfully executed without dependencies; not certified.
- Visual/browser acceptance testing on mobile/tablet/desktop, six order controls, cell partition sliders, refresh/reveal states, math overflow, old Desmos labs and localStorage restoration: not certified because no running Next.js server/browser was available.

No GitHub changes, Vercel deployments, or modifications to the protected v1.2.0 baseline. Do not treat this release as production-ready until pending checks pass.
