# v1.4.0-alpha.1 — Intelligent Infinite Practice pilot (development only)

Five additive challenge cards (Sections 12.5, 13.3, 14.7, 15.2 and 16.3), 25 total archetypes, and a deterministic shared engine; 33 lessons and all 168 original generator IDs retained. See [ALPHA-1-RELEASE.md](ALPHA-1-RELEASE.md) for test results and release blockers. **Not deployed; v1.2.0 protected.**

# v1.3.0-beta.9 — Unit 16 Vector Calculus integration (development only)

The **Calculus III Units 12–15 Harmonized Comprehensive Library** is the canonical reference. The existing Change of Variables in Multiple Integrals lesson is correctly labeled **Stewart Section 15.10** throughout the current website. The canonical Unit 15 library intentionally omits **15.4 and 15.9**; the course map does not invent placeholders or renumber other lessons.

The route `/learn/change-of-variables-multiple-integrals` is unchanged. Its module number 28, eight examples, eight generators (`cv-1`–`cv-8`), Jacobian Grid Transformer, Curved-Region Substitution Explorer, progress storage and all earlier lessons remain intact: **28 legacy lessons / 128 legacy practice families**, plus 5 new Unit 16 lessons / 40 new families. See `BETA-8-SECTION-15.10.md`, `docs/SECTION-15.10-ALIGNMENT.md`, and `docs/HARMONIZED-NUMBERING-RECONCILIATION.md`, and `docs/BETA-8-NUMBERING-QA.md`.

**Not deployed.** This is a correction to the v1.3.0-beta.8 development source, not the protected v1.2.0 baseline. A full dependency-backed build and browser/visual QA remain release gates.

> **Development update (v1.3.0-beta.7, not deployed):** Section 15.8 Spherical Coordinates is now available at `/learn/triple-integrals-spherical-coordinates`. The complete development source contains **27 lessons and 120 seeded practice families**, including two new spherical explorations. All 26 prior lessons, 112 existing generators, black-and-gold styling, saved-progress format and Triple Integral Coordinate Lab remain intact. See `BETA-7-SECTION-15.8.md` and `docs/SECTION-15.8-ALIGNMENT.md`. npm registry HTTP 403 prevents a production build and browser testing; no changes to GitHub, Vercel or the protected v1.2.0 baseline.

> **Development update (v1.3.0-beta.6, not deployed):** Section 15.7 Triple Integrals in Cylindrical Coordinates is now at `/learn/triple-integrals-cylindrical-coordinates`. This complete source ZIP carries 26 lessons and 112 generator families, including two new cylindrical-coordinate SVG explorations. See `BETA-6-SECTION-15.7.md` and `docs/SECTION-15.7-ALIGNMENT.md`. Prior 25 lessons, original 104 generators, the Section 15.6 Triple Integral Coordinate Lab, progress data format, and black-and-gold styling remain unchanged. No changes to GitHub, Vercel, or protected v1.2.0 baseline.

> **Development update (v1.3.0-beta.5, not deployed):** Section 15.6 now also embeds the original [Triple Integral Coordinate Lab](public/labs/triple_integral_coordinate_lab_calc3_theme.html) in its existing lesson. The original HTML, Three.js interaction, MathJax, coordinate comparisons, prior Section 15.6 explorers, 25 lessons, 104 generators and local progress system are preserved. See `BETA-5-COORDINATE-LAB.md`.

> **Development update (v1.3.0-beta.4, unreleased):** Section 15.6 Triple Integrals is now at `/learn/triple-integrals`. This ZIP contains 25 lessons and 104 parameterized practice generators. See `BETA-4-RELEASE.md` and `docs/SECTION-15.6-ALIGNMENT.md` for new features and verification. Historical beta.3 documentation below describes the previous 24-lesson/95-generator release; the protected v1.2.0 site and deployment are unchanged.

> **Historical v1.3.0-beta.3 patch (2026-12-16; superseded by beta.8).** 24 lessons and 95 generator families. See `BETA-3-PATCH-VERIFICATION.md` for the exact corrections, offline verification and outstanding npm/build checks. The protected v1.2.0 release, GitHub and Vercel are unchanged.

