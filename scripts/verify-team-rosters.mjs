import fs from 'node:fs';import assert from 'node:assert/strict';import ts from 'typescript';import {createRequire} from 'node:module';const require=createRequire(import.meta.url);
function load(file,imports={}){const out={};new Function('require','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(name=>imports[name]??require(name),out);return out;}
const roster=load('lib/team-rosters.ts');
assert.equal(roster.membersSchema.safeParse([{name:'A',role:'captain'},{name:'B',role:'captain'}]).success,false);
assert.equal(roster.membersSchema.safeParse([{name:'A',role:'player'},{name:' a ',role:'player'}]).success,false);
assert.equal(roster.membersSchema.safeParse([{name:'A',role:'coach'}]).success,false);
assert.equal(roster.membersSchema.safeParse(Array.from({length:25},(_,i)=>({name:String(i),role:'player'}))).success,false);
let allowed=false,calls=[],error=null;
const actions=load('app/admin/team-actions.ts',{'next/cache':{revalidatePath(){}},'@/lib/team-rosters':roster,'@/lib/supabase/admin':{requireScoreEditor:async()=>{if(!allowed)throw Error('Denied');return {db:{rpc:async(name,args)=>{calls.push([name,args]);return {error};}}};}}});
const f=new FormData();f.set('name',' 2023 ');f.set('category','Boys');f.set('members',JSON.stringify([{name:' Altaf Khan ',role:'captain'}]));f.set('sport','cricket');f.set('published','false');
assert.equal((await actions.saveTeam({},f)).ok,false);assert.equal(calls.length,0);allowed=true;
assert.equal((await actions.saveTeam({},f)).ok,true);assert.deepEqual(calls[0],['save_olympia_team',{team_id:null,team_name:'2023',team_category:'Boys',team_members:[{name:'Altaf Khan',role:'captain'}],expected_updated_at:null}]);
f.set('id','ed130000-0000-4000-8000-000000000001');f.set('expected_updated_at','2026-12-05T00:00:00Z');error={code:'40001'};assert.match((await actions.saveTeam({},f)).message,/Reload/);error={code:'23505'};assert.match((await actions.saveTeam({},f)).message,/already exists/);
f.set('members','bad json');const before=calls.length;assert.equal((await actions.saveTeam({},f)).ok,false);assert.equal(calls.length,before);
console.log('Passed roster role, duplicate-name, size, authorization, allowed-field, malformed input, stale update and duplicate-team checks.');
