# Section 15.6 — Original Triple Integral Coordinate Lab integration (v1.3.0-beta.5)

**Status: development source only, not deployed.** Based on the complete v1.3.0-beta.4 Section 15.6 source package. The v1.2.0 protected baseline, v1.3.0-beta.3, and v1.3.0-beta.4 archives were not changed.

## Where it appears

At `/learn/triple-integrals`, a new **Coordinate lab** anchor in the in-page navigation reaches the section **One solid. Three coordinate systems.**, immediately after the existing Riemann Box Explorer and Six Orders, One Solid explorers and before the core ideas. A second link opens the full lab in a new browser tab for a larger workspace.

## Preservation / implementation

- `public/labs/triple_integral_coordinate_lab_calc3_theme.html` is an **unchanged byte-for-byte copy** of the original supplied standalone lab (SHA-256 `f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d`).
- `components/triple-integral-coordinate-lab.tsx` displays it inside a border-framed same-origin iframe. This retains its own stylesheet, MathJax configuration, ES module import map, Three.js, OrbitControls, 3D rendering, integral expressions, region/integrand presets, exact and numerical evaluation, and coordinate comparisons without global CSS/React conflicts.
- The iframe uses `ResizeObserver` to follow the rendered lab's height so the content is not clipped on desktop or mobile; it is lazy-loaded when approached. Its own tab route is `/labs/triple_integral_coordinate_lab_calc3_theme.html`.
- New code is additive: the older two Section 15.6 explorers, nine worked examples, nine practice generators, all other modules, and existing browser localStorage/progress keys remain as in beta.4. No third-party npm dependencies were added.
- The lab requires a network connection to jsDelivr for **Three.js 0.187.0** and **MathJax 4**, plus an available WebGL context. If a school network filters CDNs, the standalone lab will not fully operate; no offline bundle is claimed.

## Verification run

- 20,800 generator instances across 104 generators and 9,000 mathematical invariant cases: PASS (`node scripts/verify-offline.mjs`).
- 25 route modules, 104 practice families and connections: PASS (`node scripts/verify-surface-structure.mjs`).
- Nine exact Section 15.6 solutions and all six tetrahedron order results: PASS (`python3 scripts/verify-triple-math.py`).
- All 95 prior generator implementations, legacy content and progress infrastructure: PASS against beta.3 (`python3 scripts/verify-triple-regression.py <beta.3.zip>`).
- Existing surface-area, polar mathematics and geometry Python checks: PASS.
- Original lab byte equality, JavaScript syntax, and coordinate applet control IDs: PASS (`node scripts/verify-coordinate-lab.mjs`).
- Only three existing files differ from beta.4: `app/learn/[slug]/page.tsx`, `README.md` and `package.json` (version bump to beta.5). Added files: this documentation, the original HTML, the React wrapper, and the integration verification script.

## Still required before production use

`npm install`, `npm run typecheck`, `npm run lint`, `npm run build` and physical browser testing at desktop/tablet/mobile sizes are **not certified**. Both enterprise and public npm registries returned HTTP 403 for `@types/node` in this execution environment. A full browser/WebGL environment was not available. Validate lab input changes, 3D rotation/zoom, MathJax rendering, iframe resizing, scrolling, page navigation and legacy progress persistence in a browser connected to the CDNs before deployment. **No GitHub or Vercel changes were made.**
