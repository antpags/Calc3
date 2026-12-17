# Section 15.7 — Curriculum alignment and mathematical audit

**Release:** v1.3.0-beta.6 (development only)

**Source of truth:** `Calculus_III_Unit_15_Harmonized_Closed_Loop_Library.zip`, especially `Stewart_15.7-15.8_Cylindrical_Spherical_Student_Notesheet.pdf` and `Stewart_15.7-15.8_Cylindrical_Spherical_Answer_Key.pdf`, pages 1–4. The library's `Section_15.7-15.8` shared master and standalone LaTeX corroborate the source material. Section 15.8 occupies pages 5–8 and is deliberately reserved for a later lesson.

## Content correspondence

- Page 1: cylindrical dictionary, quadrant choice, wedge volume element `dV = r dz dr dθ` and its nonnegotiable Jacobian.
- Page 2: angle → radius → height workflow; plane/paraboloid volume `8π`; guided downward-paraboloid volume `81π/2`.
- Page 3: radial cylinder integral `24π`; reflection symmetry integral zero; mass with density `kz` equals `64πk/3`; guided cylindrical setups.
- Page 4: full disks, annuli, quadrants and offset disks; common cone, paraboloid, cylinder, and sphere boundaries; first-octant cylinder volume `24π`; missing Jacobian diagnosis.

The new lesson has eight stepwise worked/illustrative examples and eight seeded, parameterized practice families. These are *web representations or extensions* of the key, not reproductions of its page design. Website extensions are identified where they go beyond the teacher-key's primary example.

## Derived identities used in generators

Let R>0, H>0 and k>0. All integrals include cylindrical Jacobian r.

1. Between `z=r²` and `z=R²`: `V = 2π∫₀ᴿ(R²-r²)r dr = πR⁴/2`.
2. Between `z=0` and `z=R²-r²`: same `V = πR⁴/2`.
3. Over a radius-R, height-H cylinder: `∭(x²+y²) dV = (2π)H∫₀ᴿ r³ dr = πHR⁴/2`.
4. Above `z=r²`, below `z=R²`, density `kz`: `m = 2πk ∫₀ᴿ r∫ᵣ²ᴿ² z dz dr = πkR⁶/3`.
5. First-octant radius-R, height-H cylinder: `V = πHR²/4`.
6. Radius-a disk centered at `(a,0)` extruded height H: `V = πa²H`; polar bounds `-π/2≤θ≤π/2`, `0≤r≤2a cosθ`.
7. `xz` and `kxz` integrate to zero over a centered complete vertical cylinder by reflection `x→-x`.
8. Height-H annular cylinder with radii a<b: `V = πH(b²-a²)`.

## Interactive checks

- `CylindricalProjectionExplorer`: disk, first-quadrant disk, annulus, and offset disk. Shows angular/radial/vertical limits and calculated area/volume.
- `ParaboloidFiberExplorer`: meridian cross-section and vertical fiber; exact `πR⁴/2` versus radial midpoint-shell approximation `2π Σ r_mid(R²-r_mid²) Δr`.
- The pre-existing triple-integral coordinate lab remains in 15.6; its HTML SHA-256 is unchanged.

## Scope and compatibility

New lesson: `/learn/triple-integrals-cylindrical-coordinates`, Section 15.7, lesson number 26, in Unit 15 after the existing Section 15.6 lesson. New practice IDs `cy-1`…`cy-8` are disjoint from the 104 originals. Existing localStorage keys, progress schema, component/lesson IDs, 25 existing lessons, all existing generators, black-and-gold styling, and existing 15.6 Lab path are preserved.