# Multivariable Calculus

A responsive multivariable-calculus study site built with Next.js, TypeScript, React, Tailwind CSS, and KaTeX.

## Included learning modules

The 28-module course is organized by Stewart Calculus Units 12–15.

### Unit 12 — Vectors and the Geometry of Space

1. Three-dimensional coordinate systems (12.1)
2. Vectors in space (12.2)
3. Dot product and projections (12.3)
4. The cross product (12.4)
5. Equations of lines and planes (12.5)
6. Cylinders and quadric surfaces (12.6)

### Unit 13 — Vector Functions

7. Vector-valued functions (13.1–13.2)
8. Arc length (13.3)
9. Curvature (13.3)
10. The TNB / Frenet frame (13.3)
11. Motion in space (13.4)

### Unit 14 — Functions of Several Variables

12. Multivariable functions (14.1–14.2)
13. Partial derivatives (14.3)
14. Tangent planes, normal lines, and linearization (14.4)
15. Clairaut's theorem (14.3)
16. The multivariable chain rule (14.5)
17. The gradient (14.6)
18. Directional derivatives (14.6)
19. Extrema and the Second Derivative Test (14.7)
20. Lagrange Multipliers (14.8)

### Unit 15 — Multiple Integrals

21. Double Integrals over Rectangles (15.1)
22. Double Integrals over General Regions (15.2) — Type I/II slices, reversing order, splitting, and area/volume
23. Double Integrals in Polar Coordinates (15.3) — polar bounds, radial integration, and interactive explorers
24. Surface Area (15.5) — tilted patches, graph projections, paraboloids, and interactive visualizations
25. Triple Integrals (15.6) — three-dimensional integration, order, and original Triple Integral Coordinate Lab
26. Triple Integrals in Cylindrical Coordinates (15.7) — polar footprints, Jacobian r, and interactive projections/fibers
27. Triple Integrals in Spherical Coordinates (15.8) — balls, cones, Jacobian ρ² sinφ, interactive angle/sector explorers
28. Change of Variables in Multiple Integrals (15.10) — Jacobian substitutions, two interactive explorers, and 8 new worked examples

Each module includes learning objectives, core formulas, concept explanations, step-by-step worked examples, infinite parameterized practice generators, collapsible hints and computed steps, local progress tracking, and related-topic navigation. Selected modules include opt-in Desmos embeds.

## Infinite practice generators

All 128 practice cards across Units 12–15 are backed by typed generator functions in `lib/practice-generators.ts`. Each generator:

- samples a fresh set of parameters from a seeded pseudo-random stream;
- constructs the prompt and mathematical display from those parameters;
- computes the exact answer in code;
- computes labeled worked steps from the same values;
- provides a **New problem** button and a **Show steps** control; and
- starts from a deterministic seed so server and client rendering remain hydration-safe.

The generator verification script creates 200 versions of every practice family and checks coverage, completeness, invalid numeric output, variation, and mathematical identities across all 69 extension families (including Section 15.10). `scripts/verify-spherical.mjs` additionally tests 4,000 spherical generations and compares 32 independent triple-integral midpoint quadratures.

## Interaction and design

- Persistent collapsible course navigation
- `Cmd/Ctrl + K` or `/` topic search
- Responsive mobile drawer
- Step-by-step example reveals
- Collapsible hints and code-computed worked steps
- An infinite **New problem** generator on every practice card
- Browser-local module and problem progress
- Keyboard-visible focus states and reduced-motion support
- Black-and-gold collegiate visual system with serif headings
- KaTeX output with accessible MathML

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality checks

```bash
npm run lint
npm run typecheck
npm run test:generators
node scripts/verify-surface-structure.mjs
node scripts/verify-spherical.mjs
node scripts/verify-change-variables.mjs
node scripts/verify-canonical-numbering.mjs
node scripts/verify-cylindrical.mjs
node scripts/verify-coordinate-lab.mjs
node scripts/verify-offline.mjs
python3 scripts/verify-surface-area.py
npm audit --omit=dev
npm run build
```

