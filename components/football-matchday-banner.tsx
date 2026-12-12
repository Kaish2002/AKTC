'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {FOOTBALL_DAY,footballCountdown,footballPhase,footballWindow} from '@/lib/football';

const pad=(n:number)=>String(n).padStart(2,'0');

// A compact football matchday strip for the inner pages (schedule, sports, match centre).
// It checks the time in the browser, so statically built pages still show it only on 13 Dec IST.
export function FootballMatchdayBanner({compact=false}:{compact?:boolean}){
 const [now,setNow]=useState<number|null>(null);
 useEffect(()=>{const tick=()=>setNow(Date.now());tick();const t=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',tick);};},[]);
 if(now===null||!footballWindow(now))return null;
 const live=footballPhase(now)==='live';const c=footballCountdown(now);
 return <aside className={'fb-strip'+(live?' is-live':'')+(compact?' is-compact':'')} aria-label="Boys' football matchday">
  <span className="fb-strip-ball" aria-hidden="true"/>
  <div className="fb-strip-copy">
   <span className="fb-strip-kicker"><i className="fb-strip-led" aria-hidden="true"/>{live?'LIVE NOW':'TODAY'} · BOYS&apos; FOOTBALL</span>
   <strong>{live?<>The ball is <em>rolling</em></>:<>Kick-off <em>9:00 AM</em> IST</>}</strong>
   <span className="fb-strip-meta">Sun 13 Dec · {FOOTBALL_DAY.venue}</span>
  </div>
  {!live&&<div className="fb-strip-timer" role="timer" aria-label={`Kick-off in ${c.hours} hours ${c.minutes} minutes`}>
   {([[pad(c.hours),'HRS'],[pad(c.minutes),'MIN'],[pad(c.seconds),'SEC']] as const).map(([v,l])=><span key={l}><b>{v}</b><small>{l}</small></span>)}
  </div>}
  <Link className="fb-strip-btn" href={live?'/match-centre?tab=live':'/sports/football'}>{live?'Follow live':'Matchday info'} →</Link>
 </aside>;
}
