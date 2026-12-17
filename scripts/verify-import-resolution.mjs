#!/usr/bin/env node
/** Regression guard for the alpha.1 Vercel missing-module failure.
 * This checks source resolution and tsc's NodeNext emitted import. It is NOT
 * a substitute for Next.js production compilation in a dependency-ready CI.
 */
import assert from 'node:assert/strict';
import { readFileSync, realpathSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let ts;
try { ts = require('typescript'); }
catch {
  const cli = realpathSync(execFileSync('which', ['tsc'], { encoding: 'utf8' }).trim());
  ts = require(resolve(cli, '..', '..', 'lib', 'typescript.js'));
}
const source = join(root, 'lib/practice-generators.ts');
const engine = join(root, 'lib/intelligent-practice.ts');
const catalog = join(root, 'lib/lesson-practice-catalog.ts');
const sourceText = readFileSync(source, 'utf8');
const sf = ts.createSourceFile(source, sourceText, ts.ScriptTarget.Latest, true);
const runtimeImports = sf.statements.filter(ts.isImportDeclaration)
  .filter(n => !n.importClause?.isTypeOnly)
  .map(n => n.moduleSpecifier.text);
assert.ok(runtimeImports.includes('./intelligent-practice.ts'),
  'The Next/Webpack client import must explicitly target the .ts source, not .js');
assert.ok(!runtimeImports.includes('./intelligent-practice.js'),
  'The broken .js runtime import must not recur');
assert.ok(existsSync(engine), 'The intelligent practice engine must be shipped');
assert.ok(existsSync(catalog), 'The lesson archetype catalog must be shipped');
const catalogImports = [...sourceText.matchAll(/from\s+["'](\.\/[^"']+)["']/g)].map(m=>m[1]);
assert.ok(catalogImports.includes('./lesson-practice-catalog.ts'), 'Generator must import the curriculum catalog as .ts');
const engineImports = readFileSync(engine,'utf8');
assert.ok(engineImports.includes("from './lesson-practice-catalog.ts'"), 'Archetype selector must import catalog using .ts');
const config = JSON.parse(readFileSync(join(root, 'tsconfig.json'), 'utf8'));
const nodeConfig = JSON.parse(readFileSync(join(root, 'tsconfig.generators.json'), 'utf8'));
assert.equal(config.compilerOptions.allowImportingTsExtensions, true);
assert.equal(nodeConfig.compilerOptions.rewriteRelativeImportExtensions, true,
  'NodeNext test compilation must rewrite .ts imports to .js');
const parsed = ts.parseJsonConfigFileContent(config, ts.sys, root);
assert.equal(parsed.errors.length, 0);
const resolved = ts.resolveModuleName('./intelligent-practice.ts', source, parsed.options, ts.sys);
assert.equal(resolved.resolvedModule?.resolvedFileName, engine,
  'TypeScript module resolution must locate the engine');
assert.equal(ts.resolveModuleName('./lesson-practice-catalog.ts',source,parsed.options,ts.sys).resolvedModule?.resolvedFileName,catalog,
  'TypeScript module resolution must locate lesson catalog');
// TypeScript 5.7+ automatically rewrites explicit relative TypeScript imports
// in emitting test builds (the normal Next config retains noEmit: true).
assert.ok(/^\^?5\.[789]|^6\./.test(ts.version),
  `TypeScript >=5.7 is required for rewriteRelativeImportExtensions; got ${ts.version}`);
console.log(`PASS Next source resolves ${runtimeImports.find(p => p.includes('intelligent-practice'))}; TypeScript ${ts.version} and NodeNext .ts→.js rewrite configured.`);
console.log('Next.js production build must still be run after npm dependencies are installed.');