## Deployment guidance for the unchanged v1.2.0 baseline

**Do not deploy this beta package as-is.** Install dependencies, run full typecheck, build, visual/browser and progress regression checks before any separate deployment decision. The commands below are inherited baseline instructions, not an authorization to deploy.

## Deploy to Vercel

### Clean project-root requirement

This deployment package is intentionally flat: `package.json`, `app/`, `components/`, `lib/`, and `vercel.json` are at the archive root. Deploy the directory that directly contains `package.json`. Do not place an older `multivariable-calculus` project copy inside this directory, and remove any previously extracted Units 12–14 folders from the repository before committing this version.

### From GitHub

1. Create a new GitHub repository.
2. Push this project to the repository.
3. In Vercel, select **Add New → Project** and import the repository.
4. Keep the detected framework as **Next.js**.
5. Deploy. No environment variables are required.

### With the Vercel CLI

```bash
npm i -g vercel
vercel
```

## Push to GitHub

```bash
git init
git add .
git commit -m "Build multivariable calculus study site"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git push -u origin main
```

## Project structure

```text
app/
  learn/[slug]/page.tsx   # statically generated lesson route
  globals.css             # visual system and global utilities
  layout.tsx              # shell, metadata, analytics
components/               # interactive UI and lesson components
lib/content.ts            # typed curriculum index and Units 13–14 content
lib/content-types.ts      # shared Module and lesson data contracts
lib/practice-generators.ts # parameter sampling, answers, and worked steps
lib/unit12-content.ts     # Unit 12 lessons, examples, and practice
lib/unit13-motion.ts      # Section 13.4 lesson, examples, and practice
lib/unit14-lagrange.ts    # Section 14.8 lesson, examples, and practice
lib/unit15-content.ts     # Original Section 15.1
lib/unit15-general-regions.ts # Additive Section 15.2 module
components/region-slice-lab.tsx # Section 15.2 SVG interaction
docs/HARMONIZED-LESSON-STANDARD.md # Lesson integration standard
scripts/verify-generators.mts # stress test for every generator
```

## Content maintenance

Curriculum data lives in the typed files under `lib/`. Add or revise a module in the exported course arrays; lesson routes, chapter groupings, navigation, and search results are generated automatically.

## Privacy

Progress is stored only in the visitor's browser with `localStorage`. The Desmos iframe is not loaded until the visitor chooses **Load interactive Desmos graph**.

## Section 15.2 integration (development only)

This additive lesson is derived from the harmonized Unit 15 student LaTeX notes and teacher key. It introduces an interactive SVG slice lab and six new code-computed practice generator families, `gr-1` through `gr-6`, while keeping all 73 existing generators, their IDs and their initial seeds. Existing lesson URLs, progress storage keys, KaTeX and Desmos support remain unchanged. No deployment or repository update is performed by this package.

See `docs/HARMONIZED-LESSON-STANDARD.md` for source attribution, QA requirements, and the integration convention for future sections.

### Historical Section 15.2 verification status (superseded by beta.3)

The original 79-family seeded mathematics audit has passed using `node scripts/verify-offline.mjs` (15,800 generated instances, 4,000 invariant checks across 20 recently added families). Full Next.js typecheck and production build were **not** run because both the configured npm package feed and the public npm registry returned HTTP 403 for `@types/node` in this workspace. This code has not been rendered/tested in a browser, and no deployment was attempted. After dependencies are accessible, rerun the standard checks above and inspect the SVG slice lab and progress persistence.


### Unit 16 — Vector Calculus (development beta.9)

Five interactive modules: 16.1 Vector Fields; 16.2 Line Integrals; 16.3 Fundamental Theorem of Line Integrals (including revised practice); 16.4 Green’s Theorem (revised student materials); 16.5 Curl and Divergence. Forty seeded practice generators, five original visual labs, and six student-edition PDF packets are bundled. See `docs/UNIT-16-INTEGRATION.md` for sources and verification limitations.
