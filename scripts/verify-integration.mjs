import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
function load(file,imports={}){const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;const out={};new Function('require','exports',source)(name=>imports[name]??require(name),out);return out;}
const data=load('lib/data.ts');const schemas=load('lib/admin-validation.ts',{'./data':data});
const e={id:'test-probe',sport:'cricket',category:'Boys',start_day:7,end_day:10,label:'',venue:'',time_label:'',event_status:'scheduled',published:false};
assert.equal(schemas.eventSchema.parse(e).venue,null);
for(const invalid of [{...e,end_day:6},{...e,start_day:14,end_day:14},{...e,sport:'unknown'},{...e,published:'true'},{...e,event_status:'automatically-live'}])assert.equal(schemas.eventSchema.safeParse(invalid).success,false);
assert.equal(schemas.noticeSchema.safeParse({id:'bad-id',title:'Notice',body:'Text',pinned:false,published:true}).success,false);
assert.equal(schemas.resultSchema.safeParse({id:'81f27c02-25a0-43e7-9503-2f996ef46ca0',sport:'cricket',category:'Boys',title:'Final',winner:'',runner_up:'',summary:'',published:true}).success,false);
assert.equal(schemas.gallerySchema.safeParse({id:'81f27c02-25a0-43e7-9503-2f996ef46ca0',caption:'Photo',sport:null,category:null,event_day:15,image_path:'photo.jpg',published:true}).success,false);
assert.deepEqual(data.dates.map(d=>data.events.filter(e=>e.start<=d&&e.end>=d).length),[4,5,5,1,2,2,2,3,3]);
assert.ok(data.events.every(e=>e.venue));
assert.equal(data.events.some(e=>e.category==='Girls'&&e.sport==='table-tennis'),false);
assert.equal(data.events.find(e=>e.id==='g-kho').time,'10:00 AM onwards');
assert.equal(data.events.filter(e=>e.category==='Boys').length,9);
assert.equal(data.events.filter(e=>e.category==='Girls').length,12);
assert.equal(data.events.some(e=>e.id==='g-khof'||e.sport==='indoor-games'),false);
assert.ok(data.calendar(data.events.filter(e=>e.sport==='cricket')).includes('DTEND;VALUE=DATE:20261211'));
const matchId='81f27c02-25a0-43e7-9503-2f996ef46ca0';
const version='2026-12-04T00:00:00.000Z';
let role='signed-out';
const permissionModule=load('lib/supabase/admin.ts',{
 'server-only':{},
 '@clerk/nextjs/server':{auth:async()=>({userId:role==='signed-out'?null:'user_probe',getToken:async()=>'test'})},
 '@/lib/config':{isClerkConfigured:()=>true,isDatabaseConfigured:()=>true},
 './server':{databaseClient:()=>({
  rpc:async()=>({data:role==='admin',error:null}),
  from:()=>({select(){return this;},eq(){return this;},maybeSingle:async()=>({data:role==='editor'?{display_name:'Editor 1'}:null,error:null})}),
 })},
});
for(const testRole of ['signed-out','forbidden','editor','admin']){
 role=testRole;
 assert.equal((await permissionModule.getOrganiser()).kind,testRole);
 if(testRole==='admin')await permissionModule.requireOrganiser();else await assert.rejects(permissionModule.requireOrganiser());
 if(['admin','editor'].includes(testRole))await permissionModule.requireScoreEditor();else await assert.rejects(permissionModule.requireScoreEditor());
}
assert.equal(schemas.scoreSchema.safeParse({id:matchId,score_summary:'0'.repeat(501),expected_updated_at:version}).success,false);
assert.equal(schemas.scoreSchema.safeParse({id:matchId,score_summary:'100/2',expected_updated_at:version,published:true}).success,false);
const sportScores=load('lib/sport-score.ts');
let allowed=true;let calls=[];let rpcError=null;let invalidations=0;
const scoreActions=load('app/admin/score-actions.ts',{
 'next/cache':{revalidatePath:()=>invalidations++},
 '@/lib/admin-validation':schemas,
 '@/lib/sport-score':sportScores,
 '@/lib/supabase/admin':{requireScoreEditor:async()=>{if(!allowed)throw new Error('Forbidden');return {db:{from:()=>({select(){return this;},eq(){return this;},single:async()=>({data:{sport:'football'}})}),rpc:async(...args)=>{calls.push(args);return {error:rpcError};}}};}},
});
const form=new FormData();form.set('id',matchId);form.set('a','2');form.set('b','1');form.set('outcome','a');form.set('reverified','on');form.set('note','Final');form.set('expected_updated_at',version);
// Untrusted fields cannot escape the score-only RPC, even when forged in the request.
form.set('published','false');form.set('team_a','Forged');form.set('module','events');
assert.equal((await scoreActions.saveScore({},form)).ok,true);
const declared=sportScores.readSportScore(calls[0][1].new_score);assert.ok(Math.abs(Date.now()-Date.parse(declared.declaredAt))<5000);assert.deepEqual({...declared,declaredAt:undefined},{v:1,a:2,b:1,sets:[],outcome:'a',note:'Final',verified:true,declaredAt:undefined});assert.equal(calls[0][0],'update_olympia_score');assert.equal(calls[0][1].match_id,matchId);assert.equal(calls[0][1].expected_updated_at,version);
assert.equal(invalidations,1);
allowed=false;assert.equal((await scoreActions.saveScore({},form)).ok,false);assert.equal(calls.length,1);
allowed=true;form.set('id','invalid');assert.equal((await scoreActions.saveScore({},form)).ok,false);assert.equal(calls.length,1);
form.set('id',matchId);rpcError={code:'40001'};
assert.match((await scoreActions.saveScore({},form)).message,/fixture changed/);assert.equal(invalidations,1);
// Full-content writes reject score editors before selecting any table or uploading files.
let touched=false;
const contentActions=load('app/admin/actions.ts',{
 'next/cache':{revalidatePath:()=>{touched=true;}},
 '@/lib/admin-validation':schemas,
 '@/lib/supabase/admin':{requireOrganiser:async()=>{throw new Error('Only admins');}},
});
assert.equal((await contentActions.saveRecord({},form)).ok,false);assert.equal(touched,false);
console.log('Passed schedule, validation, score-action authorization, forged-field and stale-update checks. Run both Supabase SQL probes against the installed database to verify RLS.');

