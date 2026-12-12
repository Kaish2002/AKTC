import type {Match} from './content-types';
import {batchStandings,pointsEvents,type PointsEvent} from './batch-points';

// Post-event ("after Olympia") concepts. Everything here is derived from the same verified
// points data as /points, so the closing pages never disagree with the standings table.

export const NEXT_EDITION={
 year:2027,
 // Placeholder target for the "see you next year" countdown: first day of the same week next year.
 startsAt:Date.parse('2027-12-05T09:00:00+05:30'),
};

const words=(s:string)=>s.split('-').map(w=>w==='tug'?'Tug':w==='of'?'of':w==='war'?'War':w[0].toUpperCase()+w.slice(1)).join(' ');
export const sportLabel=(e:PointsEvent)=>`${e.category==='Boys'?"Boys'":"Girls'"} ${words(e.sport)}${e.format==='Team'?'':' '+e.format.toLowerCase()}`;
const cleanName=(n:string)=>n.replace(/\s*\(Batch\s*[^)]*\)\s*/i,'').trim();
const batchOf=(entry:{name:string;batches:(string|null)[]})=>entry.batches.filter(Boolean).join(' & ')||null;

export type FarewellChampion={id:string;sport:string;event:string;category:string;winner:string;winnerBatch:string|null;runnerUp:string|null;team:boolean};
export type FarewellData=ReturnType<typeof farewellData>;

export function farewellData(matches:Match[]){
 const events=pointsEvents(matches);
 const standings=batchStandings(events).filter(r=>r.points>0);
 const champions:FarewellChampion[]=events.flatMap(e=>{
  const w=e.entries.find(x=>x.rank===1);if(!w)return [];
  const r=e.entries.find(x=>x.rank===2);
  return [{id:e.id,sport:e.sport,event:sportLabel(e),category:e.category,winner:e.format==='Team'?`Batch ${w.name}`:cleanName(w.name),winnerBatch:batchOf(w),runnerUp:r?(e.format==='Team'?`Batch ${r.name}`:cleanName(r.name)):null,team:e.format==='Team'}];
 });
 // People (not teams) who reached the podium in more than one event.
 const podiums=new Map<string,{name:string;batch:string|null;events:string[];golds:number}>();
 for(const e of events)if(e.format!=='Team')for(const x of e.entries)if(x.rank&&x.rank<=2){
  const key=cleanName(x.name).toLowerCase();const p=podiums.get(key)||{name:cleanName(x.name),batch:batchOf(x),events:[],golds:0};
  p.events.push(sportLabel(e));if(x.rank===1)p.golds++;podiums.set(key,p);
 }
 const multi=[...podiums.values()].filter(p=>p.events.length>1).sort((a,b)=>b.events.length-a.events.length||b.golds-a.golds);
 const entrants=events.reduce((n,e)=>n+e.entries.length,0);
 const sports=new Set(events.map(e=>e.sport)).size;
 const top=standings[0];const second=standings[1];
 const doubleTeams=[...new Set(champions.filter(c=>c.team).map(c=>c.winner))].map(w=>({winner:w,titles:champions.filter(c=>c.winner===w).map(c=>c.event)})).filter(t=>t.titles.length>1).sort((a,b)=>b.titles.length-a.titles.length);
 return {standings,champions,multi,doubleTeams,top,second,gap:top&&second?top.points-second.points:0,
  stats:{days:9,events:events.length,sports,entrants,golds:champions.length}};
}
