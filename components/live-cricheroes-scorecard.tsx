'use client';
import {useEffect,useState} from 'react';
import type {CricketState} from '@/lib/cricket';
import type {CricHeroesLive} from '@/lib/cricheroes-types';
import {CricHeroesScorecard} from './cricheroes-scorecard';
import {CricketScorecard} from './cricket-scorecard';
import {cricheroesLink} from '@/lib/cricheroes-legacy';
export function LiveCricHeroesScorecard({initial,teamA,teamB,snapshotState}:{initial?:CricHeroesLive|null;teamA:string;teamB:string;snapshotState?:CricketState|null}){
 const [live,setLive]=useState(initial??null);const [unavailable,setUnavailable]=useState(false);
 useEffect(()=>{
  let stopped=false,busy=false;
  const load=async()=>{if(busy||document.visibilityState!=='visible')return;busy=true;
   try{const response=await fetch(`/api/cricheroes?a=${encodeURIComponent(teamA)}&b=${encodeURIComponent(teamB)}`,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Source unavailable');const next=await response.json() as CricHeroesLive;if(next.id!=='28778000'||!Array.isArray(next.innings)||!Array.isArray(next.balls)||!Number.isFinite(Date.parse(next.fetchedAt)))throw Error('Invalid live score');if(!stopped){setLive(next);setUnavailable(Date.now()-Date.parse(next.fetchedAt)>30000);}}
   catch{if(!stopped)setUnavailable(true);}finally{busy=false;}
  };
  load();const timer=setInterval(load,10000);document.addEventListener('visibilitychange',load);
  return()=>{stopped=true;clearInterval(timer);document.removeEventListener('visibilitychange',load);};
 },[teamA,teamB]);
 return <div aria-label="CricHeroes live match"><p className="muted" role="status">{unavailable?'Live feed unavailable. Showing the last saved score; open CricHeroes for current ball-by-ball updates.':'CricHeroes ball-by-ball · refreshes automatically every 10 seconds.'}</p>{unavailable&&<a className="button outline" href={cricheroesLink(teamA,teamB)||undefined} target="_blank" rel="noopener noreferrer">Open live on CricHeroes ↗</a>}{live?<CricHeroesScorecard live={live} teamA={teamA} teamB={teamB} snapshotState={snapshotState}/>:snapshotState?<CricketScorecard state={snapshotState} teamA={teamA} teamB={teamB}/>:<p>Connecting to the live score…</p>}</div>;
}
