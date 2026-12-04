import fs from 'node:fs';import assert from 'node:assert/strict';import ts from 'typescript';import {createRequire} from 'node:module';const require=createRequire(import.meta.url);
function load(file,imports={}){const out={};new Function('require','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(name=>imports[name]??require(name),out);return out;}
const cricket=load('lib/cricket.ts'),sport=load('lib/sport-score.ts');const status=load('lib/match-status.ts',{'./cricket':cricket,'./sport-score':sport});const resultHelpers=load('lib/match-result.ts',{'./cricket':cricket,'./sport-score':sport});const {indiaDay,eventDay,eventBucket,datedMatchBucket}=load('lib/event-days.ts',{'./match-status':status,'./match-result':resultHelpers});const {events}=load('lib/data.ts');
const on=day=>eventDay(day);const list=(day,tab)=>events.filter(e=>eventBucket(e,on(day))===tab);
assert.equal(list(4,'upcoming').length,4);assert.deepEqual(list(4,'upcoming').map(e=>e.start),[5,5,5,5]);assert.equal(list(4,'live').length,0);assert.equal(list(4,'completed').length,0);
assert.equal(list(5,'upcoming').length,5);assert.ok(list(5,'upcoming').every(e=>e.start===6));assert.equal(list(5,'live').length,4);assert.equal(list(5,'completed').length,0);
assert.equal(list(6,'completed').length,4);assert.ok(list(6,'live').every(e=>e.start===6));
const cricketEvent=events.find(e=>e.id==='b-cri');for(let day=7;day<=10;day++)assert.equal(eventBucket(cricketEvent,on(day)),'live');assert.equal(eventBucket(cricketEvent,on(11)),'completed');assert.equal(eventBucket(cricketEvent,on(8))==='upcoming',false);
assert.equal(list(13,'upcoming').length,0);assert.equal(list(14,'completed').length,22);assert.equal(list(14,'live').length,0);
assert.equal(indiaDay(new Date('2026-12-04T18:29:59Z')),on(4));assert.equal(indiaDay(new Date('2026-12-04T18:30:00Z')),on(5));assert.equal(indiaDay(new Date('2026-12-05T18:30:00Z')),on(6));
assert.equal(eventBucket({...events[0],status:'completed'},on(5)),'live');assert.equal(eventBucket({...events[0],status:'cancelled'},on(5)),null);
const match={sport:'volleyball',category:'Boys',match_status:'completed',score_summary:null,starts_at:'2026-12-05T08:00:00+05:30'};
assert.equal(datedMatchBucket(match,events,on(3)),null);assert.equal(datedMatchBucket(match,events,on(4)),'upcoming');assert.equal(datedMatchBucket(match,events,on(5)),'live');assert.equal(datedMatchBucket(match,events,on(6)),'completed');
assert.equal(datedMatchBucket({...match,starts_at:null},events,on(5)),'live');assert.equal(datedMatchBucket({...match,starts_at:null},events,on(6)),'completed');
for(let day=1;day<=15;day++){for(const e of list(day,'upcoming'))assert.equal(e.start,day+1);for(const e of list(day,'completed'))assert.ok(e.end<day);for(const e of list(day,'live'))assert.ok(e.start<=day&&e.end>=day);}
console.log('Passed daily sports tabs: tomorrow-only line-up, 5/6 December handover, midnight IST, multi-day events, delayed completion, cancellations, fixture dates and week-end empty states.');

// Declaring a winner must never send today's dated test into Upcoming or Completed.
const testMatch={...match,sport:'carrom',category:'Girls',starts_at:'2026-12-04T12:30:00+05:30',score_summary:sport.encodeSportScore({v:1,a:null,b:null,sets:[],outcome:'a',note:'TEST ONLY'},'carrom')};
assert.equal(datedMatchBucket(testMatch,events,on(4)),'live');assert.equal(datedMatchBucket(testMatch,events,on(5)),'completed');

const declaration='2026-12-04T08:00:00.000Z';const declarationMs=Date.parse(declaration);
const finalMatch={...testMatch,score_summary:sport.encodeSportScore({v:1,a:null,b:null,sets:[],outcome:'a',note:'TEST ONLY',verified:true,declaredAt:declaration},'carrom')};
assert.equal(datedMatchBucket(finalMatch,events,on(4),declarationMs),'live');assert.equal(datedMatchBucket(finalMatch,events,on(4),declarationMs+299999),'live');assert.equal(datedMatchBucket(finalMatch,events,on(4),declarationMs+300000),'completed');
assert.equal(datedMatchBucket({...finalMatch,score_summary:testMatch.score_summary},events,on(4),declarationMs+600000),'live');
const legacyVerified={...testMatch,updated_at:declaration,score_summary:sport.encodeSportScore({v:1,a:null,b:null,sets:[],outcome:'draw',note:'',verified:true},'carrom')};assert.equal(datedMatchBucket(legacyVerified,events,on(4),declarationMs+300000),'completed');
console.log('Passed exact five-minute verified result rollover, draw/legacy timestamps and unverified-result protection.');
const tournament=load('lib/tournament.ts');
const resultPublication=load('lib/published-results.ts',{'./event-days':{datedMatchBucket,indiaDay},'./match-result':resultHelpers,'./tournament':tournament});
const completedTrial={...finalMatch,id:'trial',published:true,stage:'TEST ONLY · Final'};
const completedOfficial={...finalMatch,id:'final',published:true,stage:'Singles · Final'};
const semi={...completedOfficial,id:'semi',stage:'Semi-final'};
const hidden={...completedOfficial,id:'hidden',published:false};
const pending={...completedOfficial,id:'pending',score_summary:testMatch.score_summary};
const resultTime=declarationMs+300000;
assert.equal(resultPublication.completedResultFixtures([completedTrial],events,resultTime).length,1);
assert.equal(resultPublication.completedResultFixtures([completedTrial],events,declarationMs+299999).length,0);
assert.deepEqual(resultPublication.completedResultFixtures([completedTrial,completedOfficial,semi,hidden,pending],events,resultTime,true).map(m=>m.id),['final']);
assert.equal(resultPublication.completedResultFixtures([pending,hidden],events,resultTime).length,0);
console.log('Passed Results publication: completed verified trials included, five-minute window respected, pending/drafts excluded and trial/semifinal winners excluded from Champions.');
