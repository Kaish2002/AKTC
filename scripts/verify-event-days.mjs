import fs from 'node:fs';import assert from 'node:assert/strict';import ts from 'typescript';import {createRequire} from 'node:module';const require=createRequire(import.meta.url);
function load(file,imports={}){const out={};new Function('require','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(name=>imports[name]??require(name),out);return out;}
const cricket=load('lib/cricket.ts'),sport=load('lib/sport-score.ts');const result=load('lib/match-result.ts',{'./cricket':cricket,'./sport-score':sport,'./cricheroes-types':load('lib/cricheroes-types.ts')});const helpers=load('lib/event-days.ts',{'./match-result':result});const {indiaDay,eventDay,eventBucket,datedMatchBucket,upcomingDay,latestWinner}=helpers;const {events}=load('lib/data.ts');
const now=Date.parse('2026-12-05T06:30:00Z'),today=eventDay(5);
const fixture={id:'m1',sport:'volleyball',category:'Boys',team_a:'2023',team_b:'Teachers',stage:'Team · Quarter-final · A',published:true,match_status:'upcoming',score_summary:null,starts_at:'2026-12-05T10:30:00+05:30'};
assert.equal(indiaDay(new Date('2026-12-04T18:29:59Z')),eventDay(4));assert.equal(indiaDay(new Date('2026-12-04T18:30:00Z')),today);
assert.equal(upcomingDay(events,[fixture],eventDay(4),now-86400000),today);assert.equal(upcomingDay(events,[fixture],today,now),today);
// Passing a start time/date does not invent live coverage or a result.
assert.equal(datedMatchBucket(fixture,events,today,now),'upcoming');assert.equal(datedMatchBucket(fixture,events,eventDay(6),now+86400000),'upcoming');assert.equal(datedMatchBucket({...fixture,match_status:'live'},events,today,now),'live');
const scored={...fixture,score_summary:sport.encodeSportScore({v:1,a:null,b:null,sets:[[25,18]],outcome:'ongoing',note:''},'volleyball')};assert.equal(datedMatchBucket(scored,events,today,now),'upcoming');
assert.equal(datedMatchBucket({...fixture,match_status:'live',starts_at:null},events,today,now),'live');
const declaration='2026-12-05T06:00:00.000Z',declared=Date.parse(declaration);
function winner(base,time=declaration){return {...base,score_summary:sport.encodeSportScore({v:1,a:null,b:null,sets:[[25,18]],outcome:'a',note:'',verified:true,declaredAt:time},'volleyball')};}
const final=winner(fixture);
assert.equal(datedMatchBucket(final,events,today,declared),'live');assert.equal(datedMatchBucket(final,events,today,declared+299999),'live');assert.equal(datedMatchBucket(final,events,today,declared+300000),'completed');assert.equal(datedMatchBucket(final,events,eventDay(13),declared+8*86400000),'completed');
assert.equal(datedMatchBucket({...final,score_summary:sport.encodeSportScore({v:1,a:null,b:null,sets:[[25,18]],outcome:'a',note:''},'volleyball')},events,today,now),'upcoming');
// A sport with no fixtures remains on the next day's event list. A live fixture leaves Upcoming.
assert.equal(upcomingDay([events[0]],[{...fixture,match_status:'live'}],today,now),null);assert.equal(upcomingDay([events[0]],[final],today,now),null);assert.equal(upcomingDay([events[0]],[],eventDay(4),now-86400000),today);
assert.equal(eventBucket({...events[0],status:'cancelled'},today),null);assert.equal(eventBucket(events[0],today),'upcoming');
const next={...fixture,id:'m2',team_a:'2022',team_b:'2025',starts_at:'2026-12-05T13:00:00+05:30'};
assert.equal(latestWinner([final,next],events,declared+299999).match.id,'m1');assert.equal(latestWinner([final,next],events,declared+300000),null);
// Last result stays for the day, but expires at midnight IST.
assert.equal(latestWinner([final],events,now).lastOfDay,true);assert.equal(latestWinner([final],events,Date.parse('2026-12-05T18:29:59Z')).match.id,'m1');assert.equal(latestWinner([final],events,Date.parse('2026-12-05T18:30:00Z')),null);
const later=winner(next,'2026-12-05T06:29:00.000Z');assert.equal(latestWinner([final,later],events,now).match.id,'m2');
const trial=winner({...fixture,id:'trial',stage:'TEST ONLY · Final'},'2026-12-05T06:29:30.000Z');assert.equal(latestWinner([final,trial],events,now).match.id,'m1');assert.equal(latestWinner([trial],events,now).trial,true);
const draw={...final,score_summary:sport.encodeSportScore({v:1,a:null,b:null,sets:[[25,25]],outcome:'draw',note:'',verified:true,declaredAt:declaration},'volleyball')};assert.equal(latestWinner([draw],events,now),null);
const tournament=load('lib/tournament.ts');const publication=load('lib/published-results.ts',{'./event-days':helpers,'./match-result':result,'./tournament':tournament});assert.equal(publication.completedResultFixtures([trial],events,now,true).length,0);assert.equal(publication.completedResultFixtures([final],events,declared+300000).length,1);assert.equal(publication.completedResultFixtures([final],events,declared+299999).length,0);
console.log('Passed explicit live start/pause, pending-date safety, next-day event selection, exact five-minute transition, permanent Completed results, winner replacement, final-result day pin, midnight expiry and trial separation.');
// Server action rejects unauthorised and invalid status changes and preserves concurrency guard.
let authorised=false,calls=[],rpcError=null;const actions=load('app/admin/live-actions.ts',{'next/cache':{revalidatePath(){}},'@/lib/supabase/admin':{requireScoreEditor:async()=>{if(!authorised)throw Error('Denied');return {db:{rpc:async(name,args)=>{calls.push([name,args]);return {error:rpcError};}}};}}});
function command(status='live'){const f=new FormData();f.set('id','dec04010-0000-4000-8000-000000000001');f.set('expected_updated_at',declaration);f.set('status',status);return f;}
assert.equal((await actions.changeLiveStatus({},command())).ok,false);assert.equal(calls.length,0);authorised=true;assert.equal((await actions.changeLiveStatus({},command('completed'))).ok,false);assert.equal(calls.length,0);assert.equal((await actions.changeLiveStatus({},command())).ok,true);assert.equal(calls[0][0],'set_olympia_match_live');assert.equal(calls[0][1].expected_updated_at,declaration);rpcError={code:'40001'};assert.match((await actions.changeLiveStatus({},command('upcoming'))).message,/Reload/);console.log('Passed live-control action authorisation, invalid status rejection, bounded RPC arguments and stale-update handling.');

// Tournament level outranks recording time, including finals recorded before early rounds.
const stages=['Singles · League / early rounds · Round 1','Singles · Round of 16','Team · Quarter-final · A','Team · Semi-final · SF1','Singles · Third-place play-off','Doubles · Final'];
const roundFixtures=stages.map((stage,i)=>winner({...fixture,id:'round-'+i,stage},new Date(declared-i*60000).toISOString()));
const ranked=publication.completedResultFixtures(roundFixtures,events,now);
assert.deepEqual(ranked.map(m=>m.id),['round-5','round-4','round-3','round-2','round-1','round-0']);
assert.deepEqual([...roundFixtures].sort(publication.compareCompletedRounds).map(m=>m.id),ranked.map(m=>m.id));
const newerFinal=winner({...fixture,id:'new-final',stage:'Team · Final'},new Date(declared+60000).toISOString());
assert.equal(publication.completedResultFixtures([...roundFixtures,newerFinal],events,now)[0].id,'new-final');
assert.equal(roundFixtures[0].id,'round-0');
console.log('Passed final-first round ordering regardless of declaration time and newest-first ordering within the same round.');

const homeSchedule=load('lib/home-schedule.ts',{'./event-days':helpers});
assert.equal(homeSchedule.homeScheduleDay(events,now),5);
assert.equal(homeSchedule.homeScheduleDay(events,Date.parse('2026-12-05T18:30:00Z')),6);
assert.equal(homeSchedule.homeScheduleDay(events,Date.parse('2026-12-01T06:00:00Z')),5);
assert.equal(homeSchedule.homeScheduleDay(events,Date.parse('2026-12-14T06:00:00Z')),null);
const planned=[{...events[0],start:6,end:6,status:'cancelled'},{...events[0],start:7,end:7,status:'completed'},{...events[0],start:8,end:10,status:'scheduled'}];
assert.equal(homeSchedule.homeScheduleDay(planned,now),8);
assert.equal(homeSchedule.homeScheduleDay(planned,Date.parse('2026-12-08T06:00:00Z')),8);
assert.equal(homeSchedule.homeScheduleDay([],now),null);
console.log('Passed homepage today-first selection, IST midnight rollover, skipped empty/cancelled/completed days, ongoing event windows and festival end.');
// Bracket connections follow recorded winners rather than fixture dates or source order.
const board=load('lib/results-board.ts',{'./match-result':result,'./tournament':tournament,'./published-results':publication});
const qA=winner({...fixture,id:'qa',team_a:'A',team_b:'Teachers',stage:'Team · Quarter-final · A'});
const qD=winner({...fixture,id:'qd',team_a:'PG',team_b:'2021',stage:'Team · Quarter-final · D'});
const qB=winner({...fixture,id:'qb',team_a:'B',team_b:'2025',stage:'Team · Quarter-final · B'});
const qC=winner({...fixture,id:'qc',team_a:'C',team_b:'2026',stage:'Team · Quarter-final · C'});
const sfA=winner({...fixture,id:'sfa',team_a:'A',team_b:'PG',stage:'Team · Semi-final · SF1'});
const sfB=winner({...fixture,id:'sfb',team_a:'C',team_b:'B',stage:'Team · Semi-final · SF2'});
const titleMatch=winner({...fixture,id:'title',team_a:'A',team_b:'C',stage:'Team · Final'});
const complete=[sfB,qC,titleMatch,qB,qA,sfA,qD];
assert.deepEqual(board.volleyballResultsBracket(complete).quarters.map(m=>m.id),['qa','qd','qc','qb']);
assert.deepEqual(board.volleyballResultsBracket(complete).semis.map(m=>m.id),['sfa','sfb']);
assert.equal(board.volleyballResultsBracket(complete.slice(1)),null);
assert.equal(board.volleyballResultsBracket(complete.map(m=>m.id==='sfa'?{...m,team_b:'Unknown'}:m)),null);
assert.equal(board.volleyballResultsBracket([...complete,trial]).final.id,'title');
assert.equal(board.resultRoundLabel({...fixture,stage:'Singles · League / early rounds · Round 1'}),'Round 1');
console.log('Passed connected knockout bracket ordering, incomplete/unknown pairing fallback, trial exclusion and Round 1 table labels.');

const earlyOld=winner({...fixture,id:'early-1',stage:'Singles · League / early rounds · Round 1'},declaration);
const earlyLater=winner({...fixture,id:'early-4',stage:'Singles · League / early rounds · Round 4'},new Date(declared-60000).toISOString());
assert.deepEqual([earlyOld,earlyLater].sort(publication.compareCompletedRounds).map(m=>m.id),['early-4','early-1']);
console.log('Passed numbered early-round ordering independently of declaration time.');

const dayThree=eventDay(7);const dayThreeNow=Date.parse('2026-12-07T03:00:00Z');
const dayThreeEvents=events.filter(e=>e.start<=7&&e.end>=7&&e.status!=='completed'&&e.status!=='cancelled');
assert.deepEqual(dayThreeEvents.map(e=>e.sport).sort(),['cricket','dodgeball','lemon-race','relay-race','sack-race']);
assert.equal(homeSchedule.homeScheduleDay(events,dayThreeNow),7);
assert.equal(upcomingDay(events,[],dayThree,dayThreeNow),dayThree);
assert.equal(events.find(e=>e.id==='b-cri').time,'9:00 AM');
console.log('Passed five Day 3 upcoming sports, homepage Dodgeball inclusion and Cricket 9 AM start.');

const held=winner({...fixture,id:'028a14e1-a50b-4959-b2b1-b9db80241409',team_a:'2021',team_b:'Teachers'},'2026-12-07T11:30:35.869Z');
const beforeMidnight=Date.parse('2026-12-07T23:59:59.999+05:30');const midnight=beforeMidnight+1;
assert.equal(datedMatchBucket(held,events,eventDay(7),beforeMidnight),'live');
assert.equal(datedMatchBucket(held,events,eventDay(8),midnight),'completed');
assert.equal(datedMatchBucket({...held,id:'another-match'},events,eventDay(7),beforeMidnight),'completed');
assert.equal(publication.completedResultFixtures([held],events,beforeMidnight).length,0);
assert.equal(publication.completedResultFixtures([held],events,midnight).length,1);
console.log('Passed Teachers vs 2021 Live result hold through 11:59 PM IST, exact midnight expiry and unchanged timing for other matches.');

const pgHeld=winner({...fixture,id:'2eb8d857-6d64-46c3-8ce1-8a0dd2340b66',team_a:'PG',team_b:'2023'},'2026-12-08T10:52:06.363Z');
const pgMidnight=Date.parse('2026-12-09T00:00:00+05:30');
assert.equal(datedMatchBucket(pgHeld,events,eventDay(8),pgMidnight-1),'live');
assert.equal(datedMatchBucket(pgHeld,events,eventDay(9),pgMidnight),'completed');
assert.equal(datedMatchBucket({...pgHeld,id:'unrelated'},events,eventDay(8),pgMidnight-1),'completed');
console.log('Passed PG vs 2023 Live hold through 8 December, exact midnight IST expiry and isolation from other results.');
