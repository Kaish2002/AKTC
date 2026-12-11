import recorded from './batch-points-data.json';
import type {Match} from './content-types';
import type {Category} from './data';
import {matchResult} from './match-result';

export type PointsEntry={name:string;batches:(string|null)[];rank:number|null;finish?:string|null;members?:string[]};
export type PointsEvent={id:string;sport:string;category:Category;format:string;entries:PointsEntry[];source:string;fixtureId?:string;coverage?:string};
export type Contribution={event:PointsEvent;entry:PointsEntry;points:number};
export const batches=['2021','2022','2023','2024','2025','2026','PG','PG Dip.','Teachers'];
export const pointsFor=(rank:number|null)=>rank===1?3:rank===2?2:1;
export const finishLabel=(entry:PointsEntry)=>entry.rank===1?'1st':entry.rank===2?'2nd':entry.rank===3?'3rd':entry.finish||'Other participant';
const inferBatch=(name:string)=>name.match(/\b20\d{2}\b/)?.[0]||(/\bPG\s*Dip/i.test(name)?'PG Dip.':/\bPG\b/i.test(name)?'PG':/^Teachers$/i.test(name)?'Teachers':null);
const formatFor=(m:Match)=>/doubles/i.test(m.stage||'')?'Doubles':/singles/i.test(m.stage||'')?'Singles':'Team';
const eventId=(m:Match)=>`${m.category.toLowerCase()}-${m.sport}-${formatFor(m).toLowerCase()}`;

// A completed event awards each entrant once, regardless of matches played.
// New verified finals can join the table without awarding unfinished events.
export function pointsEvents(matches:Match[]):PointsEvent[]{
 const events:PointsEvent[]=structuredClone(recorded) as PointsEvent[];
 const official=matches.filter(m=>m.published&&!/test only|practice|trial/i.test(m.stage||''));
 for(const final of official){
  if(!/(?:^| · )Final(?:$| · )/i.test(final.stage||''))continue;
  const result=matchResult(final);if(!result?.verified||!result.winner||result.draw)continue;
  const existing=events.find(e=>e.fixtureId===final.id||e.id===eventId(final));
  if(existing)continue;
  const own=official.filter(m=>m.category===final.category&&m.sport===final.sport&&formatFor(m)===formatFor(final));
  const names=[...new Set(own.flatMap(m=>[m.team_a,m.team_b]))];
  events.push({id:eventId(final),sport:final.sport,category:final.category,format:formatFor(final),fixtureId:final.id,source:'Published verified final and recorded participants',entries:names.map(name=>({name,batches:formatFor(final)==='Doubles'?name.split(/\s*&\s*|\s+and\s+/i).map(inferBatch):[inferBatch(name)],rank:name===result.winner?1:name===final.team_a||name===final.team_b?2:null}))});
 }
 return events;
}

export function batchStandings(events:PointsEvent[]){
 const rows=new Map<string,{batch:string;first:number;second:number;other:number;points:number;contributions:Contribution[]}>();
 for(const batch of batches)rows.set(batch,{batch,first:0,second:0,other:0,points:0,contributions:[]});
 for(const event of events){
  const best=new Map<string,PointsEntry>();
  for(const entry of event.entries)for(const batch of new Set(entry.batches.filter((b):b is string=>!!b))){
   const previous=best.get(batch);
   if(!previous||(entry.rank??Infinity)<(previous.rank??Infinity))best.set(batch,entry);
  }
  // One highest finish per batch and event, including teams and doubles.
  // A mixed pair can credit both batches, but neither batch stacks entries.
  for(const [batch,entry] of best){
   const row=rows.get(batch)||{batch,first:0,second:0,other:0,points:0,contributions:[]};
   const points=pointsFor(entry.rank);row.points+=points;
   if(entry.rank===1)row.first++;else if(entry.rank===2)row.second++;else row.other++;
   row.contributions.push({event,entry,points});rows.set(batch,row);
  }
 }
 const sorted=[...rows.values()].sort((a,b)=>b.points-a.points||a.batch.localeCompare(b.batch));
 return sorted.map((row,index)=>({...row,rank:sorted.findIndex(other=>other.points===row.points)+1,tied:sorted.some((other,i)=>i!==index&&other.points===row.points)}));
}

export const pendingPointsEvents=[
 {category:'Boys',sport:'carrom',format:'Singles',detail:'Final result and complete participant list'},
 {category:'Boys',sport:'badminton',format:'Singles',detail:'Results pending; supplied poster is an announcement'},
 {category:'Boys',sport:'badminton',format:'Doubles',detail:'Results and pairs with batches'},
 {category:'Boys',sport:'football',format:'Team',detail:'Final result and participating teams'},
 {category:'Girls',sport:'kho-kho',format:'Team',detail:'Final result and participating teams'},
 {category:'Girls',sport:'carrom',format:'Singles',detail:'Final result and complete participant list; only an early-round result is recorded'},
 {category:'Girls',sport:'relay-race',format:'Team',detail:'Placings and participating teams'},
 {category:'Girls',sport:'volleyball',format:'Team',detail:'Final result and participating teams'},
 {category:'Girls',sport:'kabaddi',format:'Team',detail:'Final result and participating teams'},
];
