/** Independent test lane for additive alpha.3 objective-locked practice. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync,spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,realpathSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import vm from 'node:vm';
const root=resolve(import.meta.dirname,'..'),require=createRequire(import.meta.url);
const ts=require(resolve(realpathSync(execFileSync('which',['tsc'],{encoding:'utf8'}).trim()),'..','..','lib','typescript.js'));
const cache=new Map();
function load(path){
 if(cache.has(path))return cache.get(path);
 const source=readFileSync(join(root,path+'.ts'),'utf8');
 const code=ts.transpileModule(source,{fileName:path+'.ts',reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
 assert.ok(!code.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error),`TS syntax ${path}`);
 const mod={exports:{}};cache.set(path,mod.exports);
 const inner=p=>load('lib/'+(p.startsWith('./')?p.slice(2).replace(/\.(?:ts|js)$/,''):p.slice(6)));
 vm.runInNewContext('(function(require,module,exports){'+code.outputText+'\n})',{}, {filename:path})(inner,mod,mod.exports);
 cache.set(path,mod.exports);return mod.exports;
}
const {objectiveArchetypeCatalog,objectiveArchetypeKey}=load('lib/objective-archetypes');
const {lessonPracticeFamilies,legacyLessonById}=load('lib/lesson-practice-catalog');
const {generatePracticeProblem,generateLegacyPracticeProblem,initialPracticeSeed,nextPracticeSeed,generatedPracticeIds}=load('lib/practice-generators');
const {intelligentArchetypeKey,nextIntelligentSeed}=load('lib/intelligent-practice');
const {modules}=load('lib/content');
assert.equal(objectiveArchetypeCatalog.length,33);
assert.equal(new Set(objectiveArchetypeCatalog.map(e=>e.id)).size,33);
assert.equal(new Set(objectiveArchetypeCatalog.map(e=>e.key)).size,33);
assert.equal(new Set(objectiveArchetypeCatalog.map(e=>legacyLessonById.get(e.id).lesson.slug)).size,33);
assert.equal(modules.length,33);assert.equal(generatedPracticeIds.length,168);
assert.equal(modules.flatMap(m=>m.practice).length,173);
const progress=readFileSync(join(root,'components/progress-provider.tsx'),'utf8');
assert.ok(progress.includes('multivariable-calculus-progress-v1') && progress.includes('golden-gradient-progress-v1'));
function tex(expression){if(!expression)return;let balance=0;for(const ch of expression){if(ch==='{')balance++;if(ch==='}')balance--;assert.ok(balance>=0,expression)}assert.equal(balance,0,expression);assert.ok(!/[\x00-\x1f]|undefined|NaN|Infinity/.test(expression),expression);}
let count=0; const keyList={};const newProblems=[];
for(const e of objectiveArchetypeCatalog){
 const lesson=legacyLessonById.get(e.id).lesson;
 const orig=lesson.variants.find(v=>v.id===e.id);
 // New archetype must describe the SAME skill, not a random card in the lesson.
 assert.equal(e.objective,orig.objective,`learning objective mismatch ${e.id}: ${e.objective} != ${orig.objective}`);
 let seed=initialPracticeSeed(e.id),previous='',seen=new Set();
 for(let i=0;i<100;i++){
  const p=generatePracticeProblem(e.id,seed);const key=intelligentArchetypeKey(e.id,seed);
  assert.equal(p.id,e.id);assert.equal(p.seed,seed);assert.equal(key,p.parameters.archetypeKey||e.id);
  assert.notEqual(key,previous,`adjacent archetype repeat ${e.id}`);
  if(key!==e.id){assert.equal(p.parameters.learningObjective,e.objective);assert.equal(p.parameters.archetypeKey,e.key);assert.ok(p.steps.length>=2);assert.ok(p.display);newProblems.push(p);}
  else {const ref=generateLegacyPracticeProblem(e.id,seed);assert.equal(p.answer,ref.answer);assert.equal(p.prompt,ref.prompt);}
  assert.ok(p.prompt&&p.answer&&p.hint&&p.steps.length>=2);
  for(const v of [p.display,p.answer,...p.steps.map(s=>s.math)])tex(v);
  for(const v of Object.values(p.parameters))if(typeof v==='number')assert.ok(Number.isFinite(v));
  assert.equal(JSON.stringify(p),JSON.stringify(generatePracticeProblem(e.id,seed)));
  previous=key;seen.add(key);count++;
  seed=nextIntelligentSeed(e.id,seed,nextPracticeSeed);
 }
 assert.equal(seen.size,2,`not both types on ${e.id}`);
 keyList[e.id]=e.key;
}
for(const card of modules.flatMap(m=>m.practice))assert.ok(generatedPracticeIds.includes(card.id)||card.id.startsWith('ip-'));
const temp=mkdtempSync(join(tmpdir(),'calc3-objective-'));
try {
 const file=join(temp,'examples.jsonl');writeFileSync(file,newProblems.map(v=>JSON.stringify(v)).join('\n')+'\n');
 const oracle=spawnSync('python3',[join(root,'scripts/verify-objective-math.py'),file],{stdio:'inherit',encoding:'utf8'});
 if(oracle.error)throw oracle.error;
 assert.equal(oracle.status,0,'SymPy new-archetype oracle failed');
}finally{rmSync(temp,{force:true,recursive:true});}
console.log(`PASS ${count} deterministic objective-locked generations, 33 new archetypes across 33 lessons, baseline 168 IDs and 173 cards intact; no consecutive repeated types; math TeX structure valid.`);
