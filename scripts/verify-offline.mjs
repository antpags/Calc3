/** Dependency-free mathematical verification fallback when npm install is blocked.
 * Transpiles only the generator and verification script with the globally-installed TypeScript.
 * Does not replace the full Next.js production build / browser render checks.
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const tscPath = realpathSync(execFileSync('which', ['tsc'], { encoding: 'utf8' }).trim());
const ts = require(resolve(tscPath, '..', '..', 'lib', 'typescript.js'));
const root = resolve(import.meta.dirname, '..');
const dir = mkdtempSync(join(tmpdir(), 'calc3-verify-'));
function transpile(filename, out, transform = s => s) {
  const input = readFileSync(resolve(root, filename), 'utf8');
  const diagnostics = ts.transpileModule(input, {
    fileName: filename,
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX },
  });
  if (diagnostics.diagnostics?.some(d => d.category === ts.DiagnosticCategory.Error)) {
    throw new Error(`Syntax errors in ${filename}: ${ts.formatDiagnostics(diagnostics.diagnostics, {
      getCanonicalFileName: p => p, getCurrentDirectory: () => root, getNewLine: () => '\n'
    })}`);
  }
  writeFileSync(join(dir, out), transform(diagnostics.outputText));
}
try {
  transpile('lib/lesson-practice-catalog.ts', 'lesson-practice-catalog.mjs');
  transpile('lib/objective-archetypes.ts', 'objective-archetypes.mjs');
  transpile('lib/intelligent-practice.ts', 'intelligent-practice.mjs', s => s.replace(/\.\/(lesson-practice-catalog|objective-archetypes)\.(?:ts|js)/g, './$1.mjs'));
  transpile('lib/practice-generators.ts', 'practice-generators.mjs', s => s.replace(/\.\/(intelligent-practice|lesson-practice-catalog|objective-archetypes)\.(?:ts|js)/g, './$1.mjs'));
  transpile('scripts/verify-generators.mts', 'verify-generators.mjs', s => s.replaceAll('../lib/practice-generators.js', './practice-generators.mjs'));
  const test = spawnSync(process.execPath, [join(dir, 'verify-generators.mjs')], { stdio: 'inherit' });
  if (test.status !== 0) process.exit(test.status ?? 1);
  for (const file of ['lib/unit15-general-regions.ts', 'lib/unit15-polar.ts', 'lib/unit15-surface-area.ts', 'lib/unit15-triple-integrals.ts', 'lib/unit15-cylindrical.ts', 'lib/unit15-spherical.ts', 'lib/unit15-change-variables.ts', 'components/change-variables-explorers.tsx', 'components/spherical-explorers.tsx', 'components/cylindrical-explorers.tsx', 'components/region-slice-lab.tsx', 'components/polar-explorers.tsx', 'components/surface-area-explorers.tsx', 'components/triple-integral-explorers.tsx', 'app/learn/[slug]/page.tsx', 'lib/content.ts']) {
    transpile(file, file.replaceAll('/', '_').replaceAll('[', '').replaceAll(']', '') + '.mjs');
  }
  console.log('All new TypeScript/TSX sources passed the syntax transpilation check.');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
