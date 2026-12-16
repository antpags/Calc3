# Section 15.3 harmonized alignment and design decisions

Reference: `Stewart_15.3_Double_Integrals_in_Polar_Coordinates_Student.tex`, `..._Answer_Key.tex` (also checked against the 6-page PDF student edition and teacher key), in the Unit 15 standardized curriculum library. The source materials are read-only and are not packaged or deployed here.

- §1–2 Learning targets/coordinate review → objectives, `keyIdeas[0]`, circle-conversion generator `pc-2`, Cartesian-to-Polar Converter.
- §3 Polar rectangle and area → `keyIdeas[1]`, Polar Area Element Explorer, numeric exact-versus-approximation readout.
- §4–6 Formula, boundary interpretation, reliable setup workflow → `signatureFormula`, `keyIdeas[2..4]`, Polar Region Explorer, generators `pc-1`, `pc-3`.
- §7–9 Radial disk worked example, Cartesian conversion, choice of method → original examples 1, 3, 4; generators `pc-4`, `pc-6`, `pc-7`.
- §10–11 Area and volume, offset circles → original examples 2, 5, 7; generators `pc-5`, `pc-8`; offset-circle converter case.
- §12 Symmetry and average value → original example 6, dedicated average-value concept card; reference comparison to `a²/2`.
- §13–15 Guided and mixed practice/checks/quick reference → eight generated families with hints and multi-step solutions; boundary and Jacobian reminders throughout.

All seven website worked examples are **original variants or new compositions**, not verbatim lifts from the teacher key. Each has a generated SVG region diagram and a complete progressive solution. Answers independently verified with SymPy in `scripts/verify-polar-math.py`. The three explorers are native SVG/React controls (no new Desmos URL invented). Prior Desmos embeds and KaTeX rendering stay unchanged.

The radial-weighted disk, annular sector, semicircle conversion, radial fourth-power, offset disk, odd-symmetry integral, and paraboloid volume correspond respectively to examples 1–7. Region diagrams show the 2D integration domain, not a 3D volume rendering. Numerical geometry tests live in `scripts/verify-polar-geometry.py`.

`pc-1`…`pc-8` are unique, stable IDs; computed answers and steps share the existing seeded `PracticeSet` interface. The original IDs (`73` v1.2.0 + `6` Section 15.2) and original generator function bodies remain byte-for-byte unchanged. The new lesson appends at number 23 with the route `/learn/double-integrals-polar-coordinates`.
