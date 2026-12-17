# Website Section 15.10 — Change of Variables: canonical source alignment

Release `1.3.0-beta.8` is additive to beta.7 and not deployed.

## Numbering convention

The website lists **15.8 Triple Integrals in Spherical Coordinates** and then **15.10 Change of Variables in Multiple Integrals**, matching the harmonized source library. **Section 15.9 is intentionally outside the standardized reference coverage**, as is Section 15.4; this numbering gap is not a missing website module or a cue to relabel an adjacent lesson. The student notes and teacher key for Section 15.10 are `02_LaTeX_Reference_Library/01_Student_Notesheets/Stewart_15.10_Change_of_Variables_in_Multiple_Integrals_Student.tex` and `02_LaTeX_Reference_Library/02_Teacher_Answer_Keys/Stewart_15.10_Change_of_Variables_in_Multiple_Integrals_Teacher_Key.tex` in `Calculus_III_Units_12-15_Harmonized_Comprehensive_Library.zip`.

The public lesson path `/learn/change-of-variables-multiple-integrals` is unchanged; its `slug`, lesson number 28, `cv-1` through `cv-8` practice IDs, localStorage progress keys, and state shape remain stable. Only section-facing metadata, section-based UI conditionals, and current-release documentation change.

## Lesson correspondence

- Source page 1: transformation T, source/image region, 2×2 derivative matrix and absolute determinant → objectives, key ideas, live affine-grid transformer.
- Source page 2: change-of-variables theorem, five-step workflow, polar Jacobian → formula, conceptual checks, polar radial moment.
- Source page 3: parallelogram x−y and x+y, answer 1/2; affine map x=3u+v, y=u+2v, answer 50 → worked examples 1–2 and generator families cv-1/2.
- Source page 4: nonlinear u=xy, v=y/x, first quadrant, answer 1; x²−y² and xy inverse Jacobian → worked examples 3–4 and generator families cv-3/4; curved-region explorer maps the *same exact* boundaries.
- Source page 5: choose boundary families, elliptical scaling, inverse versus forward Jacobian, error diagnosis → key ideas, elliptical website extension cv-5.
- Source page 6: 3×3 theorem and links to polar, cylindrical, spherical determinants → key ideas, coordinate lab cross-reference.
- Source page 7: affine unit cube, det=2 and moment=6; guided box, det=6, volume=36 and moment=72 → worked examples 7–8 and generators cv-7/8.
- Source page 8: mixed practice, singular transformation, one-to-one conditions → audit checklist and generator variety.

Website extensions are labeled in the worked-example title. This module retains mathematical notation and the black-and-gold styling of the earlier website, with original SVG visualizations and existing KaTeX rendering.

## Mathematical identities for new generators

1. `cv-1`: for u=x−y∈[0,A], v=x+y∈[C,C+B], ∫∫ (x−y)dA = A²B/4.
2. `cv-2`: for x=3u+v, y=u+2v on [0,U]×[0,V], ∫∫ (x+y)dA = (5/2)(4U²V+3UV²).
3. `cv-3`: for u=xy∈[a,b], v=y/x∈[1,k] in the first quadrant, ∫∫ x²dA = (b²−a²)(k−1)/(4k).
4. `cv-4`: for u=x²−y²∈[a,b], v=xy∈[c,d] in the first quadrant, ∫∫ 2(x²+y²)dA = (b−a)(d−c).
5. `cv-5`: an ellipse with semiaxes a,b has area πab.
6. `cv-6`: for a disk of radius R, ∫∫(x²+y²)dA = πR⁴/2.
7. `cv-7`: for the image of [0,L]³ under x=u+v, y=v+w, z=u+w, ∫∫∫(x+y+z)dV=6L⁴.
8. `cv-8`: for the image of [0,U]×[0,V]×[0,W] under x=u+2v,y=3v,z=2w−u, ∫∫∫z dV = 6UVW(W−U/2).

For cv-3, the source teacher example is a=1,b=3,k=2, giving 1. For cv-7, L=1 gives 6; for cv-8, U=2,V=1,W=3 gives 72. Numerical tests are separate midpoint quadratures of transformed expressions, not a restatement of the generator code.

## Preservation

The protected v1.2.0 baseline is not opened for writing. The original beta.7 ZIP is read-only; all 77 beta.7 entries remain in the new standalone root ZIP. The original HTML coordinate lab remains SHA-256 `f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d`. Progress storage keys, existing IDs and lesson slugs, old lesson modules, old visualizations, and existing styling are not modified. Appending a new module leaves existing progress records valid.

## Verification boundary

`node scripts/verify-change-variables.mjs` checks the module, source wiring, syntax, 4,000 generated problems, 48 independent midpoint quadratures, 3 finite-difference determinants and lab SHA. The general offline generator suite covers 25,600 instances across 128 families. A complete `next build`, strict application typecheck and interactive browser testing still need an environment able to install the Next.js dependency tree; the current npm proxy rejects downloads with HTTP 403.
