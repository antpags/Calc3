# v1.3.0-beta.3 — Consolidated build/security patch (2026-12-16)

## Origin and changes

Source: previously saved `Multivariable-Calculus-Section-15.5-development-v1.3.0-beta.3-lint-patched.zip` (not the protected v1.2.0 release). Its earlier lint fixes to `app/learn/[slug]/page.tsx` and `lib/practice-generators.ts` are retained. The latest Vercel build reported `react/no-unescaped-entities` at `components/surface-area-explorers.tsx:45:73` after compilation; it also warned about Next.js 15.5.6 and the unbounded Node engine.

- Escaped the apostrophe in one JSX text node as `&apos;`, with identical rendered text; kept interactive surface-area code and math untouched.
- Updated `next` and matching `eslint-config-next` from `15.5.6` to `15.5.31`, the patched 15.x release announced December 15, 2026. Maintained the 15.x major to minimize migration risk.
- Updated `react` and `react-dom` in lockstep from `19.1.1` to `19.1.10`, the October 2026 patched 19.1 line.
- Restricted `engines.node` from `>=20.9.0` to `22.x`, preventing uncontrolled major-version rollover on Vercel.
- Updated release and deployment guidance to reflect 24 modules, 95 generators and the actual security/validation status.

No lesson text/data, math formula, generator implementation, progress storage, visualization logic, or baseline archive was changed. GitHub and Vercel remain unchanged. ESLint 9 is currently EOL, but retained for compatibility with Next 15's legacy `.eslintrc`/`next lint` integration; a major lint/toolchain migration is intentionally not described as validated. A dependency-audit result requires npm registry access.

## Completed local checks

- 24 unique lesson routes and 95 linked generator families; connection and practice ID audits: PASS.
- 19,000 generated practice problems and 7,200 mathematical invariants across 36 new families: PASS (`node scripts/verify-offline.mjs`).
- TS/TSX syntax transpilation for additive lessons and interactive components: PASS.
- Seven exact surface-area example results and 40 symbolic radial identities: PASS.
- Polar math and SVG geometry test scripts: PASS.
- JSX text scan for raw quotation characters across `app/` and `components/`: zero findings after patch.
- Source archive and output ZIP integrity and change inventory: checked during packaging.

## Not verified, and required before deploying

- `npm install`: FAILED in this environment due to HTTP 403 from configured Microsoft npm proxy for `@types/node`.
- `npm run lint`, `npm run typecheck`, `npm audit`, `npm run build`, and end-to-end browser tests: NOT RUN / NOT PASSED because dependencies could not be installed. Do not confuse successful TypeScript *syntax transpilation* with project-wide typechecking.
- A new `package-lock.json` was **not** fabricated because dependency resolution was unavailable. Generate and commit a genuine lockfile from a successful npm install, then use `npm ci` in CI.
- A Vercel warning about `npm` `cache-dir` configuration and deferred Sharp install scripts is external to the source package; it is not proof of an application code defect or of the patched packages having been resolved correctly.

## Follow-up validation commands (Node.js 22)

```bash
npm install
npm ls next react react-dom eslint-config-next
npm run lint
npm run typecheck
npm run test:generators
node scripts/verify-surface-structure.mjs
python3 scripts/verify-surface-area.py
python3 scripts/verify-polar-math.py
python3 scripts/verify-polar-geometry.py
npm audit
npm run build
```

Review any audit findings and verify that `npm ls` resolves `next`/`eslint-config-next` 15.5.31 and React/React DOM 19.1.10. Perform a responsive browser pass on all lesson routes, `/learn/surface-area`, SVG explorers, formulas, Desmos, practice controls, search, and both current/legacy progress keys. Production build success is not claimed in this release.

First-party security references:
- https://nextjs.org/blog/december-2026-security-release
- https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3
- https://eslint.org/version-support/
