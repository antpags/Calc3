# Section 15.6 – Harmonized source alignment

Instructional source: `Calculus_III_Units_12-15_Harmonized_Comprehensive_Library.zip`, Unit 15, `Stewart_15.5-15.6_Surface_Area_and_Triple_Integrals_Student.pdf` and `Stewart_15.5-15.6_Surface_Area_and_Triple_Integrals_Answer_Key.pdf`, pp. 4–8. The teacher-key arithmetic was independently checked.

This lesson covers rectangular-coordinate triple integrals and no cylindrical/spherical Jacobians. Covered in the student/teacher documents: triple Riemann sum and Fubini on a box (11–13); general solids, their projections and dependency rules (14–15); tetrahedron volume and six integration orders (16–18); average value and density (19); guided problems (20); scope check (21); mixed practice (22); reference recap (23).

Nine progressively revealed worked examples:
1. Teacher key §13: integral of x+2y+z over [0,3]×[0,1]×[0,2] = 21.
2. Teacher key §16: first-octant unit tetrahedron volume = 1/6.
3. Teacher key §17/§20(3): same region with dy dx dz, still 1/6.
4. Teacher key §19: mean of x+y+z on [0,1]×[0,2]×[0,3] = 3.
5. Teacher key §20(1): integral of 2x−y+z on [0,1]×[0,2]×[0,3] = 9.
6. Teacher key §20(4): mean of xyz on unit cube = 1/8.
7. Teacher key §20(2): first-octant plane z=4−x−y bounds.
8. Website extension: mass of a box with density 2+x = 18.
9. Website extension: first x-moment of unit tetrahedron = 1/24.

Nine new independent, seed-driven practice families `ti-1`…`ti-9`: affine box integrals; power products; tetrahedral volume; tetrahedral moment; affine average; linear density mass; reordered integrals; intercept tetrahedra; and centered-box symmetry. The exact answer strings and instructional steps are constructed from each sample's parameters, not substituted from static examples.

Two built-in SVG React labs (black-and-gold styling, no external 3D library) display a selectable Riemann box partition and a tetrahedron sliced in any of six iterated-integral orders. Each has accessible slider controls and an updating exact/rounded volume readout. Worked examples have schematic box/tetrahedron diagrams.

Implementation is additive to the v1.3.0-beta.3 consolidated patched source. Prior lesson slugs, IDs, practice generator source, progress storage schema, CSS, Desmos and earlier interactive components remain unchanged. Version is `1.3.0-beta.4` development only. No live deployment action is included.
