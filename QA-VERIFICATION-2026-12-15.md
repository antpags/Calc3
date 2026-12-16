# Calculus III v1.3.0-beta.2 — verification report

Status: **development only; NOT production build verified or deployment-ready.**
Date of requested verification: 2026-12-15 (authoritative task date).

## Source protection

- Source: `Multivariable-Calculus-Section-15.3-development-v1.3.0-beta.2.zip`.
- SHA-256 of original downloaded source: `4b64a527f51a703d6f59c6447b5838ccd3cd96fd3524727f72a3bea15f408ffd`.
- This is a separate extracted working copy; original ZIP was not modified. The protected v1.2.0 baseline was neither opened for writing nor modified. No GitHub push, commit, or Vercel deployment was attempted.
- Compared with input ZIP: only `components/region-slice-lab.tsx` changed among 47 original files (a test-discovered regression repair). The report is an additional file.

## Fix discovered under Chromium

In Section 15.2's `RegionSliceLab`, the imported math-rendering component was called `Math`, shadowing the JavaScript `Math` global. Switching to horizontal slicing evaluated `Math.sqrt(value)` against the component rather than native Math, throwing `Math.sqrt is not a function` and unmounting the React view. Fixed by aliasing the import to `Formula` and updating its JSX tags. This preserves the public interface and all lesson content, routes, storage keys, and generator logic.

## Re-run checks — passed

- `node scripts/verify-offline.mjs`: 17,400 generated samples across all 87 practice families, including 5,600 mathematical invariants across 28 new families; all newly transpiled TypeScript/TSX entry points passed syntax transpilation.
- `python3 scripts/verify-polar-math.py`: reference results for all seven worked examples, average value, and polar cell identities passed using SymPy.
- `python3 scripts/verify-polar-geometry.py`: region polygon checks, sector area/error, and disk/annulus/semicircle/offset converter checks passed.
- Curriculum structural check: exactly 23 lessons, 87 unique practice generator IDs, distinct lesson slugs, zero unresolved internal connection slugs; seven 15.3 examples and eight 15.3 practice families.
- Isolated **original-source React component** Chromium browser harness: **13 checks passed, 0 failed** at 375, 768, and 1440px. Tested three polar explorers (4+3 sliders, 4 converter shapes and both radii controls), numerical outputs and SVG updates; all seven 15.3 worked example reveal/reset controls and diagrams; all eight 15.3 generator cards, hint/answer/refresh/completion states; module progress persistence/reload; 15.2 horizontal/vertical slice controls and legacy generator card rendering. No client runtime exceptions after the 15.2 repair. Harness viewport had no root horizontal scrollbar at these widths.

## Blocked or incomplete — not passed

- `npm install --no-audit --no-fund --prefer-offline` failed: **HTTP 403** retrieving `@types/node` from the configured npm package proxy. Public registry GET was also blocked by the sandbox.
- `npm run typecheck` failed with missing Next/React/dependency type declarations (because `node_modules` could not be installed). This is **not** a validated typecheck.
- `npm run build` failed with `next: command not found` (exit 127); **no real Next.js production build** was produced or validated.
- The isolated Chromium harness mounted the actual source React component code with installed React 19.2.1 and a local esbuild test bundle, but stubbed KaTeX, icons, and Next routing; it used minimal harness CSS rather than actual Tailwind CSS. Therefore **full-site render/hydration, actual application responsiveness, KaTeX overflow, Desmos embeds, real Next navigation/static routing, accessibility/screen reader, real production bundle behavior and cross-browser compatibility are unverified**. Passing harness checks is not equivalent to passing the full website browser QA.
- The original ZIP did not include `package-lock.json`. Run `npm install` to resolve the pinned/semver dependencies on a runner where registry access works, then run `npm run typecheck`, `npm run test:generators`, and `npm run build` before a separate full-browser test pass. No release or deployment authorization is implied.

## Original baseline remains protected

No changes were made to the protected v1.2.0 snapshot, GitHub repository, live Vercel site, or external deployment configuration. This patched beta.2 archive is strictly a development handoff, not a production-ready build.
