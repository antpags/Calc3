/* Dependency-free TS transpilation + full-sequence and output tests for all five prototypes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync, spawnSync} from 'node:child_process';
import {readFileSync, writeFileSync, mkdtempSync, rmSync, realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import vm from 'node:vm';
const root=resolve(import.meta.dirname,'..'),read=p=>readFileSync(join(root,p),'utf8');
const require=createRequire(import.meta.url),ts=require(resolve(realpathSync(execFileSync('which',['tsc'],{encoding:'utf8'}).trim()),'..','..','lib','typescript.js'));
const cache=new Map();
function load(path){
 if(cache.has(path))return cache.get(path);
 const code=ts.transpileModule(read(path+'.ts'),{fileName:path+'.ts',reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
 assert.ok(!code.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error),`syntax errors in ${path}`);
 const mod={exports:{}};cache.set(path,mod.exports);
 const inner=p=>{if(p.startsWith('./'))return load('lib/'+p.slice(2).replace(/\.(?:ts|js)$/,''));if(p.startsWith('@/lib/'))return load('lib/'+p.slice(6));throw Error(`unsupported import: ${p}`)};
 vm.runInNewContext('(function(require,module,exports){'+code.outputText+'\n})',{}, {filename:path})(inner,mod,mod.exports);
 cache.set(path,mod.exports);return mod.exports;
}
const {intelligentPrototypeIds,intelligentPrototypeCatalog,generateIntelligentProblem,nextIntelligentSeed}=load('lib/intelligent-practice');
const {generatePracticeProblem,nextPracticeSeed,initialPracticeSeed,generatedPracticeIds}=load('lib/practice-generators');
const {modules}=load('lib/content');
assert.equal(intelligentPrototypeIds.length,5);
assert.equal(generatedPracticeIds.length,168);
assert.equal(modules.length,33);
assert.equal(new Set(modules.map(m=>m.slug)).size,33);
const map={'12.5':'lines-and-planes','13.3':'arc-length','14.7':'extrema-second-derivative-test','15.2':'double-integrals-general-regions','16.3':'fundamental-theorem-line-integrals'};
const allCards=modules.flatMap(m=>m.practice.map(p=>({slug:m.slug,...p})));
assert.equal(allCards.length,173);
for(const category of intelligentPrototypeCatalog){
 assert.equal(category.archetypes.length,5);
 assert.equal(new Set(category.archetypes.map(a=>a.key)).size,5);
 assert.equal(allCards.filter(card=>card.id===category.id).length,1);
 assert.equal(allCards.find(card=>card.id===category.id).slug,map[category.section]);
}
const dir=mkdtempSync(join(tmpdir(),'calc3-intelligent-'));
const baseline=require('node:fs').readFileSync(join(root,'public/labs/triple_integral_coordinate_lab_calc3_theme.html'));
assert.ok(baseline.length>10000);
const css=read('app/globals.css');
assert.ok(css.includes('gold')&&css.includes('serif'),'baseline visual tokens missing');
const progress=read('components/progress-provider.tsx');
assert.ok(progress.includes('multivariable-calculus-progress-v1')&&progress.includes('golden-gradient-progress-v1'),'progress storage keys altered');
let generated=0;
const rows=[];
// Pure structural check of generated KaTeX formula fields: braces are balanced,
// all commands use backslashes, and control-character-corrupted TeX is rejected.
function checkMath(source){
 let depth=0;
 for(const char of source){if(char==='{')depth++; if(char==='}')depth--; assert.ok(depth>=0,`extra brace ${source}`);}
 assert.equal(depth,0,`unbalanced braces ${source}`);
 assert.ok(!/[\u0000-\u001f]/.test(source),`control character in math: ${source}`);
 assert.ok(!/NaN|Infinity|undefined/.test(source),`nonfinite value: ${source}`);
}
for(const category of intelligentPrototypeCatalog){
 let seed=initialPracticeSeed(category.id),last='',seen=new Set(),unique=new Set();
 for(let i=0;i<1000;i++){
  const p=generatePracticeProblem(category.id,seed);
  assert.equal(p.id,category.id);
  assert.equal(p.parameters.section,category.section);
  assert.ok(category.archetypes.some(a=>a.key===p.parameters.archetype));
  assert.ok(p.parameters.difficulty>=1&&p.parameters.difficulty<=3);
  assert.ok(p.parameters.learningObjective);
  assert.ok(p.prompt&&p.hint&&p.display&&p.answer&&p.solution);
  assert.ok(p.steps.length>=2);
  assert.notEqual(p.parameters.archetype,last,`consecutive archetype repetition: ${p.id} at step ${i}`);
  assert.equal(JSON.stringify(p),JSON.stringify(generatePracticeProblem(category.id,seed)),'non-deterministic generation');
  last=p.parameters.archetype;seen.add(last);unique.add(`${p.prompt}|${p.display}|${p.answer}`);
  for(const expression of [p.display,p.answer,...p.steps.map(s=>s.math).filter(Boolean)])checkMath(expression);
  for(const step of p.steps)assert.ok(step.label&&step.explanation&&step.math);
  for(const value of Object.values(p.parameters))if(typeof value==='number')assert.ok(Number.isFinite(value));
  rows.push(JSON.stringify(p));
  seed=nextIntelligentSeed(category.id,seed,nextPracticeSeed);
  generated++;
 }
 assert.equal(seen.size,5,`archetype coverage ${category.id}`);
 assert.ok(unique.size>=20,`insufficient parameter variation: ${category.id}`);
 console.log(`${category.section}: 1000 sequential generations, 5/5 archetypes, ${unique.size} distinct prompt/display/answer combinations.`);
}
// The original families remain directly accessible, but displayed legacy cards
// now use intelligent selection within their original lesson.
for(const id of generatedPracticeIds.slice(0,15)){
 const seed=initialPracticeSeed(id);
 assert.equal(generateIntelligentProblem(id,seed),undefined);
 assert.ok(Number.isInteger(nextIntelligentSeed(id,seed,nextPracticeSeed)));
}
try {
 const file=join(dir,'problems.jsonl');writeFileSync(file,rows.join('\n')+'\n');
 const proc=spawnSync('python3',[join(root,'scripts/verify-intelligent-math.py'),file],{stdio:'inherit',encoding:'utf8'});
 if(proc.error)throw proc.error;
 assert.equal(proc.status,0,'independent SymPy verification failed');
} finally {rmSync(dir,{force:true,recursive:true});}
console.log(`PASS ${generated} intelligent problems, full 25-archetype coverage, independent mathematical verification, no consecutive repetition, 33 lessons and 168 original generator IDs retained.`);
