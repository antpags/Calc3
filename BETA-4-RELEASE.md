# Calculus III / Multivariable Calculus — v1.3.0-beta.4 development handoff

Status: **Development only; NOT deployed.** Based directly on `Multivariable-Calculus-v1.3.0-beta.3-consolidated-patched.zip`. The protected v1.2.0 baseline and prior v1.3.0 packages are not overwritten. No GitHub or Vercel changes were made.

## New

- Section 15.6 / module 25, `/learn/triple-integrals`, from harmonized Unit 15 student and teacher editions; it appears automatically in the course map, static routing, search, neighboring-lesson navigation and completion tracking.
- 9 step-reveal worked examples with exact results (7 based on key/guided prompts, 2 explicitly identified extensions), and matching SVG solid diagrams.
- 2 interactive SVG visual labs: Riemann Box Explorer and Six Orders, One Solid; both use accessible labeled controls and live formulas and measurements.
- 9 seed-driven, exact, typed practice generators (`ti-1` through `ti-9`), with computed steps and hint/reveal/refresh behavior through the unchanged practice component.
- 25 lessons, 104 generators total (the 24 lessons / 95 generators from beta.3 remain intact).
- `docs/SECTION-15.6-ALIGNMENT.md` documents source mapping and mathematics.

## QA

Run `node scripts/verify-offline.mjs` (104 × 200 seeded samples; 45 × 200 mathematical invariant checks), `node scripts/verify-surface-structure.mjs` (catalog, routes, connections, IDs), `python3 scripts/verify-triple-math.py`, `python3 scripts/verify-triple-regression.py` and the standard `npm run typecheck`, `npm run lint`, `npm run build`, plus actual browser tests in an environment with dependencies. The older `scripts/verify-surface-structure.mjs` is extended to assert the new total without removing prior surface-area checks.

## Required before deployment

Full `npm install`, `npm run typecheck`, `npm run lint`, `npm run build`, and browser-width interaction checks (sliders, six-order tabs, math display, diagrams, lesson navigation, practice cards, completion and restored localStorage) must pass. Production-build and browser results are **not certified** by the offline checks. Do not publish this ZIP to the protected production branch without independent review.
