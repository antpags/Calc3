#!/usr/bin/env node
/** Dependency-free mathematical prose regression and curriculum coverage test. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const temp = mkdtempSync(join(tmpdir(), 'calc3-math-prose-'));
try {
  const compiled = spawnSync('tsc', ['--ignoreConfig', '--target', 'es2022', '--module', 'commonjs', '--skipLibCheck', '--outDir', temp, 'lib/math-prose.ts'], { encoding: 'utf8' });
  if (compiled.status !== 0) throw new Error(`Failed to compile parser: ${compiled.stderr}\n${compiled.stdout}`);
  const { splitMathProse, unicodeToLatex } = await import(pathToFileURL(join(temp, 'math-prose.js')).href);
  const math = (text) => splitMathProse(text).filter(part => part.kind === 'math').map(part => part.value);
  assert.deepEqual(math('Evaluate ∮(−2y dx+5x dy) on CCW circle x²+y²=25.'), ['\\oint (-2y dx+5x dy)', 'x^{2}+y^{2}=25']);
  assert.deepEqual(math('Find a′(t) and r″(0).'), ['a^{\\prime}(t)', 'r^{\\prime\\prime}(0)']);
  assert.deepEqual(math('For x=0.5, solve f(x,y)=x²+2y².'), ['x=0.5', 'f(x,y)=x^{2}+2y^{2}']);
  assert.deepEqual(math('Set 0≤x≤2 and x²≤y≤2x.'), ['0\\le x\\le 2', 'x^{2}\\le y\\le 2x']);
  assert.deepEqual(math('Thus C₁ = 1, C₂ = −2, and C₃ = 3.'), ['C_{1} = 1, C_{2} = -2', 'C_{3} = 3']);
  assert.deepEqual(math('Ordinary prose should remain readable.'), []);
  assert.deepEqual(math('Use $f(x,y)=x^2+y^2$ and \\(\\pi r^2\\).'), ['f(x,y)=x^2+y^2', '\\pi r^2']);
  assert.equal(unicodeToLatex('∫₀¹ ∫₀³ (2x−y+z)'), '\\int _{0}^{1} \\int _{0}^{3} (2x-y+z)');
  // Rendering math must not drop natural-language characters or rest-of-sentence text.
  for (const text of ['At (2,3), compute ∇f.', 'For F=⟨−2y,5x⟩ compute ∫C F·dr.', 'Use θ and φ on the spherical region.']) {
    const segments = splitMathProse(text);
    assert.ok(segments.some(part => part.kind === 'math'));
    assert.ok(segments.some(part => part.kind === 'text'));
  }
  console.log('PASS 11 mathematical prose rendering regression checks.');
} finally {
  rmSync(temp, { force: true, recursive: true });
}
