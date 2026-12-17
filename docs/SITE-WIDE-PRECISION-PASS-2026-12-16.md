# Calculus III site-wide precision pass (development)

Source baseline: `Multivariable-Calculus-Unit-16-v1.3.0-beta.9-development.zip`. Updated working version: `1.3.0-beta.10` (candidate, not deployed). No source mutation was made to the protected v1.2.0 archive or GitHub/Vercel.

## Scope and changes

- New shared `MathProse` component with pure deterministic parser in `lib/math-prose.ts`: prose stays as text nodes, recognized Unicode/ASCII math islands are converted to KaTeX, and `$...$`, `\(...\)`, `\[...\]` delimiters are supported.
- The renderer is now called in practice prompts, hints and generated steps; worked example prompts and steps; objective, summary, key-idea and note text for every lesson; home course map, site search descriptions, Desmos description and Unit 16 explorer summaries.
- Math in dedicated formulas and answers remains in the existing `Math` component. Student progress identifiers, lesson slugs, 168 generator IDs and seeding logic are preserved.
- Four licensed local DejaVu Serif WOFF2 faces (`public/fonts`) create an identical collegiate font family across devices, bundled with the font license. Global course text and integrated coordinate lab now share a serif typography family; the independent 3D lab retains MathJax 4 and its functional WebGL rendering.
- Unit 16 vector explorer path highlights previously blue/pink now use differentiated gold tones. Low-contrast secondary text moved to parchment-aware variants.

## Evidence and checks

- Source comparison to original beta.9: 87 original files byte-identical; 11 modified including package version; none removed. Added new renderer/parser, local fonts, license, this report, and tests.
- Generator verification: 33,600 seeded practice instances across 168 generator families; 21,800 numeric and geometry validation cases across 109 newer families passed (existing suite).
- Course content check: 33 unique routes, 168 unique practice IDs and 5 Unit 16 sections, 6 student packet PDFs; passed.
- Parser coverage exercise: 4,059 prose field/variation inspections covering all 33 lessons and four seeds each for 168 families; automated anomaly heuristic returned 0 flagged results. This is a heuristic test, not a complete independent semantics review.
- Dedicated parser regression tests: passed. All 38 TypeScript/TSX sources parse. Bun's standalone bundler resolved and bundled edited React/Next source with declared external dependencies.
- Offline geometry/math suites for polar, triple integrals and surface area passed.
- Chromium loaded the self-hosted serif successfully in an isolated 1280px and 390px typography fixture, with no horizontal overflow; screenshots are in `docs/typography-preview-*.png`. This fixture deliberately did not load the Next.js app or KaTeX, so it does not certify actual equations. A full Next.js production build and all 33 live route screenshots cannot be run due to HTTP 403 from both configured and public npm registries.
- `verify-canonical-numbering.mjs` is an older 28-lesson/128-generator test; it fails in beta.9 because the current site has 33/168. Its current replacement is `verify-unit16.mjs`, which passed.

## Known limitations

- Inline equation detection for undelimited legacy prose is conservative and heuristic. Author explicit `$...$` / `\(...\)` markup for difficult cases rather than inferring novel mathematics. This update does not claim every mathematical expression in SVG/Canvas labels has been converted to KaTeX.
- Coordinate Lab uses MathJax 4 in a separate iframe, not KaTeX, to preserve its independent scripted rendering. Three.js/MathJax remote loading needs browser network access.
- Dynamic generator output was tested programmatically but not individually screenshotted in a fully running Next.js site. Production deployment, full dependency-resolved Next build, cross-browser and WCAG visual certification remain pending.
