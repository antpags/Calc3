# Unit 16 | Harmonized website integration (v1.3.0-beta.9)

Development derivative of the corrected v1.3.0-beta.8 Canonical Section 15.10 ZIP. The original v1.2.0 master and previous beta.8 ZIP are untouched. Nothing was pushed to GitHub or deployed to Vercel.

## Instructional mapping

| Section | Website route | Student instructional source | Revision integrated |
| --- | --- | --- | --- |
| 16.1 Vector Fields | `/learn/vector-fields` | Stewart 16.1 Student & Teacher from `Calculus_III_Unit_16.1-16.2_Harmonized_Release.zip` | radial/rotational patterns, gradients and potentials |
| 16.2 Line Integrals | `/learn/line-integrals` | Stewart 16.2 Student & Teacher from same release | `ds` vs oriented work `dr`, wire mass, piecewise curves |
| 16.3 FTLI | `/learn/fundamental-theorem-line-integrals` | `Calculus_III_Unit_16.3_Harmonized_Release.zip` | Dec. 11 final revised student practice (`Section16_3_Student_Practice_No_Directions_Box.pdf`) and matched teacher key, particularly geometry vs orientation, punctured-plane paths and domain caveats |
| 16.4 Green's theorem | `/learn/greens-theorem` | `Calculus_III_Stewart_16_4_Greens_Theorem_Student_REVISED.pdf` and revised teacher key | positive orientation, triangles, outer CCW/inner CW, area, flux, singularity warning |
| 16.5 Curl and Divergence | `/learn/curl-and-divergence` | `section_16_5_student.pdf`, `section_16_5_teacher.pdf` | full three-component curl, div, identities, irrotational/solenoidal and topology |

## Delivered

- Five new data-driven modules, navigation and course map entries (modules 29–33), 30 step-by-step worked examples, and forty seeded generators (`u16vf-1..8`, `u16li-1..8`, `u16ft-1..8`, `u16gt-1..8`, `u16cd-1..8`).
- Five native React/SVG interactive labs: vector arrow grid; orientation-sensitive work on circular arcs; conservative path comparison; Green's oriented annulus/disk; curl vs divergence fields.
- Six student-edition PDFs in `/public/handouts/unit16/`, linked from corresponding sections (including revised 16.3 practice and revised 16.4 notes). **Teacher answer keys are referenced for checking but deliberately not published to students.**
- Original lessons, IDs, slugs, localStorage keys, topic search, black-gold style, labs and progress behavior retained. Canonical Stewart 15.10 preserved.

## QA status

- `python3 scripts/verify-unit16-preservation.py /path/to/original-beta8.zip`: all 86 original beta.8 files retained; only 9 designated integration files were modified.
- `node scripts/verify-unit16.mjs`: course count, 5 new modules, 6 student PDF links, 40 generator registrations, navigation/adjacency, math source syntax and existing progress keys.
- `npm run test:generators`: 33,600 generated instances across 168 old+new families; mathematical invariants checked for 109 families, including new Unit 16 identities.
- All modified TS and TSX source files: syntax parsed with TypeScript 6.0.2, zero syntax diagnostics.
- Full Next.js typecheck and production build were **not** performed. npm dependency installation failed with HTTP 403 from the configured dependency feed; consequently responsive browser and built app interactions have not been verified. Developer must install dependencies in an environment with registry access and run `npm run typecheck`, `npm run test:generators`, and `npm run build`, plus manual UI checks before deployment.

## Deployment and rollback

Archive is a standalone project root: `package.json`, `app/`, `components/`, `lib/`, `public/`, and `vercel.json` are at its top level. Keep the corrected beta.8 ZIP separately as a rollback point. Do not modify or overwrite the protected v1.2.0 baseline or deploy without a separate review.
