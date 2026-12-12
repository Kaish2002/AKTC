'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import type {FarewellData} from '@/lib/farewell';

// Concept 2: "Olympia Wrapped". Full-screen story cards that auto-advance, tap left/right
// to move, and end on a pick-your-batch card made to be screenshotted and shared.
const DURATION=5200;

type Card={key:string;tone:string;body:React.ReactNode};

export function OlympiaWrapped({data}:{data:FarewellData}){
 const [i,setI]=useState(0);const [paused,setPaused]=useState(false);const [mine,setMine]=useState<string|null>(null);
 const star=data.multi[0];const double=data.doubleTeams[0];
 const mineRow=data.standings.find(r=>r.batch===mine);
 const cards:Card[]=useMemo(()=>[
  {key:'intro',tone:'t-violet',body:<><span className="wr-kicker">YOUR SPORTS WEEK, REPLAYED</span><h1 className="wr-huge">OLYMPIA<br/><em>WRAPPED</em></h1><p className="wr-small">2026 edition · tap to continue</p></>},
  {key:'numbers',tone:'t-lime',body:<><span className="wr-kicker">THE WEEK IN NUMBERS</span><div className="wr-stats">
   <div><b>{data.stats.days}</b><span>days</span></div><div><b>{data.stats.events}</b><span>titles decided</span></div>
   <div><b>{data.stats.entrants}</b><span>entries</span></div><div><b>{data.stats.sports}</b><span>sports scored</span></div></div></>},
  ...(data.top?[{key:'champ',tone:'t-gold',body:<><span className="wr-kicker">THE BATCH THAT RAN THE WEEK</span><h2 className="wr-huge">{data.top.batch}</h2><p className="wr-mid">{data.top.points} points · {data.top.first} golds · {data.top.second} silvers</p><p className="wr-small">Overall champions of Olympia 2026</p></>}]:[]),
  ...(data.second?[{key:'race',tone:'t-red',body:<><span className="wr-kicker">THE CLOSEST CHASE</span><div className="wr-vs"><b>{data.top!.batch}</b><i>vs</i><b>{data.second.batch}</b></div><p className="wr-mid">{data.gap} points between first and second.</p><p className="wr-small">Batch {data.second.batch} pushed till the last whistle.</p></>}]:[]),
  ...(double?[{key:'double',tone:'t-blue',body:<><span className="wr-kicker">DOUBLE TROUBLE</span><h2 className="wr-big">{double.winner}</h2><p className="wr-mid">won {double.titles.length} team titles</p><ul className="wr-list">{double.titles.map(t=><li key={t}>{t}</li>)}</ul></>}]:[]),
  ...(star?[{key:'star',tone:'t-pink',body:<><span className="wr-kicker">MOST PODIUMS, ONE PERSON</span><h2 className="wr-big">{star.name}</h2>{star.batch&&<p className="wr-small">Batch {star.batch}</p>}<ul className="wr-list">{star.events.map(t=><li key={t}>{t}</li>)}</ul></>}]:[]),
  {key:'gold',tone:'t-ink',body:<><span className="wr-kicker">GOLD RUSH</span><div className="wr-ticker">{data.champions.slice(0,10).map(c=><p key={c.id}><span>{c.event}</span><b>{c.winner}</b></p>)}</div></>},
  {key:'mine',tone:'t-sunset',body:<><span className="wr-kicker">PICK YOUR BATCH</span>
   <div className="wr-chips" onClick={e=>e.stopPropagation()}>{data.standings.map(r=><button key={r.batch} className={mine===r.batch?'on':''} onClick={()=>{setMine(r.batch);setPaused(true);}}>{r.batch}</button>)}</div>
   {mineRow?<div className="wr-share"><span>BATCH {mineRow.batch} · OLYMPIA 2026</span><b>#{mineRow.rank}</b><p>{mineRow.points} points · {mineRow.first} gold · {mineRow.second} silver · {mineRow.other} more finishes</p><small>Screenshot it. Post it. Tag @olympia.aktc</small></div>:<p className="wr-small">Tap your batch to get your own card.</p>}</>},
  {key:'bye',tone:'t-violet',body:<><span className="wr-kicker">THAT&apos;S YOUR WRAP</span><h2 className="wr-huge">SEE YOU<br/><em>IN 2027</em></h2><p className="wr-small">Organised by Batch of 2022 · AKTC, AMU</p></>},
 ],[data,mine,mineRow,star,double]);
 const n=cards.length;
 const [prog,setProg]=useState(0);const elapsed=useRef(0);
 const go=useCallback((d:number)=>{elapsed.current=0;setProg(0);setI(x=>Math.min(n-1,Math.max(0,x+d)));},[n]);
 // Each card runs for DURATION; pausing keeps the elapsed time so play resumes where it stopped.
 useEffect(()=>{if(paused)return;let raf=0;const t0=performance.now()-elapsed.current;
  const loop=(t:number)=>{elapsed.current=t-t0;const p=elapsed.current/DURATION;if(p>=1){if(i<n-1)go(1);else setProg(1);return;}setProg(p);raf=requestAnimationFrame(loop);};
  raf=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf);},[paused,i,n,go]);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k);},[go]);
 const card=cards[i];
 return <div className="fw wr">
  <div className="wr-stage">
   <div className={'wr-card '+card.tone} key={card.key} onPointerDown={()=>setPaused(true)} onPointerUp={()=>setPaused(card.key==='mine'&&!!mine)}
    onClick={e=>{const r=(e.currentTarget as HTMLElement).getBoundingClientRect();go(e.clientX-r.left<r.width/3?-1:1);}}>
    <div className="wr-bars" aria-hidden="true">{cards.map((c,j)=><span key={c.key}><i style={{width:j<i?'100%':j===i?`${prog*100}%`:'0%'}}/></span>)}</div>
    <div className="wr-brand">OLYMPIA<b>’26</b> · WRAPPED</div>
    <div className="wr-shapes" aria-hidden="true"><i/><i/><i/></div>
    <div className="wr-body">{card.body}</div>
    <div className="wr-foot"><span>{i+1} / {n}</span><span>{paused?'Paused':'Hold to pause'}</span></div>
   </div>
   <div className="wr-nav"><button onClick={()=>go(-1)} aria-label="Previous card" disabled={i===0}>←</button><button onClick={()=>setPaused(p=>!p)}>{paused?'Play':'Pause'}</button><button onClick={()=>go(1)} aria-label="Next card" disabled={i===n-1}>→</button></div>
  </div>
 </div>;
}