const base={v:1,a:null,b:null,sets:[],outcome:'ongoing',note:''};
for(const sport of data.sports.map(s=>s.slug).filter(s=>s!=='cricket')){
 const mode=sportScores.scoreMode(sport);const value={...base,...(mode==='points'?{a:2,b:1}:mode==='sets'?{sets:[[21,19],[21,18]]}:{outcome:'a'})};
 const encoded=sportScores.encodeSportScore(value,sport);assert.deepEqual(sportScores.readSportScore(encoded),value);
 assert.equal(sportScores.scoreStatus(encoded,'upcoming'),value.outcome==='ongoing'?'live':'completed');
}
assert.throws(()=>sportScores.encodeSportScore({...base,a:-1,b:0},'football'));
assert.throws(()=>sportScores.encodeSportScore(base,'volleyball'));
assert.throws(()=>sportScores.encodeSportScore(base,'cricket'));
assert.equal(sportScores.readSportScore('Legacy score'),null);
assert.equal(sportScores.readSportScore('OLYMPIA_SCORE:{broken'),null);
form.set('a','-1');const priorCalls=calls.length;assert.equal((await scoreActions.saveScore({},form)).ok,false);assert.equal(calls.length,priorCalls);
console.log('Passed all-sports scoring modes, result display status, legacy compatibility and invalid score checks.');
const fees=load('lib/fees.ts');
assert.deepEqual(data.events.filter(e=>e.category==='Girls'&&e.start===5).map(e=>e.sport).sort(),['carrom','chess','ludo']);
assert.ok(data.events.filter(e=>e.category==='Girls'&&e.start===5).every(e=>e.venue==='COLLEGE ROOM NO 26'));
assert.deepEqual(fees.girlsDecember5Fees.carrom.map(f=>f.amount),[30,50]);
assert.equal(fees.girlsDecember5Fees.chess[0].amount,30);
assert.equal(fees.girlsDecember5Fees.ludo[0].amount,30);
assert.deepEqual(fees.entryFees.carrom.map(f=>f.amount),[50,100]);
assert.ok(data.events.some(e=>e.sport==='volleyball'&&e.category==='Boys'&&e.start===5));
const fixtureValidation=load('lib/fixture-validation.ts');const tournament=load('lib/tournament.ts');
let fixtureAllowed=true;const fixtureCalls=[];let fixtureError=null;
const fixtureActions=load('app/admin/fixture-actions.ts',{'next/cache':{revalidatePath:()=>{}},'@/lib/fixture-validation':fixtureValidation,'@/lib/tournament':tournament,'@/lib/event-days':{datedMatchBucket:()=>'upcoming',indiaDay:()=>0},'@/lib/data':data,'@/lib/supabase/admin':{requireScoreEditor:async()=>{if(!fixtureAllowed)throw Error('Forbidden');return {db:{from:table=>({select(){return this;},eq(){return this;},single:async()=>({data:{id:matchId,sport:'chess',category:'Girls',starts_at:null,score_summary:null,match_status:'upcoming'}}),then(resolve){return Promise.resolve({data:table==='olympia_events'?[{id:'g-chess',sport:'chess',category:'Girls',start_day:5,end_day:5,event_status:'scheduled'}]:[]}).then(resolve);}}),rpc:async(...args)=>{fixtureCalls.push(args);return {error:fixtureError};}}};}}});
const fixtureForm=new FormData();for(const [key,value] of Object.entries({request_id:matchId,event_id:'g-chess',team_a:'  Batch 2024 ',team_b:'Batch 2025',stage:'League',starts_at:'',venue:'',published:'false',sport:'cricket',category:'Boys',cricket_state:'forged'}))fixtureForm.set(key,value);
assert.equal((await fixtureActions.createFixture({},fixtureForm)).ok,true);
assert.deepEqual(fixtureCalls[0],['create_olympia_fixture',{request_id:matchId,event_id:'g-chess',team_a_name:'Batch 2024',team_b_name:'Batch 2025',match_stage:'League',confirmed_start:null,confirmed_venue:''}]);
fixtureAllowed=false;assert.equal((await fixtureActions.createFixture({},fixtureForm)).ok,false);assert.equal(fixtureCalls.length,1);fixtureAllowed=true;
fixtureForm.set('team_b','batch 2024');assert.equal((await fixtureActions.createFixture({},fixtureForm)).ok,false);assert.equal(fixtureCalls.length,1);fixtureForm.set('team_b','Batch 2025');
fixtureForm.set('starts_at','2026-12-05T10:00');assert.equal((await fixtureActions.createFixture({},fixtureForm)).ok,true);assert.equal(fixtureCalls.at(-1)[1].confirmed_start,'2026-12-05T04:30:00.000Z');
fixtureError={code:'23505'};assert.equal((await fixtureActions.createFixture({},fixtureForm)).ok,true);assert.equal((await fixtureActions.createFixture({},fixtureForm)).href,'/match-centre?tab=upcoming#match-'+matchId);
fixtureError={code:'22023'};assert.match((await fixtureActions.createFixture({},fixtureForm)).message,/published event dates/);
assert.throws(()=>fixtureValidation.confirmedStart('invalid date'));
console.log('Passed Editor fixture action authorization, allowed fields, team validation, IST conversion, duplicate and event-window errors.');

