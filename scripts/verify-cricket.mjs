import assert from 'node:assert/strict';import fs from 'node:fs';import ts from 'typescript';import {createRequire} from 'node:module';const require=createRequire(import.meta.url);const cricket={};new Function('require','exports',ts.transpileModule(fs.readFileSync('lib/cricket.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(require,cricket);
const {applyCricket,inningsScore,oversLabel,cricketSchema,celebrationKind}=cricket;
{const b=(runs,extra='none',dismissal='none')=>({striker:'A',nonStriker:'B',bowler:'C',runs,extra,dismissal,outBatter:''});assert.equal(celebrationKind(b(4)),'four');assert.equal(celebrationKind(b(6)),'six');assert.equal(celebrationKind(b(6,'no-ball')),'six');assert.equal(celebrationKind(b(4,'bye')),null);assert.equal(celebrationKind(b(4,'wide')),null);assert.equal(celebrationKind(b(1)),null);assert.equal(celebrationKind(b(0,'none','bowled')),'wicket');assert.equal(celebrationKind(b(1,'wide','run-out')),'wicket');}
const setup={type:'setup',overs:2,players:3,firstBat:'a'};
let state=applyCricket(null,setup,'Legacy practice text');
const ball=(s,runs=0,extra='none',dismissal='none',outBatter='')=>{const score=inningsScore(s,s.innings.length-1);return {type:'ball',ball:{striker:score.striker||(score.batting.some(p=>p.name==='New batter'&&p.dismissal)?'Replacement':'New batter'),nonStriker:score.nonStriker||'Non striker',bowler:score.legal<6?'Faizan':'Rahim',runs,extra,dismissal,outBatter}};};
state=applyCricket(state,ball(state,4));state=applyCricket(state,ball(state,0,'wide'));state=applyCricket(state,ball(state,2,'no-ball'));state=applyCricket(state,ball(state,2,'bye'));let score=inningsScore(state,0);
assert.equal(score.total,10);assert.equal(score.legal,2);assert.equal(score.bowling[0].runs,8);assert.equal(score.batting[0].runs,6);assert.equal(score.extras.wide,1);assert.equal(score.extras['no-ball'],1);assert.equal(score.extras.bye,2);
assert.throws(()=>applyCricket(state,ball(state,0,'no-ball','bowled')));
assert.throws(()=>applyCricket(state,{...ball(state),ball:{...ball(state).ball,bowler:'Wrong bowler'}}));
state=applyCricket(state,ball(state,0,'none','bowled'));score=inningsScore(state,0);assert.equal(score.wickets,1);assert.equal(score.bowling[0].wickets,1);assert.equal(score.striker,null);
const before=structuredClone(state);state=applyCricket(state,ball(state,1));state=applyCricket(state,{type:'undo'});assert.deepEqual(state,before);assert.equal(state.legacySummary,'Legacy practice text');
state=applyCricket(null,setup);for(let i=0;i<12;i++)state=applyCricket(state,ball(state));score=inningsScore(state,0);assert.equal(oversLabel(score.legal),'2.0');assert.equal(score.ended,true);assert.equal(score.bowling.reduce((n,b)=>n+b.maidens,0),2);assert.throws(()=>applyCricket(state,ball(state)));
state=applyCricket(state,{type:'next'});assert.equal(inningsScore(state,1).target,1);state=applyCricket(state,ball(state,0,'wide'));assert.equal(inningsScore(state,1).ended,true);assert.equal(inningsScore(state,1).legal,0);assert.throws(()=>applyCricket(state,ball(state)));
assert.equal(cricketSchema.safeParse({...state,overs:0}).success,false);assert.equal(cricketSchema.safeParse({...state,unexpected:true}).success,false);
state=applyCricket(null,setup);state=applyCricket(state,ball(state,1));score=inningsScore(state,0);assert.equal(score.striker,'Non striker');assert.equal(score.nonStriker,'New batter');state=applyCricket(state,ball(state,0,'none','run-out','New batter'));assert.equal(inningsScore(state,0).bowling[0].wickets,0);assert.equal(inningsScore(state,0).nonStriker,null);
console.log('Passed cricket scoring: extras, legal balls, strike, wickets, bowler figures, run-outs, undo, innings limits and chase target.');

const sportScores={};new Function('require','exports',ts.transpileModule(fs.readFileSync('lib/sport-score.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(require,sportScores);
const status={};new Function('require','exports',ts.transpileModule(fs.readFileSync('lib/match-status.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(name=>name==='./cricket'?cricket:name==='./sport-score'?sportScores:require(name),status);
const fixture={sport:'cricket',score_summary:null,match_status:'live'};
let game=applyCricket(null,{type:'setup',overs:2,players:3,firstBat:'a'});
assert.equal(status.matchStatus({...fixture,cricket_state:game}),'live');
for(let i=0;i<12;i++)game=applyCricket(game,ball(game));
assert.equal(status.matchStatus({...fixture,cricket_state:game}),'live');
game=applyCricket(game,{type:'next'});
assert.equal(status.matchStatus({...fixture,cricket_state:game}),'live');
game=applyCricket(game,ball(game,0,'wide'));
assert.equal(status.matchStatus({...fixture,cricket_state:game}),'completed');
game=applyCricket(game,{type:'undo'});
assert.equal(status.matchStatus({...fixture,cricket_state:game}),'live');
// Overs exhausted: a tie and a defended target both finish the match.
for(let i=0;i<12;i++)game=applyCricket(game,ball(game));
assert.equal(status.matchStatus({...fixture,cricket_state:game}),'completed');
assert.equal(status.matchStatus({...fixture,cricket_state:{broken:true}}),'live');
assert.equal(status.matchStatus({...fixture,match_status:'completed'}),'completed');
const result=sportScores.encodeSportScore({v:1,a:null,b:null,sets:[],outcome:'a',note:''},'chess');
assert.equal(status.matchStatus({...fixture,sport:'chess',score_summary:result}),'completed');
console.log('Passed match-tab classification: first innings interval, chase, target reached, tie, undo, legacy fixtures and other-sport results.');

for(const ending of ['overs','wickets']){
 let defended=applyCricket(null,{type:'setup',overs:1,players:3,firstBat:'b'});
 for(let i=0;i<6;i++)defended=applyCricket(defended,ball(defended,1));
 defended=applyCricket(defended,{type:'next'});
 if(ending==='overs'){for(let i=0;i<6;i++)defended=applyCricket(defended,ball(defended));}
 else{defended=applyCricket(defended,ball(defended,0,'none','bowled'));defended=applyCricket(defended,ball(defended,0,'none','bowled'));}
 assert.equal(status.matchStatus({...fixture,cricket_state:defended}),'completed');
}

let verified=applyCricket(game,{type:'verify'});assert.equal(verified.verified,true);verified=applyCricket(verified,{type:'undo'});assert.equal(verified.verified,undefined);assert.throws(()=>applyCricket(verified,{type:'verify'}));
let verifyRpcCalls=0;const verifyVersion='2026-12-04T00:00:00.000Z';const actionExports={};new Function('require','exports',ts.transpileModule(fs.readFileSync('app/admin/cricket-actions.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(name=>name==='next/cache'?{revalidatePath:()=>{}}:name==='@/lib/cricket'?cricket:name==='@/lib/supabase/admin'?{requireScoreEditor:async()=>({db:{from:()=>({select(){return this;},eq(){return this;},single:async()=>({data:{id:'81f27c02-25a0-43e7-9503-2f996ef46ca0',sport:'cricket',team_a:'A',team_b:'B',score_summary:null,cricket_state:game,updated_at:verifyVersion}})}),rpc:async()=>{verifyRpcCalls++;return {data:verifyVersion,error:null};}}})}:require(name),actionExports);
const verifyRequest={id:'81f27c02-25a0-43e7-9503-2f996ef46ca0',expected:verifyVersion,command:{type:'verify'}};
assert.equal((await actionExports.scoreCricket(verifyRequest)).ok,false);assert.equal(verifyRpcCalls,0);const verifiedAction=await actionExports.scoreCricket({...verifyRequest,reverified:true});assert.equal(verifiedAction.ok,true);assert.equal(verifiedAction.state.verified,true);assert.equal(verifyRpcCalls,1);
console.log('Passed cricket result verification, unfinished-match rejection, server acknowledgement and undo revocation.');

// A database-backed action harness: RPC does the atomic check, just like production.
let savedGame=applyCricket(null,{type:'setup',overs:2,players:3,firstBat:'a'});
let revision='2026-12-07T00:00:00.123456+00:00';let writes=0;let rpcFailure=null;let badAcknowledgement=false;
const persistedActions={};
new Function('require','exports',ts.transpileModule(fs.readFileSync('app/admin/cricket-actions.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(name=>name==='next/cache'?{revalidatePath:()=>{}}:name==='@/lib/cricket'?cricket:name==='@/lib/supabase/admin'?{requireScoreEditor:async()=>({db:{from:()=>({select(){return this;},eq(){return this;},single:async()=>({data:{sport:'cricket',team_a:'A',team_b:'B',score_summary:null,cricket_state:savedGame,updated_at:revision},error:null})}),rpc:async(_name,args)=>{
 if(rpcFailure)return {error:{code:rpcFailure},data:null};
 // Keep all six fractional digits in this test rather than rounding through JS Date.
 if(args.expected_updated_at.replace('Z','+00:00')!==revision)return {error:{code:'40001'},data:null};
 savedGame=args.new_state;writes++;revision=`2026-12-07T00:00:00.${123456+writes}+00:00`;
 return {data:badAcknowledgement?null:revision,error:null};
}}})}:require(name),persistedActions);
const request=command=>({id:verifyRequest.id,expected:revision,command});
const sameName={type:'ball',ball:{striker:'Same',nonStriker:'Same',bowler:'Bowler',runs:4,extra:'none',dismissal:'none',outBatter:''}};
assert.equal((await persistedActions.scoreCricket(request(sameName))).ok,false);assert.equal(writes,0);
// Equivalent UTC timestamp strings must not falsely report another scorer.
const first=request(ball(savedGame,1));first.expected=first.expected.replace('+00:00','Z');
let response=await persistedActions.scoreCricket(first);assert.equal(response.ok,true);assert.equal(inningsScore(savedGame,0).total,1);
const stale=request(ball(savedGame,4));
response=await persistedActions.scoreCricket(request(ball(savedGame,2)));assert.equal(response.ok,true);
response=await persistedActions.scoreCricket(stale);assert.equal(response.ok,false);assert.equal(writes,2);assert.equal(inningsScore(savedGame,0).total,3);
// A different update in the same millisecond must still conflict.
const microStale=request(ball(savedGame));microStale.expected=microStale.expected.replace('123458','123457');assert.equal((await persistedActions.scoreCricket(microStale)).ok,false);assert.equal(writes,2);
rpcFailure='42501';assert.equal((await persistedActions.scoreCricket(request(ball(savedGame)))).ok,false);assert.equal(writes,2);rpcFailure=null;
badAcknowledgement=true;assert.equal((await persistedActions.scoreCricket(request(ball(savedGame)))).ok,false);
console.log('Passed persisted cricket actions: duplicate names, consecutive saves, timestamp representations, microsecond conflicts, denied writes and missing save acknowledgement.');

const chTypes={};new Function('require','exports',ts.transpileModule(fs.readFileSync('lib/cricheroes-types.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(require,chTypes);
const resultModule={};new Function('require','exports',ts.transpileModule(fs.readFileSync('lib/match-result.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(name=>name==='./cricket'?cricket:name==='./sport-score'?sportScores:name==='./cricheroes-types'?chTypes:require(name),resultModule);
for(const firstBat of ['a','b']){
 const chasing=firstBat==='a'?'b':'a';
 for(const scenario of ['chase','defend','tie']){
  let resultGame=applyCricket(null,{type:'setup',overs:1,players:3,firstBat});
  for(let i=0;i<6;i++)resultGame=applyCricket(resultGame,ball(resultGame,i===0?4:0));
  assert.equal(cricket.cricketResult(resultGame),null);
  resultGame=applyCricket(resultGame,{type:'next'});
  if(scenario==='chase')resultGame=applyCricket(resultGame,ball(resultGame,6));
  else for(let i=0;i<6;i++)resultGame=applyCricket(resultGame,ball(resultGame,i===0&&scenario==='tie'?4:0));
  const expected=scenario==='chase'?chasing:scenario==='tie'?'draw':firstBat;
  assert.equal(cricket.cricketResult(resultGame).outcome,expected);
  const automatic=applyCricket(resultGame,{type:'verify',outcome:'auto'});
  assert.equal(cricket.cricketResult(automatic).outcome,expected);
  assert.equal(resultModule.matchResult({...fixture,team_a:'Team A',team_b:'Team B',cricket_state:automatic}).winner,expected==='draw'?null:expected==='a'?'Team A':'Team B');
  assert.throws(()=>applyCricket(resultGame,{type:'verify',outcome:'a',reason:' '}),/reason/);
  for(const outcome of ['a','b','draw']){
   const corrected=applyCricket(resultGame,{type:'verify',outcome,reason:'Match officials confirmed a correction'});
   assert.equal(cricket.cricketResult(corrected).outcome,outcome);
   assert.equal(resultModule.matchResult({...fixture,team_a:'Team A',team_b:'Team B',cricket_state:corrected}).winner,outcome==='draw'?null:outcome==='a'?'Team A':'Team B');
   const reset=applyCricket(corrected,{type:'verify',outcome:'auto'});assert.equal(reset.resultOverride,undefined);assert.equal(cricket.cricketResult(reset).outcome,expected);
   const undone=applyCricket(corrected,{type:'undo'});assert.equal(undone.resultOverride,undefined);assert.equal(undone.verified,undefined);
  }
 }
}
assert.throws(()=>applyCricket(applyCricket(null,setup),{type:'verify',outcome:'b',reason:'Official correction'}),/Finish the match/);
console.log('Passed automatic cricket winners for either batting order: chase, defended total and tie; reason-required corrections; public winner consistency; automatic reset and undo.');
