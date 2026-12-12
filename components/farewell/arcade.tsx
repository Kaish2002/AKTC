'use client';
import {useEffect,useState} from 'react';
import {NEXT_EDITION,type FarewellData} from '@/lib/farewell';

// Concept 4: retro arcade "GAME OVER" screen. The batch standings become the hi-score
// table and the countdown to next year's Olympia is the "continue?" timer.
const pad=(n:number,l=2)=>String(n).padStart(l,'0');

export function ArcadeCountdown({data,initialNow,pixel}:{data:FarewellData;initialNow:number;pixel:string}){
 const [now,setNow]=useState(initialNow);const [credits,setCredits]=useState(0);const [coin,setCoin]=useState(0);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),250);return()=>clearInterval(t);},[]);
 const left=Math.max(0,NEXT_EDITION.startsAt-now);const s=Math.floor(left/1000);
 const parts=[[pad(Math.floor(s/86400),3),'DAYS'],[pad(Math.floor(s%86400/3600)),'HRS'],[pad(Math.floor(s%3600/60)),'MIN'],[pad(s%60),'SEC']];
 const insert=()=>{setCredits(c=>Math.min(99,c+1));setCoin(c=>c+1);};
 return <div className={'fw ar '+pixel}>
  <div className="ar-cabinet">
   <div className="ar-marquee"><span>★ OLYMPIA ★</span><small>AKTC ARCADE · EST. 2026</small></div>
   <div className="ar-screen">
    <div className="ar-scan" aria-hidden="true"/>
    <p className="ar-p1">1UP <b>{pad(data.top?.points||0,6)}</b><span>HI-SCORE <b>{pad((data.top?.points||0)*1000,6)}</b></span><span>CREDIT {pad(credits)}</span></p>
    <h1 className="ar-over"><span>GAME</span><span>OVER</span></h1>
    <p className="ar-thanks">THANKS FOR PLAYING OLYMPIA 2026</p>
    <div className="ar-table" aria-label="Final batch standings">
     <p className="ar-th"><span>RANK</span><span>BATCH</span><span>SCORE</span></p>
     {data.standings.slice(0,6).map((r,i)=><p key={r.batch} className={'ar-tr c'+i}><span>{['1ST','2ND','3RD','4TH','5TH','6TH'][i]}</span><span>{r.batch}</span><span>{pad(r.points*1000,6)}</span></p>)}
    </div>
    <p className="ar-continue">CONTINUE? NEXT LEVEL: OLYMPIA {NEXT_EDITION.year}</p>
    <div className="ar-timer" role="timer" aria-label={`Countdown to Olympia ${NEXT_EDITION.year}`}>{parts.map(([v,l])=><div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
    <button className="ar-coin" onClick={insert}><span key={coin} className="ar-coin-drop" aria-hidden="true">🪙</span>{credits?'PRESS START · SEE YOU DEC 2027':'INSERT COIN TO CONTINUE'}</button>
    <p className="ar-foot">© 2026 BATCH OF 2022 · AKTC · AMU</p>
   </div>
   <div className="ar-panel" aria-hidden="true"><i className="ar-stick"/><i className="ar-btn r"/><i className="ar-btn y"/><i className="ar-btn b"/></div>
  </div>
 </div>;
}
