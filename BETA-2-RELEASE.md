# Calculus III — Section 15.3 development release

Version: **1.3.0-beta.2** | Status: **development only; not deployed**

This is a standalone project-root ZIP descended from `Multivariable-Calculus-Section-15.2-development-v1.3.0-beta.1.zip`, which in turn was based on the protected v1.2.0 master ZIP. Neither source archive, GitHub, Vercel, nor the deployed site was changed.

## Included

- A **23rd lesson**, Section 15.3, `/learn/double-integrals-polar-coordinates` (`lib/unit15-polar.ts`). Seven original, stepwise worked examples, each with an original SVG domain diagram; core polar coordinate review, exact polar area element, area/volume/average value, offset circles, symmetry, and bounds.
- Three responsive SVG/React interactions in `components/polar-explorers.tsx`: Polar Region Explorer (radial/angle sliders, region shading and computed area), Polar Area Element Explorer (sector, exact area, first-order approximation, error), Cartesian-to-Polar Converter (disk, annulus, upper semicircle, offset disk; editable size).
- Eight new seeded practice generator families, IDs `pc-1`…`pc-8`, each with parameterized statement, mathematically calculated answer, hint and multi-step solution.
- Shared navigation, lesson pages, homepage, adjacent links, progress completion and practice reuse the previous architecture. Existing styling, KaTeX, Desmos and current storage keys are unchanged.

## Verification completed

- `npm run test:generators`: **passed**; 17,400 samples from **87** generator families (200 seeds each). This includes 5,600 mathematical invariant checks for 28 newer families, including Section 15.3.
- `node scripts/verify-offline.mjs`: **passed** generator tests and syntax transpilation of both lesson and explorer components plus shared entry points.
- `python3 scripts/verify-polar-math.py`: **passed** all 7 exact worked-example results, average-value reference and polar-cell formula against SymPy.
- `python3 scripts/verify-polar-geometry.py`: **passed** polygon-area comparisons for the region controller, annular-sector exact/approximate area and four converter shape families against analytic areas.
- ZIP contents compared to beta.1: every previous source file retained, only 7 existing files extended; the original 79 generator bodies, 79 IDs, progress provider and rendering infrastructure are unchanged.

## Verification not completed

- `npm install` failed with **HTTP 403 for @types/node** from both the sandbox package proxy and public npm registry. Consequently `npm run typecheck` cannot resolve Next/React types, and `npm run build` stops because Next.js is not installed. These are **blocked, not passed**.
- No actual browser, mobile-width, screen-reader, hydration or regression interaction session was possible without dependencies/runtime. Sliders, route links, math rendering and responsive layout passed code-level checks only; browser visual and functional QA is **pending**.

## Before release or deployment

1. On an npm-enabled machine run `npm ci` (or `npm install` if no lockfile), `npm run typecheck`, `npm run test:generators`, `npm run build` and both Python polar verifier scripts (requires SymPy for the math verifier).
2. In a browser inspect the new route at mobile, tablet and desktop widths. Test all 4 sliders in Region Explorer, all 3 sliders and exact/approx calculations in Area Element Explorer, all 4 converter shapes and both size controls, all 7 example diagrams and step reveals, all 8 practice refresh/hint/solution states; check KaTeX overflow and Desmos embeds.
3. Regression-check previous 22 lessons/79 generators, existing URLs, 15.2 slice lab, navigation and restored localStorage progress. Preserve old routes and keys.
4. Review and approve deployment separately. Do not publish the development ZIP directly to the protected production branch without completing these steps.
