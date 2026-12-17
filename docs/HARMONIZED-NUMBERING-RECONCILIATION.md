# Canonical curriculum numbering reconciliation — v1.3.0-beta.8

## Authority

`Calculus_III_Units_12-15_Harmonized_Comprehensive_Library.zip` is the only reference for displayed Stewart sections. Its collection README (`00_Collection_Index_and_Verification/README_Calculus_III_Units_12-15_Harmonized_Comprehensive_Library.md`) and Unit 15 student and teacher source files explicitly use **Stewart 15.10** for **Change of Variables in Multiple Integrals**. The collection calls **15.4 and 15.9 intentionally outside standardized coverage**, not aliases for change of variables. No empty lesson or route is created for these section gaps.

## Unit 15 course-map crosswalk

| Website lesson | Canonical section |
| --- | --- |
| Double Integrals over Rectangles | 15.1 |
| Double Integrals over General Regions | 15.2 |
| Double Integrals in Polar Coordinates | 15.3 |
| Surface Area | 15.5 |
| Triple Integrals | 15.6 |
| Triple Integrals in Cylindrical Coordinates | 15.7 |
| Triple Integrals in Spherical Coordinates | 15.8 |
| Change of Variables in Multiple Integrals | **15.10** (formerly shown as 15.9 in website beta.8) |

## Narrow patch — what changes

- Displayed `section` for `changeVariablesModule`: `15.9` → `15.10`. Home course map, sidebar, breadcrumb and search inherit their section labels from the common module record, so no independent routing migration is needed.
- The two `Section 15.9` render guards in `app/learn/[slug]/page.tsx` for the Jacobian anchor and the two explorers now use `15.10`; otherwise the labs would disappear after changing the module metadata.
- Current release and source-alignment docs and automated checks now use the canonical reference; legacy historical beta docs are retained as historical records. No lesson order, title, content, theme or generator mathematics changes.

## Compatibility guarantee (scope of this change)

- Keep `/learn/change-of-variables-multiple-integrals`, `slug: change-of-variables-multiple-integrals`, and module `number: 28` unchanged. Other slugs and routes stay exactly the same; no redirects required.
- Keep all 128 practice IDs including `cv-1`…`cv-8`, seed algorithms, answer computation and lesson content intact.
- Keep `multivariable-calculus-progress-v1`, legacy `golden-gradient-progress-v1`, and JSON fields `completedModules`/`completedProblems`; no data migration or reset is needed because storage uses slugs and practice IDs, not section labels.
- Keep existing labs, their anchors, the Triple Integral Coordinate Lab HTML, styling, and dependencies untouched. This package does **not** modify the v1.2.0 release archive, any GitHub repository, or any Vercel project.

## Verification

Run `node scripts/verify-canonical-numbering.mjs` for section-map, source-condition, progress and state compatibility checks, then all retained offline regression suites. A production `npm run typecheck` / `npm run build` and browser functional/visual test are independent release gates, not implied by successful offline checks. Full mathematical correspondence is recorded in `SECTION-15.10-ALIGNMENT.md`.
