# Calculus III — Section 15.2 development release

Status: **Unreleased, not deployed.** This archive is based on the protected v1.2.0 site snapshot. It is not a replacement for the current Vercel deployment.

## Included

- A 22nd lesson at `/learn/double-integrals-general-regions`, numbered 22 / Section 15.2, built from the Unit 15 harmonized student notes and teacher answer key.
- The lesson includes Type I/II and order-selection concepts, 7 progressively revealed worked examples, 6 new infinitely varied and code-computed practice families, and an interactive SVG lab for vertical vs. horizontal slices of the same region.
- Six new generator IDs: `gr-1`, `gr-2`, `gr-3`, `gr-4`, `gr-5`, `gr-6`; 73 original generator IDs and their implementations remain intact.
- The lesson autoappears in the course map, navigation, search, static route list and adjacent links through the unchanged shared catalog architecture.
- `docs/HARMONIZED-LESSON-STANDARD.md` documents the reproducible integration workflow and content-source mapping.

## Protection

- v1.2.0 original ZIP was not modified. Existing 21 module IDs/slugs/numbers and 73 generator IDs remain intact.
- Existing progress storage keys and data schema, KaTeX, Desmos integrations, and styling remain unchanged.
- No GitHub, Vercel, or other deployed website modifications have been made.

## Checks run

- `node scripts/verify-offline.mjs` **passed**: 15,800 generated problems from 79 families, including 4,000 parameter invariants across 20 recently added families. It also transpiled the changed TS/TSX entry points to catch syntax errors.
- Original generator function block compared byte-for-byte with original v1.2.0 source after removing only the six additive families: **identical**.
- Full `npm install`, `npm run typecheck`, `npm run test:generators`, `npm run build` and browser/mobile visual validation are **not yet complete**. Package installation was blocked by HTTP 403 from both internal npm proxy and public registry for `@types/node`.

## Before any future deployment

1. Install dependencies on a runner with npm registry access.
2. Run `npm run typecheck`, `npm run test:generators`, `npm run build`; inspect `/learn/double-integrals-general-regions` in browser and confirm no KaTeX error markers or overflow.
3. Test vertical/horizontal slicing and range controls, generated problem refresh, hints and steps, existing Desmos embeds, old lesson URLs and restored local student progress.
4. Review and approve the release separately; do not treat this development ZIP as already published.
