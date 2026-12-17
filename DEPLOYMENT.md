> **Current development status (v1.3.0-beta.8; canonical Section 15.10):** Not deployed. 28 modules and 128 generators. The instructions below document the older beta.3 deployment workflow and do not authorize changes to GitHub or Vercel. Run `node scripts/verify-canonical-numbering.mjs`, all existing checks, `npm run typecheck`, `npm run build`, and browser QA before any future separate deployment decision. The protected v1.2.0 baseline remains outside this package.

> **Beta.4 development hold:** Do not deploy before completing dependency installation, typecheck, lint, production build and interactive browser smoke tests. The new `/learn/triple-integrals` lesson is not a production release. See `BETA-4-RELEASE.md`; sections below describe prior beta.3 release procedure.

# Vercel Deployment

The guidance below originated with v1.3.0-beta.3 (24 modules, 95 generators) and is retained for historical reference; this supplied package is v1.3.0-beta.8 (28 modules, 128 generators). It does not alter the protected v1.2.0 baseline or deploy anything.

## Required project root

The directory submitted to Vercel must directly contain:

- `package.json`
- `app/`
- `components/`
- `lib/`
- `vercel.json`

There must not be another copy of the project nested inside this directory.

## GitHub deployment

1. Remove older extracted copies such as `Multivariable-Calculus-Units-12-14-NextJS/` or `multivariable-calculus/` from the repository.
2. Copy the contents of this package into the repository root.
3. Confirm that the repository contains exactly one `package.json` and one `lib/content-types.ts`.
4. In Vercel, leave **Root Directory** blank when `package.json` is at the repository root.
5. Redeploy with the build cache cleared if the prior deployment used a nested root.

The shared `Module` contract is defined only in `lib/content-types.ts`. Every module includes required `chapter` and `section` fields, and the `Chapter` union includes Unit 15.

This package contains 24 modules and 95 parameterized practice generator families across Units 12–15. Section 15.5 includes two interactive SVG explorers. All existing module slugs, generator IDs, localStorage progress keys, and existing math/visualization code are preserved.
## Beta.3 consolidated patch: verification before deployment

The Node.js engine is pinned to `22.x` instead of an open-ended minimum. Use Node.js 22 for local and Vercel parity. After extracting the files into a clean project root, run:

```bash
npm install
npm run lint
npm run typecheck
npm run test:generators
node scripts/verify-surface-structure.mjs
python3 scripts/verify-surface-area.py
npm audit
npm run build
```

The pinned Next.js `15.5.31` incorporates the December 15, 2026 security release; React/React DOM are on `19.1.10`. Do not override or ignore lint or TypeScript build errors. This ZIP is a separate development artifact, not a deployment, and the full Next.js production build must be run with installed dependencies before publishing. The npm registry was HTTP 403 in the packaging environment; no lockfile was generated, and the local full build could not be certified. After a successful install, commit the generated `package-lock.json` alongside the site for reproducible deployments (then use `npm ci`). Confirm all lesson routes, Desmos/KaTeX, new explorers, practice controls and progress persistence in a browser before deploying.
