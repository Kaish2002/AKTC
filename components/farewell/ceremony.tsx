'use client';
import Link from 'next/link';
import {useEffect,useRef} from 'react';
import type {FarewellData} from '@/lib/farewell';

// Concept 1: closing ceremony. Fireworks over a night stadium, the champion batch on the
// podium, then the full medal table and every title of the week.
function Fireworks(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const c=ref.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  type P={x:number;y:number;vx:number;vy:number;life:number;hue:number};
  let parts:P[]=[];let raf=0;let t=0;
  const size=()=>{c.width=c.offsetWidth*devicePixelRatio;c.height=c.offsetHeight*devicePixelRatio;};size();
  const burst=()=>{const x=c.width*(.15+Math.random()*.7),y=c.height*(.12+Math.random()*.35),hue=[45,48,30,200,0][Math.floor(Math.random()*5)];
   for(let i=0;i<70;i++){const a=Math.random()*Math.PI*2,s=(1+Math.random()*3.2)*devicePixelRatio;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,hue});}};
  const loop=()=>{t++;ctx.fillStyle='rgba(5,7,20,.22)';ctx.fillRect(0,0,c.width,c.height);
   if(t%38===0)burst();
   parts=parts.filter(p=>p.life>0);for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.035*devicePixelRatio;p.vx*=.985;p.life-=.012;
    ctx.fillStyle=`hsla(${p.hue},95%,${60+p.life*20}%,${p.life})`;ctx.beginPath();ctx.arc(p.x,p.y,1.8*devicePixelRatio,0,7);ctx.fill();}
   raf=requestAnimationFrame(loop);};
  if(reduce){burst();burst();loop();cancelAnimationFrame(raf);}else{burst();raf=requestAnimationFrame(loop);}
  window.addEventListener('resize',size);return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',size);};
 },[]);
 return <canvas ref={ref} className="cc-fireworks" aria-hidden="true"/>;
}

export function ClosingCeremony({data}:{data:FarewellData}){
 const podium=data.standings.slice(0,3);
 const order=[podium[1],podium[0],podium[2]].filter(Boolean);
 return <div className="fw cc">
  <section className="cc-hero">
   <Fireworks/>
   <div className="cc-lights" aria-hidden="true"><i/><i/><i/><i/></div>
   <div className="cc-copy">
    <span className="cc-kicker">OLYMPIA 2026 · 5–13 DECEMBER · CLOSING CEREMONY</span>
    <h1 className="cc-title"><span>THAT&apos;S</span><span>A WRAP</span></h1>
    <p className="cc-sub">Nine days. {data.stats.events} titles. {data.stats.entrants} entries. One campus that showed up every single day.</p>
   </div>
   <div className="cc-podium" aria-label="Overall standings podium">
    {order.map(r=>{const place=r.rank;return <div key={r.batch} className={'cc-step p'+place}>
     {place===1&&<div className="cc-trophy" aria-hidden="true">🏆</div>}
     <span className="cc-medal">{place===1?'🥇':place===2?'🥈':'🥉'}</span>
     <b className="cc-batch">{/^\d/.test(r.batch)?'BATCH '+r.batch:r.batch.toUpperCase()}</b>
     <span className="cc-pts">{r.points} PTS</span>
     <div className="cc-block"><span>{place}</span></div>
    </div>;})}
   </div>
   {data.top&&<p className="cc-crown">OVERALL CHAMPIONS · <b>BATCH {data.top.batch}</b> · {data.top.first} GOLDS · WON BY {data.gap} POINTS</p>}
  </section>

  <section className="cc-section">
   <div className="cc-head"><h2>MEDAL TABLE</h2><span>First 3 pts · Second 2 pts · Every other finish 1 pt</span></div>
   <div className="cc-table" role="table" aria-label="Final medal table">
    <div className="cc-row cc-th" role="row"><span>#</span><span>BATCH</span><span>🥇</span><span>🥈</span><span>🎽</span><span>PTS</span></div>
    {data.standings.map(r=><div key={r.batch} className={'cc-row'+(r.rank===1?' gold':'')} role="row">
     <span>{r.rank}</span><b>{r.batch}</b><span>{r.first}</span><span>{r.second}</span><span>{r.other}</span>
     <span className="cc-bar"><i style={{width:`${Math.round(r.points/(data.top?.points||1)*100)}%`}}/><em>{r.points}</em></span>
    </div>)}
   </div>
  </section>

  <section className="cc-section">
   <div className="cc-head"><h2>EVERY CHAMPION</h2><span>{data.champions.length} titles decided</span></div>
   <div className="cc-grid">
    {data.champions.map(c=><article key={c.id} className="cc-card">
     <span className="cc-event">{c.event}</span>
     <b>{c.winner}</b>
     {!c.team&&c.winnerBatch&&<em>Batch {c.winnerBatch}</em>}
     {c.runnerUp&&<small>Runner-up · {c.runnerUp}</small>}
    </article>)}
   </div>
  </section>

  <section className="cc-thanks">
   <h2>THANK YOU, AKTC.</h2>
   <p>Organised by Batch of 2022. To every player, volunteer, referee and the loudest crowd in Aligarh: see you next December.</p>
   <div className="cc-actions"><Link className="button gold" href="/points">Full points table</Link><Link className="button outline" href="/results">All results</Link></div>
  </section>
 </div>;
}
