# Section 15.5 — Surface Area: source alignment and implementation

Sources (read-only): `Stewart_15.5-15.6_Surface_Area_and_Triple_Integrals_Student.tex` and `Stewart_15.5-15.6_Surface_Area_and_Triple_Integrals_Answer_Key.tex` from the user's Unit 15 harmonized library, consulted on 2026-12-16. The notes interleave Section 15.5 and Section 15.6; only 15.5 was implemented in this milestone. The key's Section 15.5 examples and exact values were independently checked symbolically.

| Notes/key section | Website mapping |
| --- | --- |
| 1 Learning targets | All seven objectives |
| 2 Projection to surface area; 3 meaning check | Formula, key ideas 1–2, Projection & Tilt Explorer |
| 4 Choose the right projection | Projection concept card; xy/xz/yz selector; generated `sa-3` |
| 5 First-octant plane | Worked example 1; `sa-2` |
| 6 Error checks, 7 rectangular setup | Key ideas 4 and 7, example 2; `sa-1`, `sa-8` |
| 8 Nonlinear surface over unit disk | Worked example 3 `z=xy`; `sa-4` |
| 9 Paraboloid disk guided check | Worked example 4, Radial Surface Area Explorer; `sa-5` |
| 10 Independent practice | `sa-1`, `sa-2`, `sa-6`, `sa-8`; exact revealable worked steps |

Website extensions explicitly marked as such: examples 5 (`y=x+2z` over an xz rectangle), 6 (`z=x²−y²` over radius-3 disk), 7 (cone over annulus). All examples have native 2D projection schematics, not borrowed print PDFs. `sa-3`, `sa-7` expand alternate projection and cone practice with parameterized answers.

Surface area is calculated for graph patches and their specified projections. The cone example excludes its apex by using a positive inner annular radius. The radial display evaluates the integral analytically, not numerically approximating the result. The new examples refer to surface area, not volume under the surface. New exploration does not change existing Desmos or KaTeX integrations.

**Route:** `/learn/surface-area` (Section 15.5, module 24). **New IDs:** `sa-1`…`sa-8`. **Version:** `1.3.0-beta.3` development handoff, no deployment.
