import assert from 'node:assert/strict';import fs from 'node:fs';import ts from 'typescript';import {createRequire} from 'node:module';import {renderToStaticMarkup} from 'react-dom/server';
const require=createRequire(import.meta.url);
function compile(file,imports={}){const exports={};new Function('require','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText)(name=>imports[name]??require(name),exports);return exports;}
const schema=compile('lib/cricket-lineups.ts');const data=JSON.parse(fs.readFileSync('scripts/cricket-match-one-lineups.json','utf8'));
assert.equal(schema.cricketLineupsSchema.safeParse(data).success,true);
for(const side of ['a','b']){assert.equal(data[side].filter(m=>m.role!=='bench').length,11);assert.equal(data[side].filter(m=>m.role==='bench').length,side==='a'?1:2);assert.equal(schema.cricketLineupsSchema.safeParse({...data,[side]:[...data[side],{...data[side][0],name:' '+data[side][0].name.toUpperCase()+' ',role:'player'}]}).success,false);}
const {CricketLineupsView}=compile('components/cricket-lineups.tsx',{'@/lib/cricket-lineups':schema});
const html=renderToStaticMarkup(CricketLineupsView({lineups:data,teamA:'2024',teamB:'2026'}));
for(const side of ['a','b'])for(const m of data[side])assert.equal(html.split(m.name).length-1,1,'Each player appears once: '+m.name);
assert.equal(html.split('Captain</span>').length-1,2);assert.equal(html.split('Vice-captain</span>').length-1,2);assert.match(html,/Bench/);assert.equal(CricketLineupsView({teamA:'A',teamB:'B'}),null);
console.log('Passed cricket squads: 22 unique starters, three bench players, both captains/vice-captains, duplicate rejection and rendered names shown once.');