fixtureError=null;fixtureForm.set('practice','on');fixtureForm.set('starts_at','');const beforeTrial=fixtureCalls.length;assert.equal((await fixtureActions.createFixture({},fixtureForm)).ok,false);assert.equal(fixtureCalls.length,beforeTrial);fixtureForm.delete('practice');

form.set('a','2');form.delete('reverified');const unverifiedCalls=calls.length;assert.equal((await scoreActions.saveScore({},form)).ok,false);assert.equal(calls.length,unverifiedCalls);form.set('outcome','draw');assert.equal((await scoreActions.saveScore({},form)).ok,false);assert.equal(calls.length,unverifiedCalls);
console.log('Passed mandatory re-verification checks: winner and draw declarations blocked before RPC without acknowledgement.');

assert.equal(tournament.tournamentRound('TEST ONLY · Singles · Semi-final'),'Semi-final');assert.equal(tournament.tournamentRound('Quarter-final'),'Quarter-final');assert.equal(tournament.tournamentRound('Pre-quarter final'),'Round of 16');assert.equal(tournament.tournamentFormat('TEST ONLY · Doubles · Final'),'Doubles');assert.equal(tournament.fixtureStage('Final','Singles','Court 1'),'Singles · Final · Court 1');assert.throws(()=>tournament.fixtureStage('Invalid','Singles',''));

assert.equal(tournament.tournamentRound('Singles · Final · Winner of quarter-final'),'Final');assert.equal(tournament.tournamentRound('Team · League / early rounds · Before semi-final'),'League / early rounds');

await import('./verify-editor-desk.mjs');

await import('./verify-team-rosters.mjs');

await import('./verify-scorecard-members.mjs');
