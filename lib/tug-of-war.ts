import type {Match} from './content-types';
import {matchResult} from './match-result';

// Boys tug of war day, Friday 11 Dec 2026. First pull at 9:00 AM IST, the same instant
// for every visitor whatever their own time zone is. Fixtures come from the official
// draw poster; results come from the Score desk when a matching fixture is published.
export const TUG_DAY={
 firstPull:Date.parse('2026-12-11T09:00:00+05:30'),
 // The homepage wears the tug of war theme for the whole of match day…
 showFrom:Date.parse('2026-12-11T00:00:00+05:30'),
 // …and returns to normal at midnight after it.
 showUntil:Date.parse('2026-12-12T00:00:00+05:30'),
 venue:'AKTC, AMU',
 fees:[['UG / Intern','₹100'],['PG','₹300']] as const,
};

export type TugSlot={id:string;label:string;blue:string|null;red:string|null;blueFrom?:string;redFrom?:string};

// Round one (A–D), then semi-finals and the final, exactly as on the draw poster.
export const TUG_DRAW={
 round1:[
  {id:'A',label:'Pull A',blue:'2022',red:null},
  {id:'B',label:'Pull B',blue:'2026',red:'PG'},
  {id:'C',label:'Pull C',blue:'2024',red:'2025'},
  {id:'D',label:'Pull D',blue:'2023',red:'2021'},
 ] as TugSlot[],
 semis:[
  {id:'SF1',label:'Semi-final 1',blue:null,red:null,blueFrom:'A',redFrom:'C'},
  {id:'SF2',label:'Semi-final 2',blue:null,red:null,blueFrom:'B',redFrom:'D'},
 ] as TugSlot[],
 final:{id:'F',label:'The Final',blue:null,red:null,blueFrom:'SF1',redFrom:'SF2'} as TugSlot,
};

// Results reported on the day (11 Dec). A verified Score desk result for the same pull wins over these.
// walkover: the pull never happened (no-show or conceded).
export const TUG_RESULTS:Record<string,{winner:'blue'|'red';note?:string;walkover?:boolean}>={
 B:{winner:'red'},
 C:{winner:'red',note:'2024 did not show up',walkover:true},
 D:{winner:'blue',note:'2021 did not show up',walkover:true},
 SF1:{winner:'blue'},
 SF2:{winner:'red',note:'PG gave a walkover',walkover:true},
 F:{winner:'blue'},
};

// Photos from the day, shown once the champions are decided.
export const TUG_PHOTOS={
 champions:{src:'/tug-of-war/champions-2022.jpg',alt:'Batch 2022, tug of war champions, celebrating on the ground'},
 moments:{src:'/tug-of-war/moments-2022.jpg',alt:'Batch 2022 players flexing beside the rope after the win'},
 finalists:{src:'/tug-of-war/finalists.jpg',alt:'Finalists Batch 2022 and Batch 2023 together after the final'},
};

export const tugWindow=(now:number)=>now>=TUG_DAY.showFrom&&now<TUG_DAY.showUntil;

// "Batch 2022", "2022 batch" and "2022" are the same side; so are "PG" and "P.G.".
export const tugKey=(name:string|null|undefined)=>(name||'').toUpperCase().replace(/BATCH|[\s.\-'’]/g,'');

export type TugState='waiting'|'ready'|'live'|'done'|'walkover';
export type TugResolved=TugSlot&{blueName:string|null;redName:string|null;winner:'blue'|'red'|null;state:TugState;match:Match|null;note?:string;walkover?:boolean};

const isTug=(m:Match)=>m.sport==='tug-of-war'&&m.category==='Boys'&&m.published!==false;

function findMatch(matches:Match[],a:string|null,b:string|null){
 if(!a||!b)return null;const want=[tugKey(a),tugKey(b)].sort().join('|');
 return matches.find(m=>isTug(m)&&[tugKey(m.team_a),tugKey(m.team_b)].sort().join('|')===want)||null;
}

// Walks the draw in order so each winner fills the next round's slot.
export function resolveDraw(matches:Match[]){
 const done:Record<string,TugResolved>={};
 const winnerOf=(id?:string)=>{const s=id?done[id]:null;if(!s||!s.winner)return null;return s.winner==='blue'?s.blueName:s.redName;};
 const resolve=(slot:TugSlot):TugResolved=>{
  const blueName=slot.blue??winnerOf(slot.blueFrom);const redName=slot.red??winnerOf(slot.redFrom);
  // Pull A has no opponent: 2022 go straight through.
  if(blueName&&!slot.red&&!slot.redFrom){const r={...slot,blueName,redName:null,winner:'blue' as const,state:'walkover' as const,match:null,note:'No opponent in the draw',walkover:true};done[slot.id]=r;return r;}
  const match=findMatch(matches,blueName,redName);const result=match?matchResult(match):null;
  let winner:'blue'|'red'|null=null;
  if(result?.winner){const w=tugKey(result.winner);winner=w===tugKey(blueName)?'blue':w===tugKey(redName)?'red':null;}
  let note:string|undefined,walkover=false;
  const manual=TUG_RESULTS[slot.id];if(!winner&&manual&&blueName&&redName){winner=manual.winner;note=manual.note;walkover=!!manual.walkover;}
  const state:TugState=winner?'done':match?.match_status==='live'?'live':blueName&&redName?'ready':'waiting';
  const r={...slot,blueName,redName,winner,state,match,note,walkover};done[slot.id]=r;return r;
 };
 const round1=TUG_DRAW.round1.map(resolve);const semis=TUG_DRAW.semis.map(resolve);const final=resolve(TUG_DRAW.final);
 const champion=final.winner?(final.winner==='blue'?final.blueName:final.redName):null;
 const live=[...round1,...semis,final].find(s=>s.state==='live')||null;
 const next=[...round1,...semis,final].find(s=>s.state==='ready')||null;
 return {round1,semis,final,champion,live,next};
}

export type TugPhase='countdown'|'pulling'|'champions';
export const tugPhase=(now:number,champion:string|null):TugPhase=>champion?'champions':now<TUG_DAY.firstPull?'countdown':'pulling';

export function tugCountdown(now:number,target=TUG_DAY.firstPull){
 const ms=Math.max(0,Math.floor(target-now));const left=Math.floor(ms/1000);
 return {hours:Math.floor(left/3600),minutes:Math.floor(left%3600/60),seconds:left%60,millis:ms%1000,total:ms};
}
