# Calculus III — Section 15.10 corrected development package

Version **1.3.0-beta.8** — harmonized numbering correction to existing source-only development release, **not deployed**.

## New

- Route: `/learn/change-of-variables-multiple-integrals`; module **28** after Section 15.8.
- **Eight** original, stepwise worked examples, with clear teacher-key alignment and explicitly labeled website extensions.
- **Eight** seeded infinite-practice families (`cv-1`…`cv-8`) with derived exact answers, three or more solution steps, and maintained previous seed functions.
- Responsive black-and-gold SVG/React interactive labs: a Jacobian Grid Transformer for 2×2 maps and area/orientation, and a Curved-Region Substitution Explorer for `u=xy, v=y/x` with independent 2D midpoint Riemann approximations.
- Integration into the existing route, search, course map, adjacent-lesson navigation, progress completion and practice UI. Current totals: **28 lessons, 128 practice generators**.

## Existing systems preserved

All 27 beta.7 modules, all 120 earlier generators, original interactive labs including Triple Integral Coordinate Lab (SHA-256 `f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d`), old lesson slugs, and persistent progress storage keys. No GitHub, Vercel, or protected v1.2.0 baseline changes.

## Source detail

The website now uses **Stewart Section 15.10** exactly as specified by the canonical harmonized student notes and teacher key. Section 15.9 is intentionally not covered by that reference library. The lesson retains its original URL, module number 28, eight practice identifiers `cv-1`–`cv-8`, and existing saved progress. See `docs/SECTION-15.10-ALIGNMENT.md`.

## Local verification

- `node scripts/verify-offline.mjs` — 25,600 generated examples, 13,800 additional validations, syntax checks.
- `node scripts/verify-change-variables.mjs` — 4,000 generator-specific cases, 48 independent midpoint quadratures, 3 numerical determinants, source wiring and lab hash.
- `node scripts/verify-spherical.mjs`, `node scripts/verify-cylindrical.mjs`, `node scripts/verify-surface-structure.mjs` — earlier content regression checks updated for additive module/family counts.
- `node scripts/verify-coordinate-lab.mjs` — baseline lab integrity.

**Not verified:** Next.js production build, full application TypeScript verification, browser functionality, and responsive visual QA. npm package access is blocked (HTTP 403 at the configured package proxy). Do not mistake static/source verification for deployment readiness.
