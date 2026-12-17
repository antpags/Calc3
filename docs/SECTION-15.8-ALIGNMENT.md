# Section 15.8 — Harmonized source alignment and independent math check

**Development version:** `1.3.0-beta.7`; not deployed. **Canonical reference:** `Calculus_III_Units_12-15_Harmonized_Comprehensive_Library.zip`, Unit 15 / `02_LaTeX_Reference_Library`, specifically `Stewart_15.7-15.8_Cylindrical_Spherical_Student_Notesheet.tex` and `Stewart_15.7-15.8_Cylindrical_Spherical_Answer_Key.tex`; PDF versions cross-checked. Section 15.8 appears on pages 5–7, with the joint coordinate comparison on page 8.

## Coverage of the source

- Page 5: learning targets; coordinates x=ρ sinφ cosθ, y=ρ sinφ sinθ, z=ρ cosφ; r=ρ sinφ; *Stewart's φ is measured downward from +z*; wedge volume element `ρ² sinφ dρ dφ dθ`. Mapped to objectives, key ideas, and Spherical Angle & Coordinate Explorer.
- Page 6: fixed-ρ sphere, fixed-θ half-plane, fixed-φ cone; sphere and shifted-sphere equations; theta → phi → rho bounds; volume of a ball; spherical shell above a cone (teacher-key bounds 1≤ρ≤3, φ≤π/4). Mapped to key ideas, worked examples 1–2, practice families sp-1/sp-3.
- Page 7: shifted sphere x²+y²+z²=4z above z=√(x²+y²) with volume 8π; upper hemisphere first moment πa⁴/4; below-cone geometry; radial integrand; odd-x cancellation. Mapped to worked examples 3–6, 8 and practice sp-2/sp-4/sp-5/sp-6/sp-8.
- Page 8: first-octant shell; Cartesian/cylindrical/spherical coordinate choice; transformed x²+y²+2z²=ρ²(1+cos²φ); interpretation of cone angles; missing sinφ error. Mapped to worked examples 7–8, key ideas, and sp-7.

Each example uses web-specific step-by-step presentation; material computed beyond a teacher-key setup is identified as a *website extension*. The component diagrams are original responsive, labeled SVG/React geometry and have no dependencies on external visual services.

## Mathematical identities and generator checks

With R>0, 0<a<b and k>0, generator output is computed from:

1. `sp-1` full ball: `V=(4π/3)R³`.
2. `sp-2` upper hemisphere: `V=(2π/3)R³`.
3. `sp-3` shell above φ=π/4: `V=(2π/3)(b³−a³)(1−1/√2)`.
4. `sp-4` inside ρ=2a cosφ, above φ=π/4: `V=πa³` (a=2 gives the teacher-key 8π).
5. `sp-5` upper hemisphere first moment: `∭z dV=πR⁴/4`.
6. `sp-6` centered ball radial moment: `∭ρ² dV=4πR⁵/5`.
7. `sp-7` first-octant spherical shell: `V=(π/6)(b³−a³)`.
8. `sp-8` `∭kx dV=0` over a centered ball by reflection and azimuth cancellation.

`node scripts/verify-spherical.mjs` checks 500 seeds per generator and 32 independent 3D midpoint-quadrature comparisons. `scripts/verify-generators.mts` includes the eight new families and algebraic invariants. The Spherical Volume Explorer computes the selected spherical-sector exact volume and midpoint φ-approximation using `ρ² sinφ`. It distinguishes the first-octant θ restriction from a meridian slice.

## Preservation

The lesson is additive, `/learn/triple-integrals-spherical-coordinates`, number 27, after Section 15.7, with eight new practice IDs `sp-1`–`sp-8`. Previous 26 lesson numbers/slugs and 112 generator IDs/implementations, localStorage storage keys and data schema, styling, earlier explorers, the Section 15.6 Triple Integral Coordinate Lab (SHA-256 `f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d`), and all prior route slugs are unchanged. No deployment or source control changes.

**Remaining verification:** npm registry requests are HTTP 403, preventing dependency installation, `npm run typecheck`, production Next.js build and browser visual testing. Offline regressions and formula checks do not certify rendering, mobile layout or interactive browser behavior.
