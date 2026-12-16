import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import ts from 'typescript';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(join(root, path), 'utf8');
const lab = read('public/labs/triple_integral_coordinate_lab_calc3_theme.html');
const hash = createHash('sha256').update(lab).digest('hex');
assert.equal(hash, 'f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d', 'Original coordinate lab modified');
for (const token of ['OrbitControls', 'MathJax', 'function recompute()', 'rectCanvas', 'cylCanvas', 'sphCanvas', 'rectElement', 'cylElement', 'sphElement', 'applyFunction', 'integralTex', 'sampleGeneric']) {
  assert.ok(lab.includes(token), `Missing lab feature ${token}`);
}
const scripts = [...lab.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, 1, 'Lab module script missing');
const moduleSource = ts.createSourceFile('coordinate-lab.mjs', scripts[0][1], ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
assert.equal(moduleSource.parseDiagnostics.length, 0, 'Original lab JavaScript module syntax failed');
const route = read('app/learn/[slug]/page.tsx');
const wrapper = read('components/triple-integral-coordinate-lab.tsx');
assert.ok(route.includes('currentModule.section === "15.6"'));
assert.ok(route.includes('<VolumeBoxExplorer /><TetrahedronOrderExplorer />'), 'Existing Section 15.6 interactives removed');
assert.ok(route.includes('<TripleIntegralCoordinateLab />'), 'Lab not embedded');
assert.ok(route.includes('id="coordinate-lab"'), 'Section anchor missing');
assert.ok(wrapper.includes('ResizeObserver') && wrapper.includes('loading="lazy"'), 'Responsive lazy iframe behavior missing');
assert.ok(wrapper.includes('/labs/triple_integral_coordinate_lab_calc3_theme.html'), 'Standalone asset route missing');
for (const [name, code] of [['route',route],['wrapper',wrapper]]) {
  const source = ts.createSourceFile(`${name}.tsx`, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  assert.equal(source.parseDiagnostics.length,0, `${name} TSX parser errors`);
}
console.log('PASS original coordinate lab unchanged, module script parses, Section 15.6 retains prior labs, embeds the new interactive, and React TSX parses.');
