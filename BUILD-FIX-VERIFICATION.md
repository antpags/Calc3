# Calculus III — v1.4.0-alpha.1 import-resolution patch

**Package role:** corrected standalone deployment-source candidate; **not a deployed release**. This patch was prepared against the existing `Calculus-III-v1.4.0-alpha.1-intelligent-practice-development.zip` archive after the reported Vercel production build failure at Git commit `3420aff`.

## Root cause and change

Vercel reported `Module not found: Can't resolve './intelligent-practice.js'` in `lib/practice-generators.ts`. The shipped engine is `lib/intelligent-practice.ts`, not a checked-in `.js` file. The generator module imported `./intelligent-practice.js`, which worked with TypeScript NodeNext test output but failed resolution during the reported Next.js/Webpack production compilation.

The generator now imports **`./intelligent-practice.ts`** explicitly. `tsconfig.json` enables `allowImportingTsExtensions` for the Next.js no-emit/bundler build. `tsconfig.generators.json` enables `rewriteRelativeImportExtensions` so NodeNext test compilation still emits a `.js` import and continues to run from emitted JavaScript. Offline transpilation and the two dependency-free test loaders were updated to support the explicit `.ts` source import. `scripts/verify-import-resolution.mjs` and `npm run test:module-resolution` are a regression guard for this failure.

No mathematical generator body, lesson, practice UI, progress provider, global CSS, font asset, or lab file was changed. The five prototypes and 168 legacy generators are the same source as in the provided archive. The package version remains `1.4.0-alpha.1`; the patch is identified by this document and its archive name, not by a fabricated Git commit.

## Verification in this environment

| Check | Result |
|---|---|
| Original archive ZIP CRC | PASS (all 113 original files) |
| `npm run test:module-resolution` | PASS (TypeScript source-resolution check and NodeNext rewrite configuration; TypeScript 5.8.3) |
| `npm run test:generators` | PASS, 33,600 cases for 168 legacy IDs plus 21,800 mathematical-invariant cases |
| `npm run test:intelligent` | PASS, 5,000 prototype cases, 5 sections and 25 archetypes, independent Python/SymPy validation |
| `npm run test:math-prose` | PASS, 11 assertions |
| `node scripts/verify-unit16.mjs` | PASS, 33 unique routes, 168 legacy practice IDs and existing progress keys |
| `node scripts/verify-offline.mjs` | PASS, offline generator compilation and TS/TSX syntax checks |
| `npm install --ignore-scripts --no-audit --no-fund` | BLOCKED: configured packagefeedproxy.microsoft.io returned HTTP 403 for `@types/node` |
| `npm run build` | NOT VERIFIED: `next: command not found` (no installed Next.js dependencies) |
| `npm run typecheck` | NOT VERIFIED: external Next/React/KaTeX type packages absent |
| Browser/KaTeX visual interaction QA | NOT PERFORMED |

**Important:** The source import resolves in TypeScript and dependency-free tests pass, but the actual optimized Next.js production build was **not** demonstrated in this environment. The `3420aff` Git tree itself was not downloaded, so it is not asserted to match every file in this development ZIP.

## Production verification gate (in a Node 22 / npm-enabled environment)

Extract the ZIP at the repository root, install its dependencies, then run:

```sh
npm install
npm run test:module-resolution
npm run typecheck
npm run build
npm run test:generators
npm run test:intelligent
npm run test:math-prose
node scripts/verify-unit16.mjs
```

Verify the built site across all 33 lessons; for the five prototype cards check new-question generation, hint and solution panels, KaTeX rendering, navigation, and saved progress on desktop and mobile. Only mark the package production-build verified when `npm run build` actually completes successfully. GitHub and Vercel were not changed by this patch.