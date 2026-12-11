import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
function compile(file,imports={}){const out={};new Function('require','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText)(n=>imports[n]??require(n),out);return out;}
const cricket=compile('lib/cricket.ts');
const score=compile('lib/sport-score.ts');
const result=compile('lib/match-result.ts',{'./cricket':cricket,'./sport-score':score});
const data=JSON.parse(fs.readFileSync('lib/batch-points-data.json'));
const p=compile('lib/batch-points.ts',{'./batch-points-data.json':data,'./match-result':result});
const event={id:'test',sport:'badminton',category:'Girls',format:'Doubles',source:'test',entries:[
 {name:'Mixed champions',batches:['PG','2024'],rank:1},
 {name:'Same-batch runners-up',batches:['2023','2023'],rank:2},
 {name:'Mixed other pair',batches:['2022','2025'],rank:null},
 {name:'Another 2024 pair',batches:['2024','2024'],rank:4},
 {name:'Unknown',batches:[null],rank:1},
]};
const rows=p.batchStandings([event]);const row=b=>rows.find(x=>x.batch===b);
assert.equal(row('PG').points,3);assert.equal(row('2024').points,3);assert.equal(row('2023').points,2);
assert.equal(row('2022').points,1);assert.equal(row('2025').points,1);assert.equal(row('2026').points,0);
assert.equal(rows.reduce((n,x)=>n+x.points,0),10);assert.equal(row('2022').rank,row('2025').rank);
assert.equal(row('2024').contributions.length,1);
const repeated={...event,entries:[{name:'Fourth',batches:['2022'],rank:4},{name:'Winner',batches:['2022'],rank:1},{name:'Fifth',batches:['2022'],rank:5}]};
const only=p.batchStandings([repeated]).find(r=>r.batch==='2022');assert.equal(only.points,3);assert.equal(only.contributions.length,1);assert.equal(only.contributions[0].entry.name,'Winner');
assert.equal(p.pointsFor(3),1);assert.equal(p.pointsFor(12),1);
const final={id:'new-final',sport:'badminton',category:'Boys',team_a:'A (2022) & B (2024)',team_b:'C (2023) & D (2023)',stage:'Doubles · Final',published:true,score_summary:'OLYMPIA_SCORE:'+JSON.stringify({v:1,a:null,b:null,sets:[[21,15],[21,12]],outcome:'a',note:'',verified:true}),match_status:'completed'};
const early={...final,id:'early',team_a:'E (2025) & F (2025)',team_b:final.team_a,stage:'Doubles · Semi-final'};
const newEvents=p.pointsEvents([final,early]);const added=newEvents.find(e=>e.fixtureId==='new-final');assert(added);assert.equal(added.entries.length,3);
assert.equal(p.batchStandings([added]).find(r=>r.batch==='2025').points,1);
assert.equal(p.pointsEvents([{...final,published:false}]).length,data.length);
assert.equal(p.pointsEvents([{...final,stage:'TEST ONLY · Doubles · Final'}]).length,data.length);
assert.equal(p.pointsEvents([{...final,score_summary:final.score_summary.replace('"verified":true','"verified":false')}]).length,data.length);
assert.equal(p.pointsEvents([{...final,stage:'Doubles · Semi-final'}]).length,data.length);
assert.equal(p.pointsEvents([{...final,sport:'volleyball',category:'Boys',stage:'Team · Final'}]).length,data.length);
assert.equal(data.length,16);
for(const e of data){assert.equal(new Set(e.entries.map(a=>a.name)).size,e.entries.length,e.id);assert.equal(e.entries.filter(a=>a.rank===1).length,1,e.id);assert.equal(e.entries.filter(a=>a.rank===2).length,1,e.id);}
for(const row of p.batchStandings(data))assert.equal(new Set(row.contributions.map(c=>c.event.id)).size,row.contributions.length,'One best finish per event: '+row.batch);
const chess=data.find(e=>e.id==='boys-chess-singles');assert.deepEqual(chess.entries.find(a=>a.rank===2).batches,['2021']);
const relay=data.find(e=>e.id==='girls-relay-race-team');assert.equal(relay.entries.length,3);assert.equal(p.batchStandings([relay]).find(r=>r.batch==='2023').points,3);assert.equal(p.batchStandings([relay]).find(r=>r.batch==='2024').points,2);assert.equal(p.batchStandings([relay]).find(r=>r.batch==='2025').points,1);
const carrom=data.find(e=>e.id==='girls-carrom-doubles');assert.equal(carrom.entries.length,4);assert.deepEqual(carrom.entries.find(a=>a.rank===1).batches,['2023','2023']);assert.deepEqual(carrom.entries.find(a=>a.rank===2).batches,['2022','2022']);
assert.equal(p.batchStandings([carrom]).find(r=>r.batch==='2023').points,3);
assert.equal(p.batchStandings([carrom]).find(r=>r.batch==='2022').points,2);
assert(data.filter(e=>e.format==='Team').every(e=>e.entries.every(a=>a.batches.every(Boolean))));
console.log('Passed 3/2/1 scoring, mixed/same-batch doubles, highest finish per batch/event, shared ranks, unknown batches, verified-final eligibility, trial exclusion, duplicate-event exclusion and poster corrections.');
console.log('Current provisional totals:',p.batchStandings(data).map(r=>`${r.batch}: ${r.points}`).join(', '));
