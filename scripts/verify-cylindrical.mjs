// Structural, mathematical, and protected-baseline checks for Section 15.7.
// Does not require Next.js, browser, or npm dependency installation.
import assert from 'node:assert/strict';
import { readFileSync, realpathSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
const require=createRequire(import.meta.url);
const tsc=realpathSync(execFileSync('which',['tsc'],{encoding:'utf8'}).trim());
const ts=require(resolve(tsc,'..','..','lib','typescript.js'));
const root=resolve(import.meta.dirname,'..');
const text=p=>readFileSync(join(root,p),'utf8');
const cache=new Map();
function load(name){
  const file=resolve(root,name+'.ts');
  if(cache.has(file)) return cache.get(file);
  const code=ts.transpileModule(readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const module={exports:{}}; cache.set(file,module.exports);
  const localRequire=path=>{
    if(path.startsWith('@/lib/')) return load('lib/'+path.slice(6));
    if(path.startsWith('./')&&path.endsWith('.js')) return load('lib/'+path.slice(2,-3));
    throw new Error('Unexpected dependency '+path);
  };
  vm.runInNewContext('(function(require,module,exports){'+code+'\n})',{},{filename:file})(localRequire,module,module.exports);
  cache.set(file,module.exports);return module.exports;
}
const {modules,moduleBySlug,getAdjacentModules,searchRecords}=load('lib/content');
const {generatedPracticeIds,generatePracticeProblem,initialPracticeSeed,nextPracticeSeed}=load('lib/practice-generators');
const lesson=moduleBySlug('triple-integrals-cylindrical-coordinates');
assert.equal(modules.length,28);
assert.equal(generatedPracticeIds.length,128);
assert.equal(new Set(modules.map(m=>m.slug)).size,28);
assert.equal(new Set(generatedPracticeIds).size,128);
assert.equal(lesson.section,'15.7');
assert.equal(lesson.number,26);
assert.equal(lesson.workedExamples.length,8);
assert.equal(lesson.practice.length,8);
assert.equal(getAdjacentModules(lesson.slug).previous.slug,'triple-integrals');
assert.equal(getAdjacentModules('triple-integrals').next.slug,lesson.slug);
assert.ok(searchRecords.some(r=>r.id===lesson.slug));
assert.ok(lesson.connections.every(c=>moduleBySlug(c)));
assert.deepEqual(Array.from(lesson.practice,p=>p.id),Array.from({length:8},(_,i)=>`cy-${i+1}`));
const oldIds=generatedPracticeIds.filter(id=>!id.startsWith('cy-')&&!id.startsWith('sp-')&&!id.startsWith('cv-'));
assert.equal(oldIds.length,104);
assert.equal(modules.filter(m=>m.number<=25).length,25);
const savedKey=text('components/progress-provider.tsx');
assert.ok(savedKey.includes('multivariable-calculus-progress-v1'));
assert.ok(savedKey.includes('golden-gradient-progress-v1'));
const page=text('app/learn/[slug]/page.tsx');
for(const token of ['id="cylindrical-lab"','<CylindricalProjectionExplorer />','<ParaboloidFiberExplorer />','id="coordinate-lab"','<TripleIntegralCoordinateLab />','<PracticeSet problems={currentModule.practice} />','<ModuleCompletion slug={currentModule.slug}']) assert.ok(page.includes(token),token);
assert.equal(createHash('sha256').update(readFileSync(join(root,'public/labs/triple_integral_coordinate_lab_calc3_theme.html'))).digest('hex'),'f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d');
for(const f of ['lib/unit15-cylindrical.ts','components/cylindrical-explorers.tsx','app/learn/[slug]/page.tsx','lib/content.ts','lib/practice-generators.ts']) {
  const source=ts.createSourceFile(f,text(f),ts.ScriptTarget.Latest,true,f.endsWith('tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  assert.equal(source.parseDiagnostics.length,0,`${f}: TypeScript parse diagnostics`);
}
let checked=0;
for(const id of lesson.practice.map(p=>p.id)){
  let seed=initialPracticeSeed(id);
  for(let n=0;n<500;n++) {
    const p=generatePracticeProblem(id,seed);const q=p.parameters;
    assert.equal(p.seed,seed);assert.equal(p.id,id);
    assert.ok(p.steps.length>=3&&p.steps.every(s=>s.explanation&&s.math));
    assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(p)));
    const close=(got,want)=>assert.ok(Math.abs(got-want)<1e-9,`${id}, seed ${seed}: got ${got}, expected ${want}`);
    switch(id){
      case 'cy-1':case 'cy-2':close(q.coefficient,q.R**4/2);close(q.H,q.R**2);break;
      case 'cy-3':close(q.coefficient,q.H*q.R**4/2);break;
      case 'cy-4':close(q.coefficient,q.k*q.R**6/3);close(q.H,q.R**2);break;
      case 'cy-5':close(q.coefficient,q.H*q.R**2/4);break;
      case 'cy-6':close(q.coefficient,q.a*q.a*q.H);break;
      case 'cy-7':close(q.result,0);break;
      case 'cy-8':close(q.coefficient,q.H*(q.b*q.b-q.a*q.a));assert.ok(q.b>q.a&&q.a>0);break;
    }
    checked++;seed=nextPracticeSeed(seed);
  }
}
console.log(`PASS 28 lessons (25 original + 15.7 + 15.8 + 15.10), 128 families; ${checked} cylindrical generator instances; progress key, navigation, lab hash, and TS/TSX syntax.`);
