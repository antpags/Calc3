// Dependency-free independent numerical/regression checks; does not replace a production build.
import assert from 'node:assert/strict';
import { readFileSync, realpathSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
const root=resolve(import.meta.dirname,'..'),read=p=>readFileSync(join(root,p),'utf8');
const require=createRequire(import.meta.url),ts=require(resolve(realpathSync(execFileSync('which',['tsc'],{encoding:'utf8'}).trim()),'..','..','lib','typescript.js'));
const cache=new Map();
function load(path){
  if(cache.has(path))return cache.get(path);
  const source=read(path+'.ts');
  const code=ts.transpileModule(source,{fileName:path+'.ts',compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const module={exports:{}};cache.set(path,module.exports);
  const req=p=>{if(p.startsWith('@/lib/'))return load('lib/'+p.slice(6));if(p.startsWith('./')&&p.endsWith('.js'))return load('lib/'+p.slice(2,-3));throw Error(p)};
  vm.runInNewContext('(function(require,module,exports){'+code+'\n})',{},{filename:path})(req,module,module.exports);
  cache.set(path,module.exports);return module.exports;
}
const {modules,moduleBySlug,getAdjacentModules,searchRecords}=load('lib/content');
const {generatedPracticeIds,generatePracticeProblem,initialPracticeSeed,nextPracticeSeed}=load('lib/practice-generators');
const cv=moduleBySlug('change-of-variables-multiple-integrals');
assert.equal(modules.length,28);assert.equal(generatedPracticeIds.length,128);
assert.equal(new Set(modules.map(m=>m.slug)).size,28);assert.equal(new Set(generatedPracticeIds).size,128);
assert.equal(cv.number,28);assert.equal(cv.section,'15.10');assert.ok(!modules.some(m=>m.section==='15.9')); assert.equal(cv.workedExamples.length,8);assert.equal(cv.practice.length,8);
assert.equal(modules.at(-1).slug,cv.slug);assert.equal(getAdjacentModules(cv.slug).previous.slug,'triple-integrals-spherical-coordinates');
assert.ok(searchRecords.some(r=>r.id===cv.slug));assert.ok(cv.connections.every(slug=>moduleBySlug(slug)));
assert.deepEqual(Array.from(cv.practice,p=>p.id),Array.from({length:8},(_,i)=>`cv-${i+1}`));
assert.equal(generatedPracticeIds.filter(id=>!id.startsWith('cv-')).length,120);
const page=read('app/learn/[slug]/page.tsx');for(const token of ['currentModule.section === "15.10"','id="jacobian-lab"','<JacobianGridExplorer />','<CurvedRegionExplorer />','id="coordinate-lab"','<TripleIntegralCoordinateLab />','<SphericalVolumeExplorer />','<PracticeSet problems={currentModule.practice} />']) assert.ok(page.includes(token));
for(const token of ['multivariable-calculus-progress-v1','golden-gradient-progress-v1'])assert.ok(read('components/progress-provider.tsx').includes(token));
assert.equal(createHash('sha256').update(readFileSync(join(root,'public/labs/triple_integral_coordinate_lab_calc3_theme.html'))).digest('hex'),'f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d');
for(const file of ['lib/unit15-change-variables.ts','lib/practice-generators.ts','lib/content.ts','components/change-variables-explorers.tsx','app/learn/[slug]/page.tsx']){
 const source=ts.createSourceFile(file,read(file),ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 assert.equal(source.parseDiagnostics.length,0,file+' syntax errors');
}
const close=(actual,want,label,tolerance=0.001)=>assert.ok(Math.abs(actual-want)<=tolerance*Math.max(1,Math.abs(want)),`${label} ${actual} != ${want}`);
// Independent simple midpoint integration, using integrands directly from change-of-variables mappings.
const midpoint2=(f,a,b,c,d,N=120)=>{let s=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++)s+=f(a+(i+.5)*(b-a)/N,c+(j+.5)*(d-c)/N);return s*(b-a)*(d-c)/(N*N)};
const midpoint3=(f,U,V,W,N=40)=>{let s=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(let k=0;k<N;k++)s+=f((i+.5)*U/N,(j+.5)*V/N,(k+.5)*W/N);return s*U*V*W/N**3};
// Numerically differentiate inverse maps and verify signed determinant, not just published formulas.
const detNumeric=(x,y,u,v,h=1e-5)=>{
 const xu=(x(u+h,v)-x(u-h,v))/(2*h),xv=(x(u,v+h)-x(u,v-h))/(2*h);
 const yu=(y(u+h,v)-y(u-h,v))/(2*h),yv=(y(u,v+h)-y(u,v-h))/(2*h);
 return xu*yv-xv*yu;
};
close(detNumeric((u,v)=>(u+v)/2,(u,v)=>(v-u)/2,0.3,1.7),0.5,'linear determinant',1e-8);
close(detNumeric((u,v)=>Math.sqrt(u/v),(u,v)=>Math.sqrt(u*v),2,1.6),1/(2*1.6),'hyperbolic inverse determinant',1e-8);
close(detNumeric((r,t)=>4*r*Math.cos(t),(r,t)=>3*r*Math.sin(t),0.8,0.7),12*0.8,'ellipse determinant',1e-8);
let generated=0,quadratures=0;
for(let i=1;i<=8;i++){
 const id=`cv-${i}`;let seed=initialPracticeSeed(id);
 for(let j=0;j<500;j++){
  const P=generatePracticeProblem(id,seed),q=P.parameters;
  assert.equal(P.id,id);assert.equal(P.seed,seed);assert.ok(P.steps.length>=3&&P.steps.every(s=>s.math&&s.explanation));
  assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(P)));
  const v=i===1?q.A**2*q.B/4:i===2?5*(2*q.U**2*q.V+1.5*q.U*q.V**2):i===3?(q.b**2-q.a**2)*(q.k-1)/(4*q.k):i===4?(q.b-q.a)*(q.d-q.c):i===5?q.a*q.b:i===6?q.R**4/2:i===7?6*q.L**4:6*q.U*q.V*q.W*(q.W-q.U/2);
  const actual=i<=3?q.n/q.denominator:i===4||i>=7?q.result:q.coefficient;
  close(actual,v,id+' algebra',1e-12);
  if(j<6){
   let numeric,want;
   switch(i){
    case 1:numeric=midpoint2((u,v)=>u/2,0,q.A,q.C,q.C+q.B);want=v;break;
    case 2:numeric=midpoint2((u,w)=>5*(4*u+3*w),0,q.U,0,q.V);want=v;break;
    case 3:numeric=midpoint2((u,w)=>u/(2*w*w),q.a,q.b,1,q.k);want=v;break;
    case 4:numeric=midpoint2(()=>1,q.a,q.b,q.c,q.d);want=v;break;
    case 5:numeric=midpoint2((r,t)=>q.a*q.b*r,0,1,0,2*Math.PI);want=v*Math.PI;break;
    case 6:numeric=midpoint2((r,t)=>r**3,0,q.R,0,2*Math.PI);want=v*Math.PI;break;
    case 7:numeric=midpoint3((u,w,t)=>4*(u+w+t),q.L,q.L,q.L);want=v;break;
    case 8:numeric=midpoint3((u,w,t)=>6*(2*t-u),q.U,q.V,q.W);want=v;break;
   }
   close(numeric,want,id+' independent midpoint quadrature',i===3?0.002:0.0002);quadratures++;
  }
  generated++;seed=nextPracticeSeed(seed);
 }
}
console.log(`PASS 28 lessons / 128 practice IDs; ${generated} change-of-variables problems; ${quadratures} independent midpoint quadratures; 3 numerical Jacobians; lesson route and lab preserved.`);
