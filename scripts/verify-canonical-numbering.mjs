// Dependency-free check of canonical Stewart numbering and saved-progress identity.
import assert from 'node:assert/strict';
import { readFileSync, realpathSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import vm from 'node:vm';
const root = resolve(import.meta.dirname, '..');
const text = f => readFileSync(join(root, f), 'utf8');
const require = createRequire(import.meta.url);
const ts = require(resolve(realpathSync(execFileSync('which', ['tsc'], { encoding: 'utf8' }).trim()), '..', '..', 'lib', 'typescript.js'));
const cache = new Map();
function load(path) {
  if (cache.has(path)) return cache.get(path);
  const code = ts.transpileModule(text(path + '.ts'), { fileName: path + '.ts', compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} }; cache.set(path, module.exports);
  const localRequire = p => { if (p.startsWith('@/lib/')) return load('lib/' + p.slice(6)); throw Error(p); };
  vm.runInNewContext('(function(require,module,exports){' + code + '\n})', {}, { filename: path })(localRequire, module, module.exports);
  cache.set(path, module.exports); return module.exports;
}
const { modules, moduleBySlug, searchRecords, getAdjacentModules } = load('lib/content');
const { generatedPracticeIds } = load('lib/practice-generators');
const expected15 = [
  ['double-integrals-rectangles', '15.1'],
  ['double-integrals-general-regions', '15.2'],
  ['double-integrals-polar-coordinates', '15.3'],
  ['surface-area', '15.5'],
  ['triple-integrals', '15.6'],
  ['triple-integrals-cylindrical-coordinates', '15.7'],
  ['triple-integrals-spherical-coordinates', '15.8'],
  ['change-of-variables-multiple-integrals', '15.10'],
];
assert.equal(modules.length, 28);
assert.equal(new Set(modules.map(m => m.slug)).size, 28);
assert.equal(generatedPracticeIds.length, 128);
assert.equal(new Set(generatedPracticeIds).size, 128);
const unit15 = modules.filter(m => m.chapter === 'Unit 15');
assert.equal(unit15.length, expected15.length);
for (const [slug, section] of expected15) {
  const lesson = moduleBySlug(slug);
  assert.ok(lesson, `${slug} route missing`);
  assert.equal(lesson.section, section, `${slug} not canonically numbered`);
  assert.ok(searchRecords.some(r => r.id === slug && r.keywords.includes(section)), `${slug} missing from search`);
}
assert.ok(!unit15.some(m => ['15.4', '15.9'].includes(m.section)));
const cv = moduleBySlug('change-of-variables-multiple-integrals');
assert.equal(cv.number, 28);
assert.equal(cv.workedExamples.length, 8);
assert.deepEqual(Array.from(cv.practice, p => p.id), Array.from({ length: 8 }, (_, i) => `cv-${i + 1}`));
assert.equal(getAdjacentModules(cv.slug).previous.slug, 'triple-integrals-spherical-coordinates');
const page = text('app/learn/[slug]/page.tsx');
assert.equal((page.match(/currentModule\.section === "15\.10"/g) || []).length, 2, 'both Jacobian lab guards must reference 15.10');
assert.ok(!page.includes('currentModule.section === "15.9"'));
for (const token of ['id="jacobian-lab"', '<JacobianGridExplorer />', '<CurvedRegionExplorer />', 'generateStaticParams()', 'lessonModule.slug', '<ModuleCompletion slug={currentModule.slug}']) assert.ok(page.includes(token), token);
const progress = text('components/progress-provider.tsx');
for (const token of ['multivariable-calculus-progress-v1', 'golden-gradient-progress-v1', 'completedModules', 'completedProblems', 'toggleModule', 'toggleProblem']) assert.ok(progress.includes(token), token);
assert.ok(progress.includes('completedModules: string[]') && progress.includes('completedProblems: string[]'));
assert.ok(text('docs/SECTION-15.10-ALIGNMENT.md').includes('Stewart_15.10_Change_of_Variables'));
console.log('PASS canonical Unit 15 section map (15.4/15.9 intentionally absent); 28 stable routes, 128 practice IDs, both Jacobian lab guards, unchanged progress contract.');
