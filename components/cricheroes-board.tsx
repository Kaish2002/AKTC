'use client';
import {useEffect,useState,type ReactNode} from 'react';
import type {CricheroesLive} from '@/lib/cricheroes';

/** Polls the CricHeroes feed every 15 s. Shows `fallback` until a score arrives, or if CricHeroes can't be read. */
export function CricheroesBoard({teamA,teamB,url,stage,fallback,compact=false}:{teamA:string;teamB:string;url:string;stage?:string|null;fallback?:ReactNode;compact?:boolean}){
 const [live,setLive]=useState<CricheroesLive|null>(null);
 useEffect(()=>{
  let stop=false;
  const load=async()=>{if(document.visibilityState!=='visible')return;try{const r=await fetch(`/api/cricheroes?a=${encodeURIComponent(teamA)}&b=${encodeURIComponent(teamB)}`,{cache:'no-store'});if(!r.ok)return;const d=await r.json() as CricheroesLive;if(!stop&&Array.isArray(d.teams)&&d.teams.some(t=>t.score))setLive(d);}catch{}};
  load();const t=setInterval(load,15000);document.addEventListener('visibilitychange',load);
  return()=>{stop=true;clearInterval(t);document.removeEventListener('visibilitychange',load);};
 },[teamA,teamB]);
 if(!live)return <>{fallback??null}</>;
 return <div className={'cm-board cm-board-ch'+(compact?' is-compact':'')} aria-label="Live cricket score from CricHeroes" aria-live="polite">
  <div className="cm-board-head">{live.live?<span className="cm-live"><i aria-hidden="true"/>LIVE</span>:<span className="cm-live is-idle"><i aria-hidden="true"/>SCORE</span>}<span>{stage||'Boys Cricket'}</span></div>
  {live.teams.map((t,i)=><div key={i} className="cm-row"><span className="cm-team">{t.name}</span><span className="cm-digits">{t.score??'—'}</span><span className="cm-overs">{t.score?(t.overs?t.overs+(live.totalOvers?'/'+live.totalOvers:'')+' OV':''):'YET TO BAT'}</span></div>)}
  {live.status&&<p className="cm-result-line">{live.status}</p>}
  {live.lines?.map((l,i)=><p key={i} className="cm-ch-line">{l}</p>)}
  <div className="cm-board-foot"><span>{live.manual?'Updated '+new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(live.fetchedAt)).toUpperCase()+' · from CricHeroes':'Updates every 15 s · via CricHeroes'}</span><a href={live.url||url} target="_blank" rel="noopener noreferrer">Ball-by-ball ↗</a></div>
 </div>;
}
