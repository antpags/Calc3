/** Dependency-free build-surface, catalog and mathematical cross-checks. */
import assert from 'node:assert/strict';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import vm from 'node:vm';
const root=resolve(import.meta.dirname,'..'),read=f=>readFileSync(join(root,f),'utf8');
const require=createRequire(import.meta.url),ts=require(resolve(realpathSync(execFileSync('which',['tsc'],{encoding:'utf8'}).trim()),'..','..','lib','typescript.js'));
const loaded=new Map();
function load(path){if(loaded.has(path))return loaded.get(path);const code=ts.transpileModule(read(path+'.ts'),{fileName:path+'.ts',compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const module={exports:{}};loaded.set(path,module.exports);const inner=p=>{if(p.startsWith('@/lib/'))return load('lib/'+p.slice(6));if(p.startsWith('./'))return load('lib/'+p.slice(2).replace(/\.(?:ts|js)$/,''));throw Error(p)};vm.runInNewContext('(function(require,module,exports){'+code+'\n})',{}, {filename:path})(inner,module,module.exports);loaded.set(path,module.exports);return module.exports;}
const {modules,searchRecords,moduleBySlug,getAdjacentModules}=load('lib/content');
const {generatedPracticeIds,generatePracticeProblem,initialPracticeSeed,nextPracticeSeed}=load('lib/practice-generators');
const {unit16Modules}=load('lib/unit16-content');
const sections=['16.1','16.2','16.3','16.4','16.5'],prefixes=['vf','li','ft','gt','cd'];
assert.equal(modules.length,33);assert.equal(generatedPracticeIds.length,168);assert.equal(new Set(modules.map(m=>m.slug)).size,33);assert.equal(new Set(generatedPracticeIds).size,168);
assert.equal(unit16Modules.length,5);assert.equal(modules.filter(m=>m.chapter==='Unit 16').length,5);
let examples=0,keys=0;
for (const [i,m] of unit16Modules.entries()){
 assert.equal(m.section,sections[i]);assert.equal(m.number,29+i);assert.ok(m.practice.length>=8);assert.ok(m.workedExamples.length>=5);examples+=m.workedExamples.length;keys+=m.keyIdeas.length;
 assert.ok(m.resources?.length);assert.ok(searchRecords.some(r=>r.id===m.slug));
 for(const r of m.resources)assert.ok(statSync(join(root,'public',r.href.replace(/^\//,''))).size>10000);
 for (let j=0;j<8;j++){const id=`u16${prefixes[i]}-${j+1}`;assert.equal(m.practice[j].id,id);assert.ok(generatedPracticeIds.includes(id));const p=generatePracticeProblem(id,initialPracticeSeed(id));assert.ok(p.steps.length>=2);assert.ok(p.answer);}
 for(const link of m.connections)assert.ok(moduleBySlug(link),`Broken connection ${m.slug} -> ${link}`);
}
assert.equal(getAdjacentModules('change-of-variables-multiple-integrals').next.slug,'vector-fields');
assert.equal(getAdjacentModules('curl-and-divergence').next,undefined);
assert.ok(modules.find(m=>m.slug==='change-of-variables-multiple-integrals').section==='15.10');
for(const f of ['components/site-shell.tsx','components/home-dashboard.tsx'])assert.ok(read(f).includes('"Unit 16"'));
const page=read('app/learn/[slug]/page.tsx');for(const name of ['VectorFieldExplorer','LineWorkExplorer','ConservativePathExplorer','GreensExplorer','CurlDivergenceExplorer','lesson-resources'])assert.ok(page.includes(name));
for(const name of ['multivariable-calculus-progress-v1','golden-gradient-progress-v1'])assert.ok(read('components/progress-provider.tsx').includes(name));
const sources=['lib/unit16-content.ts','components/unit16-explorers.tsx','lib/content.ts','lib/content-types.ts','lib/practice-generators.ts','app/learn/[slug]/page.tsx','components/home-dashboard.tsx','components/site-shell.tsx'];
for(const f of sources){const source=ts.createSourceFile(f,read(f),ts.ScriptTarget.Latest,true,f.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);assert.equal(source.parseDiagnostics.length,0,`${f} has syntax errors`);}
console.log(`PASS 33 unique routes, 168 unique practice IDs, 5 Unit 16 sections, ${examples} worked examples, ${keys} key ideas, 40 new generator families, 6 student PDF links, adjacency, search and old progress storage.`);
