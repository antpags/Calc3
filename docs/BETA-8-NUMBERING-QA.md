# v1.3.0-beta.8 canonical Section 15.10 patch — QA record

Source: original `Multivariable-Calculus-Section-15.9-Change-of-Variables-v1.3.0-beta.8.zip`, reconciled against `Calculus_III_Units_12-15_Harmonized_Comprehensive_Library.zip` (Nov 20, 2026). These are separate development inputs; the protected v1.2.0 baseline was not written or deployed.

## Scope and compatibility

- Unit 15 canonical sections: 15.1, 15.2, 15.3, 15.5, 15.6, 15.7, 15.8, **15.10**. Sections 15.4 and 15.9 are intentionally out of scope in the canonical notesheets.
- The only functional code changes are the Change of Variables section metadata and its two section-dependent Jacobian lab rendering guards. Practice generator math, IDs, initial seeds, navigation slugs, and progress state/storage remain unchanged.
- Route: `/learn/change-of-variables-multiple-integrals`; module 28; eight worked examples; eight `cv-*` families; course total 28 modules, 128 generators. No redirect required.

## Offline checks executed — passed

- `node scripts/verify-canonical-numbering.mjs`: section crosswalk, intentional gaps, catalog/search, slug, two Jacobian guards and localStorage contract.
- `python3 scripts/verify-beta8-preservation.py <original-beta8.zip>`: all 82 input files accounted for; two documentation filenames intentionally updated; byte comparisons confirm existing instructional sources, styles, lab HTML, generator implementations and unchanged route portions.
- `node scripts/verify-change-variables.mjs`: 4,000 generated Change of Variables cases, 48 independent midpoint quadratures and three numerical Jacobians.
- `node scripts/verify-offline.mjs`: 25,600 generations over 128 practice families, 13,800 mathematical validations over 69 expansion families, TS/TSX syntax transpilation.
- `node scripts/verify-coordinate-lab.mjs`: original coordinate lab unchanged (SHA-256 `f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d`).
- `node scripts/verify-cylindrical.mjs`: 4,000 cylindrical instances; structural checks.
- `node scripts/verify-spherical.mjs`: 4,000 spherical instances and 32 numerical quadratures.
- `node scripts/verify-surface-structure.mjs`: 28 routes and 128 generators, all relationships resolve.
- `python3 scripts/verify-surface-area.py`, `python3 scripts/verify-polar-geometry.py`, `python3 scripts/verify-polar-math.py`, `python3 scripts/verify-triple-math.py`: passed independent geometry and mathematical checks.

## Uncompleted or historical checks

- `npm install --registry=https://registry.npmjs.org/` returned HTTP **403 Forbidden** for `@types/node`; app dependencies were not installed. Thus a full Next.js production build, application TypeScript typecheck, lint, React/Next rendering tests, and browser/mobile visual testing **were not performed**. Successful offline checks do not certify deployment readiness.
- The historical `scripts/verify-triple-regression.py` compares against an earlier beta.3 content layout and fails its `legacy lesson content` assertion when applied directly to beta.8. It is superseded here by `scripts/verify-beta8-preservation.py` using the *actual unmodified beta.8 package* as the regression reference. The historical script is retained unchanged, and its failure must not be reported as a pass.

GitHub, Vercel, and the v1.2.0 baseline were not modified. The delivered ZIP is a standalone development archive, not a production deployment.
