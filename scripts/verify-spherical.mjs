// Dependency-free structural, regression, and independent numerical quadrature tests.
// This verifies generated data and source wiring, not browser rendering.
import assert from 'node:assert/strict';
import {readFileSync,realpathSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const require=createRequire(import.meta.url);
const tsc=realpathSync(execFileSync('which',['tsc'],{encoding:'utf8'}).trim());
const ts=require(resolve(tsc,'..','..','lib','typescript.js'));
const root=resolve(import.meta.dirname,'..'),text=p=>readFileSync(join(root,p),'utf8');
const cache=new Map();
function load(name){
  const file=resolve(root,name+'.ts');
  if(cache.has(file)) return cache.get(file);
  const code=ts.transpileModule(readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const mod={exports:{}};cache.set(file,mod.exports);
  const localRequire=path=>{
    if(path.startsWith('@/lib/'))return load('lib/'+path.slice(6));
    throw new Error('Unexpected dependency '+path);
  };
  vm.runInNewContext('(function(require,module,exports){'+code+'\n})',{},{filename:file})(localRequire,mod,mod.exports);
  cache.set(file,mod.exports);return mod.exports;
}
const {modules,moduleBySlug,searchRecords,getAdjacentModules}=load('lib/content');
const {generatedPracticeIds,generatePracticeProblem,initialPracticeSeed,nextPracticeSeed}=load('lib/practice-generators');
const sp=moduleBySlug('triple-integrals-spherical-coordinates');
assert.equal(modules.length,28);assert.equal(generatedPracticeIds.length,128);
assert.equal(new Set(modules.map(m=>m.slug)).size,28);
assert.equal(new Set(modules.map(m=>m.number)).size,28);
assert.equal(new Set(generatedPracticeIds).size,128);
assert.equal(sp.number,27);assert.equal(sp.section,'15.8');assert.equal(sp.workedExamples.length,8);assert.equal(sp.practice.length,8);
assert.deepEqual(Array.from(sp.practice,p=>p.id),Array.from({length:8},(_,i)=>`sp-${i+1}`));
assert.equal(modules[26].slug,sp.slug);
assert.equal(getAdjacentModules(sp.slug).previous.slug,'triple-integrals-cylindrical-coordinates');
assert.equal(getAdjacentModules('triple-integrals-cylindrical-coordinates').next.slug,sp.slug);
assert.equal(modules.filter(m=>m.number<=26).length,26);
assert.equal(generatedPracticeIds.filter(id=>!id.startsWith('sp-')&&!id.startsWith('cv-')).length,112);
assert.ok(sp.connections.every(c=>moduleBySlug(c)));
assert.ok(searchRecords.some(r=>r.id===sp.slug));
const page=text('app/learn/[slug]/page.tsx');
for(const token of ['id="spherical-lab"','<SphericalAngleExplorer />','<SphericalVolumeExplorer />','id="coordinate-lab"','<TripleIntegralCoordinateLab />','<PracticeSet problems={currentModule.practice} />','<ModuleCompletion slug={currentModule.slug}'])assert.ok(page.includes(token),token);
assert.ok(text('components/progress-provider.tsx').includes('multivariable-calculus-progress-v1'));
assert.ok(text('components/progress-provider.tsx').includes('golden-gradient-progress-v1'));
assert.equal(createHash('sha256').update(readFileSync(join(root,'public/labs/triple_integral_coordinate_lab_calc3_theme.html'))).digest('hex'),'f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d');
for(const file of ['lib/unit15-spherical.ts','components/spherical-explorers.tsx','app/learn/[slug]/page.tsx','lib/content.ts','lib/practice-generators.ts']) {
  const src=ts.createSourceFile(file,text(file),ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  assert.equal(src.parseDiagnostics.length,0,`${file} syntax`);
}
// Independent midpoint quadrature of all spherical factors. Note that phi is
// measured DOWN from +z, not up from the xy plane. Integrand cases 5,6,8
// transform x/z separately from the volume element.
function integrate(id,q,N=65){
  const tMax=id==='sp-7'?Math.PI/2:2*Math.PI;
  const pMin=0,pMax=id==='sp-2'||id==='sp-5'||id==='sp-7'?Math.PI/2:id==='sp-3'||id==='sp-4'?Math.PI/4:Math.PI;
  let sum=0;
  const dtheta=tMax/24,dphi=(pMax-pMin)/N;
  for(let i=0;i<24;i++)for(let j=0;j<N;j++){
    const theta=(i+.5)*dtheta,phi=pMin+(j+.5)*dphi;
    const lower=id==='sp-3'||id==='sp-7'?q.a:0;
    const upper=id==='sp-3'||id==='sp-7'?q.b:id==='sp-4'?2*q.a*Math.cos(phi):q.R;
    const dr=(upper-lower)/N;
    for(let k=0;k<N;k++){
      const rho=lower+(k+.5)*dr;
      const f=id==='sp-5'?rho*Math.cos(phi):id==='sp-6'?rho*rho:id==='sp-8'?q.k*rho*Math.sin(phi)*Math.cos(theta):1;
      sum+=f*rho*rho*Math.sin(phi)*dr*dphi*dtheta;
    }
  }
  return sum;
}
let checked=0,quadrature=0;
for(let i=1;i<=8;i++){
  const id=`sp-${i}`;let seed=initialPracticeSeed(id);
  for(let sample=0;sample<500;sample++){
    const result=generatePracticeProblem(id,seed),q=result.parameters;
    assert.equal(result.id,id);assert.equal(result.seed,seed);
    assert.ok(result.steps.length>=3&&result.steps.every(s=>s.math&&s.explanation));
    assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(result)));
    // Independent algebra for all generated families and additional bound invariants.
    const val=i===1?4*q.R**3/3:i===2?2*q.R**3/3:i===3?2*(q.b**3-q.a**3)/3:i===4?q.a**3:i===5?q.R**4/4:i===6?4*q.R**5/5:i===7?(q.b**3-q.a**3)/6:0;
    assert.ok(Math.abs((i===8?q.result:q.coefficient)-val)<1e-10,`${id}: ${seed}`);
    if(i===3||i===7)assert.ok(q.b>q.a&&q.a>0);
    if(sample<4){
      const factor=i===3?1-Math.SQRT1_2:1;
      const want=val*Math.PI*factor;
      const numeric=integrate(id,q);
      assert.ok(Math.abs(numeric-want)<0.002*Math.max(1,Math.abs(want)),`${id}, ${seed}: ${numeric} vs ${want}`);
      quadrature++;
    }
    checked++;seed=nextPracticeSeed(seed);
  }
}
console.log(`PASS 28 registered lessons / 128 unique practice IDs; ${checked} spherical generator instances, ${quadrature} independent 3D midpoint quadratures; lab SHA, navigation, search, progress, TS syntax.`);
