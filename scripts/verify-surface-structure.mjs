/** Read-only module/catalog integrity check, including protected slug and generator compatibility. */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
const require=createRequire(import.meta.url);
const tsc=realpathSync(execFileSync('which',['tsc'],{encoding:'utf8'}).trim());
const ts=require(resolve(tsc,'..','..','lib','typescript.js'));
const root=resolve(import.meta.dirname,'..');
const cache=new Map();
function load(name){
  const file=resolve(root,name+'.ts');
  if(cache.has(file)) return cache.get(file);
  const code=ts.transpileModule(readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const module={exports:{}};cache.set(file,module.exports);
  const localRequire=(path)=>{
    if(path.startsWith('@/lib/'))return load('lib/'+path.slice(6));
    if(path.startsWith('./')&&path.endsWith('.js'))return load('lib/'+path.slice(2,-3));
    throw new Error('Unexpected dependency: '+path);
  };
  vm.runInNewContext('(function(require,module,exports){'+code+'\n})',{},{filename:file})(localRequire,module,module.exports);
  cache.set(file,module.exports);return module.exports;
}
const {modules,moduleBySlug,searchRecords}=load('lib/content');
const {generatedPracticeIds}=load('lib/practice-generators');
const assert=(condition,message)=>{if(!condition)throw new Error(message);};
assert(modules.length===25,'Expected 25 modules');
assert(generatedPracticeIds.length===104,'Expected 104 generator families');
assert(new Set(modules.map(m=>m.slug)).size===25,'Duplicate module slug');
assert(new Set(modules.map(m=>m.number)).size===25,'Duplicate module number');
assert(new Set(generatedPracticeIds).size===104,'Duplicate generator ID');
for(const m of modules){
 assert(m.connections.every(s=>moduleBySlug(s)),'Broken connection in '+m.slug);
 for(const p of m.practice)assert(generatedPracticeIds.includes(p.id),'Missing generator '+p.id);
}
const newModule=moduleBySlug('surface-area');
assert(newModule.section==='15.5'&&newModule.number===24,'Surface area registration failed');
assert(newModule.workedExamples.length===7&&newModule.practice.length===8,'Surface area lesson incomplete');
assert(newModule.practice.every(p=>p.id.startsWith('sa-')),'Practice family collision');
assert(searchRecords.some(r=>r.id==='surface-area'),'Search does not index new lesson');
assert(modules[modules.length-2].slug==='surface-area','Surface area lesson order changed');
assert(modules[modules.length-1].slug==='triple-integrals','New 15.6 lesson out of sequence');
const triple=moduleBySlug('triple-integrals');
assert(triple.section==='15.6'&&triple.number===25,'Triple integral metadata invalid');
assert(triple.workedExamples.length===9&&triple.practice.length===9,'Incomplete triple-integral lesson');
assert(triple.practice.every(p=>p.id.startsWith('ti-')),'New generator family IDs invalid');
assert(searchRecords.some(r=>r.id==='triple-integrals'),'New lesson missing from search');
console.log('25 unique module routes, 104 generator families, all connections and practice links valid.');
