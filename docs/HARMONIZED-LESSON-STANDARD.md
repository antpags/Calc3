# Harmonized notes → interactive website: lesson integration standard

## Protected baseline and scope

- The source of truth for the original application is `Multivariable-Calculus-Units-12-15-Infinite-Practice-v1.2.0.zip`. Do not overwrite or deploy this archive. This package is a development derivative; no GitHub push or Vercel deployment is part of this work.
- Preserve existing lesson `slug`, `number`, and every practice `id` byte-for-byte. Section labels should not change except to correct a confirmed conflict with the canonical harmonized library (the beta.8 15.9 → 15.10 correction is recorded in `HARMONIZED-NUMBERING-RECONCILIATION.md`). Maintain the current browser-local progress storage keys (`multivariable-calculus-progress-v1`, `golden-gradient-progress-v1`) and state shape. Add new slugs and IDs only; never renumber existing lessons or reuse old practice IDs.
- Do not alter existing mathematics renderer (`Math` + KaTeX), black/gold design primitives, existing Desmos URLs/embeds, or seeded generators. Do not silently replace a Desmos activity with an unverified link.

## Canonical instructional source

- Read the **harmonized** student `.tex` and teacher answer-key `.tex` in `Calculus_III_Units_12-15_Harmonized_Comprehensive_Library.zip` under Unit 15 / `02_LaTeX_Reference_Library`. Use the teacher key to validate prompts, boundaries, algebra, exact answers and common errors. Keep the student edition's sequence (learning targets → concepts → guided examples → practice → reference) and make solutions progressively revealable.
- Section 15.2 source names: `Stewart_15.2_Double_Integrals_Over_General_Regions_Student.tex` and `..._Answer_Key.tex`. For this lesson, source concepts are Type I/II regions, area/volume, integration order, reversing bounds, splitting, and a reliable slice-based setup procedure. The website record is `lib/unit15-general-regions.ts`.
- Mathematical diagrams in the LaTeX source are PDFs intended for print; do not embed PDF diagrams as-is into UI math. Render figures natively and accessibly when necessary, with explicit axes, boundaries, sample slices and text alternatives, or use a verified Desmos graph. The first integrated lesson uses textual slice explanations with KaTeX formulas; it does not claim a new Desmos graph exists.

## Transformation checklist for each new section

1. Make a mapping from the notes' learning targets and headings to `objectives`, `keyIdeas`, `workedExamples`, and `practice`, ensuring no topic is lost. Write student-facing wording rather than pasting raw LaTeX document macros or exposing answer-key pages.
2. Place mathematical expressions in `signatureFormula`, `formula`, `display`, `math`, and `answer` using `String.raw` or correctly escaped TeX. Keep prose in explanations/prompts. Avoid unsupported LaTeX document commands (`\\section`, `\\begin{figure}`, custom source macros) inside KaTeX fields.
3. Give each worked example a correct region setup, labeled step-by-step algebra and exact final answer checked against the teacher key. If adapting examples or adding an extension, label this as an extension; do not silently attribute new problems to the reference notes.
4. Give each practice family a unique stable ID. Implement its parameter sampler and **code-computed** output in `lib/practice-generators.ts` (not a static fallback). Keep seeded initial hydration and fresh variation behavior. Validate generated answers with independent algebraic invariants in `scripts/verify-generators.mts` over repeated seeds.
5. Add new modules to the shared catalog in section order; the existing route builder, homepage, sidebar and search derive from that catalog. Ensure all connection slugs resolve. Preserve exact old module and practice identities and all old test cases.
6. Check TypeScript, production build/static route generation, generator invariants, rendered math, navigation, and mobile width. Do not deploy without a separate explicit request and review.

## Section 15.2 source-to-website mapping

| Harmonized student/key sections | Website implementation |
| --- | --- |
| 1 Learning targets, 2–3 Type I/area/volume | objectives, key ideas 1 and 6, Type I worked examples |
| 4–5 Type I guided example + area | worked examples: parabola vs. line; area 9/2 |
| 6–7 Type II and guided example | key idea 2; sideways-parabola worked example |
| 8–10 order, setup and evaluation | key ideas 3–4; evaluate 6x on curved region = 8 |
| 11 reverse order | reversed-order worked example and generated family gr-4 |
| 12 split boundary | split-region worked example and generated family gr-5 |
| 13 guided practice and 14 quick reference | six coded practice families with revealable computed steps; key ideas/checks |

The split-region worked example specifies the selected boundary segments explicitly: the teacher-key description alone can be ambiguous because the line and parabola have two intersections. The **triangular volume** worked example and some parameterized exercise variants are website extensions, not transcriptions from the harmonized notes. The additive lesson contains six new families `gr-1`…`gr-6` and does not change the 73 existing generators.

## Verification / rollback

- Verify 73 baseline IDs persist and the new catalog contains 22 modules; expect 79 total generated families and no duplicated IDs.
- Check `npm run typecheck`, `npm run test:generators`, and `npm run build`. Inspect generated route `/learn/double-integrals-general-regions`; spot-check KaTeX display, step reveals, seeded variation, link from 15.1 and progress persistence in a browser when available.
- To revert just this lesson, remove the single catalog registration/import, `lib/unit15-general-regions.ts` and the six `gr-` generator entries and tests. Preserve the original ZIP independently.

**Current verification limit:** Offline TypeScript syntax checks and 79-family generator tests passed. Package registry HTTP 403 prevented a full dependency install, Next.js build and browser visual QA; these remain required before release.
