import assert from 'node:assert/strict';import fs from 'node:fs';import ts from 'typescript';import {createRequire} from 'node:module';const require=createRequire(import.meta.url);const c={};new Function('require','exports',ts.transpileModule(fs.readFileSync('lib/cricket.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(require,c);
const snapshot=JSON.parse(fs.readFileSync('scripts/cricket-2026-snapshot.json','utf8'));
let state=c.cricketSchema.parse({version:1,overs:16,players:11,firstBat:'b',legacySummary:null,innings:[{snapshot,balls:[]}]});
assert.equal(c.inningsScore(state,0).total,85);assert.equal(c.inningsScore(state,0).wickets,6);assert.equal(c.inningsScore(state,0).legal,87);assert.equal(c.inningsScore(state,0).ended,false);
assert.equal(c.cricketSummary(state,'2024','2026'),'2026: 85/6 (14.3/16 ov)');
const ball={striker:'New batter',nonStriker:'Mohd Sajid',bowler:'Abu Shad',runs:4,extra:'none',dismissal:'none',outBatter:''};
const original=structuredClone(state);state=c.applyCricket(state,{type:'ball',ball});assert.equal(c.inningsScore(state,0).total,89);assert.equal(c.inningsScore(state,0).legal,88);assert.equal(c.inningsScore(state,0).bowling.find(b=>b.name==='Abu Shad').runs,19);
state=c.applyCricket(state,{type:'undo'});assert.deepEqual(state,original);
for(let i=0;i<9;i++){const s=c.inningsScore(state,0);state=c.applyCricket(state,{type:'ball',ball:{...ball,striker:s.striker||'New batter',nonStriker:s.nonStriker||'New partner',bowler:i<3?'Abu Shad':'Zeeshan',runs:0}});}
assert.equal(c.inningsScore(state,0).legal,96);assert.equal(c.inningsScore(state,0).ended,true);assert.throws(()=>c.applyCricket(state,{type:'ball',ball}));
assert.equal(c.inningsScore(state,0).bowling.find(b=>b.name==='Abu Shad').maidens,0);
state=c.applyCricket(state,{type:'next'});assert.equal(c.inningsScore(state,1).target,86);assert.equal(state.overs,16);
assert.equal(c.cricketSnapshotSchema.safeParse({...snapshot,total:86}).success,false);
console.log('Passed imported 85/6 at 14.3: exact batting/bowling/extras, further scoring, undo, 16-over limit, second-innings target and no fabricated prior deliveries.');

const finalSnapshot=JSON.parse(fs.readFileSync('scripts/cricket-2026-final-innings.json','utf8'));
let final=c.cricketSchema.parse({version:1,overs:16,players:11,firstBat:'b',legacySummary:null,innings:[{snapshot:finalSnapshot,balls:[]}]});
assert.equal(c.inningsScore(final,0).total,94);assert.equal(c.inningsScore(final,0).wickets,7);assert.equal(c.inningsScore(final,0).ended,true);
assert.equal(c.inningsScore(final,0).batting.find(b=>b.name==='Mohd Sajid').runs,32);assert.equal(c.inningsScore(final,0).bowling.find(b=>b.name==='Zeeshan').runs,19);
final=c.applyCricket(final,{type:'next'});assert.equal(c.inningsScore(final,1).target,95);assert.equal(final.overs,16);
console.log('Passed final first-innings snapshot: 94/7 in 16 overs, Sajid 32, Zeeshan 19 conceded, and target 95.');

const chaseSnapshot=JSON.parse(fs.readFileSync('scripts/cricket-2024-second-innings.json','utf8'));
let chase=c.cricketSchema.parse({...final,innings:[final.innings[0],{snapshot:chaseSnapshot,balls:[]}]});
const savedChase=structuredClone(chase);const chaseScore=c.inningsScore(chase,1);
assert.equal(chaseScore.total,18);assert.equal(chaseScore.legal,12);assert.equal(chaseScore.wickets,0);assert.equal(chaseScore.target,95);assert.equal(chaseScore.ended,false);
assert.equal(chaseScore.target-chaseScore.total,77);assert.equal(chase.overs*6-chaseScore.legal,84);
chase=c.applyCricket(chase,{type:'ball',ball:{...ball,striker:'Saad Anjum',nonStriker:'Abdul Qadir',bowler:'Sharif Afzal',runs:1}});
assert.equal(c.inningsScore(chase,1).total,19);assert.equal(c.inningsScore(chase,1).legal,13);assert.deepEqual(chase.innings[0],savedChase.innings[0]);
assert.deepEqual(c.applyCricket(chase,{type:'undo'}),savedChase);
console.log('Passed second innings 18/0 in 2 overs: target 95, 77 from 84 balls, continued scoring/undo and preserved first innings.');
