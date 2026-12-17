/** Dependency-free full-course rotation QA: original IDs and mathematical
 * generators remain intact while every displayed card rotates among multiple
 * genuinely different existing lesson archetypes. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync} from 'node:fs';
import {resolve,join} from 'node:path';
import vm from 'node:vm';
const root=resolve(import.meta.dirname,'..'),require=createRequire(import.meta.url);
const ts=require(resolve(realpathSync(execFileSync('which',['tsc'],{encoding:'utf8'}).trim()),'..','..','lib','typescript.js'));
const cache=new Map();
function load(path){
 if(cache.has(path))return cache.get(path);
 const source=readFileSync(join(root,path+'.ts'),'utf8');
 const output=ts.transpileModule(source,{fileName:path+'.ts',reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
 assert.ok(!output.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error),`TS syntax ${path}`);
 const mod={exports:{}};cache.set(path,mod.exports);
 const inner=(p)=>load('lib/'+(p.startsWith('./')?p.slice(2).replace(/\.(?:ts|js)$/,''):p.slice(6)));
 vm.runInNewContext('(function(require,module,exports){'+output.outputText+'\n})',{}, {filename:path})(inner,mod,mod.exports);
 cache.set(path,mod.exports);return mod.exports;
}
const {lessonPracticeFamilies,legacyLessonById}=load('lib/lesson-practice-catalog');
const {modules}=load('lib/content');
const {generatedPracticeIds,generatePracticeProblem,generateLegacyPracticeProblem,initialPracticeSeed,nextPracticeSeed}=load('lib/practice-generators');
const {intelligentArchetypeKey,nextIntelligentSeed}=load('lib/intelligent-practice');
const {objectiveArchetypeCatalog}=load('lib/objective-archetypes');
const expanded=new Set(objectiveArchetypeCatalog.map(e=>e.id));
const ids=new Set(generatedPracticeIds);
function checkMath(expression,id){
 if(!expression)return;
 let depth=0;
 for(const char of expression){
  if(char==='{')depth++;
  if(char==='}')depth--;
  assert.ok(depth>=0,`extra TeX brace ${id}: ${expression}`);
 }
 assert.equal(depth,0,`unbalanced TeX ${id}: ${expression}`);
 assert.ok(!/[\u0000-\u001f]/.test(expression),`control character in TeX ${id}: ${expression}`);
}
assert.equal(lessonPracticeFamilies.length,33);
assert.equal(legacyLessonById.size,168);
assert.equal(modules.length,33);
assert.equal(ids.size,168);
assert.equal(modules.flatMap(m=>m.practice).length,173);
let generated=0, checkedLegacy=0, consecutiveChecks=0;
for(const lesson of lessonPracticeFamilies){
 const module=modules.find(m=>m.slug===lesson.slug);
 assert.ok(module,`missing lesson ${lesson.slug}`);
 const expected=module.practice.filter(p=>!p.id.startsWith('ip-')).map(p=>p.id);
 const actual=lesson.variants.map(a=>a.id);
 assert.equal(JSON.stringify(actual),JSON.stringify(expected),`wrong card IDs or order ${lesson.slug}`);
 assert.ok(actual.length>=3,`insufficient lesson archetypes ${lesson.slug}`);
 assert.equal(new Set(actual).size,actual.length);
 assert.equal(new Set(lesson.variants.map(a=>a.objective)).size,actual.length,`duplicate objective ${lesson.slug}`);
 for(const variant of lesson.variants){
  assert.ok(ids.has(variant.id));
  let seed=initialPracticeSeed(variant.id),previous='',seen=new Set(),unique=new Set();
  for(let i=0;i<250;i++){
   const key=intelligentArchetypeKey(variant.id,seed);
   assert.ok(expanded.has(variant.id) ? (key===variant.id||objectiveArchetypeCatalog.some(e=>e.id===variant.id&&e.key===key)) : actual.includes(key),`wrong selected family ${variant.id}`);
   assert.notEqual(key,previous,`repeat ${variant.id} iteration ${i}`);
   const p=generatePracticeProblem(variant.id,seed);
   const source=generateLegacyPracticeProblem(expanded.has(variant.id)?variant.id:key,seed);
   assert.equal(p.id,variant.id);
   assert.equal(p.seed,seed);
   assert.equal(p.parameters.archetypeKey,key);
   assert.equal(p.parameters.learningObjective,expanded.has(variant.id)?variant.objective:lesson.variants.find(a=>a.id===key).objective);
   assert.equal(p.parameters.section,lesson.section);
   if(!expanded.has(variant.id)||key===variant.id){
     assert.deepEqual([p.prompt,p.display,p.hint,p.solution,p.answer],[source.prompt,source.display,source.hint,source.solution,source.answer]);
     assert.equal(JSON.stringify(p.steps),JSON.stringify(source.steps));
   }
   assert.equal(JSON.stringify(p),JSON.stringify(generatePracticeProblem(variant.id,seed)));
   assert.ok(p.steps.length>=2 && p.answer && p.prompt && p.hint);
   assert.ok(!/NaN|undefined|Infinity/.test([p.prompt,p.display,p.answer,...p.steps.map(s=>s.math)].join(' ')));
   for(const expression of [p.display,p.answer,...p.steps.map(step=>step.math)])checkMath(expression,variant.id);
   for(const value of Object.values(p.parameters))if(typeof value==='number')assert.ok(Number.isFinite(value));
   seen.add(key);unique.add(`${p.prompt}|${p.display}|${p.answer}`);previous=key;
   const next=nextIntelligentSeed(variant.id,seed,nextPracticeSeed);
   assert.notEqual(intelligentArchetypeKey(variant.id,next),key);
   seed=next; generated++;consecutiveChecks++;
  }
  assert.equal(seen.size,expanded.has(variant.id)?2:actual.length,`not all types seen by ${variant.id}`);
  assert.ok(unique.size>=actual.length,`too little parameter variation ${variant.id}`);
  const old=generateLegacyPracticeProblem(variant.id,initialPracticeSeed(variant.id));
  assert.equal(old.id,variant.id);assert.ok(old.answer);checkedLegacy++;
 }
 console.log(`${lesson.section.padEnd(11)} ${lesson.slug}: ${actual.length} archetypes, ${actual.length*250} draws; rotation PASS`);
}
assert.equal(generated,168*250);
assert.equal(checkedLegacy,168);
console.log(`PASS ${generated} intelligent draws across 168 preserved card IDs, 33 lessons, 33 objective-locked upgraded cards and 135 alpha.2 lesson-rotation cards, zero adjacent repeats, unchanged legacy generator parity, progress identities unchanged.`);
