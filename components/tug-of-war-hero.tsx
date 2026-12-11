'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import type {Match} from '@/lib/content-types';
import {TUG_DAY,resolveDraw,tugCountdown,tugPhase,type TugResolved} from '@/lib/tug-of-war';
import {Fireworks} from './result-spotlight';
import {HeroISTClock} from './hero-ist-clock';

const pad=(n:number)=>String(n).padStart(2,'0');
const slotName=(s:TugResolved,side:'blue'|'red')=>(side==='blue'?s.blueName:s.redName)||(side==='blue'?s.blueFrom:s.redFrom)&&`Winner ${side==='blue'?s.blueFrom:s.redFrom}`||'—';

// A braided rope drawn with CSS; `knot` is where the centre marker sits (0 = blue end, 1 = red end).
function Rope({knot=.5,state,small}:{knot?:number;state?:string;small?:boolean}){
 return <span className={'tw-rope'+(small?' is-small':'')+(state==='live'?' is-live':'')} aria-hidden="true">
  <span className="tw-rope-cord"/>
  <span className="tw-knot" style={{left:`${knot*100}%`}}/>
 </span>;
}

function Countdown({initialNow}:{initialNow:number}){
 const [now,setNow]=useState(initialNow);
 // The milliseconds need every frame, so the countdown runs its own animation loop.
 useEffect(()=>{let raf=0;const loop=()=>{setNow(Date.now());raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf);},[]);
 const c=tugCountdown(now);
 return <div className="tw-panel tw-count" role="timer" aria-label="Countdown to the first pull at 9:00 AM IST, Friday 11 December">
  <span className="tw-tag is-ink">FIRST PULL IN</span>
  <div className="tw-tiles" aria-hidden="true">
   {([[pad(c.hours),'HRS'],[pad(c.minutes),'MIN'],[pad(c.seconds),'SEC'],[String(c.millis).padStart(3,'0'),'MS']] as const).map(([v,l],i)=><div key={l} className={'tw-tile t'+i}><b>{v}</b><span>{l}</span></div>)}
  </div>
  <p className="tw-note">Friday 11 December · <b>9:00 AM IST</b> · be at the rope by 8:45</p>
 </div>;
}

function Pulling({live,next}:{live:TugResolved|null;next:TugResolved|null}){
 const s=live||next;
 return <div className="tw-panel tw-pulling" aria-live="polite">
  <span className={'tw-tag'+(live?' is-live':' is-ink')}>{live?<><i aria-hidden="true"/>ON THE ROPE NOW</>:next?'UP NEXT':'PULLS UNDERWAY'}</span>
  {s?<>
   <strong className="tw-pull-label">{s.label}</strong>
   <div className="tw-pull-teams"><span className="tw-chip is-blue">{slotName(s,'blue')}</span><Rope small state={s.state}/><span className="tw-chip is-red">{slotName(s,'red')}</span></div>
  </>:<strong className="tw-pull-label">Ropes are <em>out</em></strong>}
  <Link className="tw-cta" href={s?.match?'/match-centre?tab=live#match-'+s.match.id:'/match-centre?tab=live'}>Live centre →</Link>
 </div>;
}

function Champions({name,final}:{name:string;final:TugResolved}){
 const runner=final.winner==='blue'?final.redName:final.blueName;
 return <div className="tw-panel tw-champ" aria-live="polite">
  <span className="tw-tag is-ink">LAST TEAM STANDING</span>
  <span className="tw-medal" aria-hidden="true">🏆</span>
  <span className="tw-champ-kicker">TUG OF WAR CHAMPIONS</span>
  <strong className="tw-champ-name">{/^\d{4}$/.test(name)?<><small>BATCH</small>{name}</>:name}</strong>
  {runner&&<p className="tw-champ-line">Beat <b>{runner}</b> in the final</p>}
  <p className="tw-note">Boys · Olympia 2026 · Friday 11 December</p>
 </div>;
}

function DrawCard({s,big}:{s:TugResolved;big?:boolean}){
 const knot=s.winner==='blue'?.14:s.winner==='red'?.86:.5;
 const side=(c:'blue'|'red')=>{
  if(c==='red'&&s.state==='walkover')return <span className="tw-chip is-bye">WALKOVER</span>;
  const won=s.winner===c,lost=!!s.winner&&!won;
  return <span className={'tw-chip is-'+c+(won?' is-won':'')+(lost?' is-lost':'')+(!(c==='blue'?s.blueName:s.redName)?' is-tbd':'')}>{slotName(s,c)}{won&&<small>{big?'CHAMPIONS':'THROUGH'}</small>}</span>;
 };
 return <li className={'tw-card is-'+s.state+(big?' is-final':'')}>
  <span className="tw-card-id">{s.id}</span>
  {side('blue')}<Rope knot={s.state==='walkover'?.14:knot} state={s.state} small/>{side('red')}
  {s.state==='live'&&<span className="tw-card-live">LIVE</span>}
  {s.note&&s.state!=='walkover'&&<span className="tw-card-note">{s.note}</span>}
 </li>;
}

export function TugOfWarHero({matches,initialNow}:{matches:Match[];initialNow:number}){
 const [now,setNow]=useState(initialNow);
 const [pull,setPull]=useState(0);const [cheers,setCheers]=useState({blue:0,red:0});
 useEffect(()=>{const tick=()=>setNow(Date.now());const t=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',tick);};},[]);
 // The rope springs back to the centre line after every cheer.
 useEffect(()=>{if(!pull)return;const t=setTimeout(()=>setPull(p=>Math.abs(p)<.04?0:p*.8),90);return()=>clearTimeout(t);},[pull]);
 const draw=resolveDraw(matches);const phase=tugPhase(now,draw.champion);
 const on=draw.live||draw.next;
 const blueName=on&&phase==='pulling'?slotName(on,'blue'):'Blue end';const redName=on&&phase==='pulling'?slotName(on,'red'):'Red end';
 const cheer=(side:'blue'|'red')=>{setPull(p=>Math.max(-1,Math.min(1,p+(side==='blue'?-.28:.28))));setCheers(c=>({...c,[side]:c[side]+1}));};
 return <section className={'hero tw-hero is-'+phase} aria-labelledby="tw-title">
  {phase==='champions'&&<div className="tw-fx" aria-hidden="true"><Fireworks until={TUG_DAY.showUntil} variant="peony"/></div>}
  <div className="tw-top">
   <span className="tw-eyebrow"><b>OLYMPIA 2026</b> · BOYS TUG OF WAR</span>
   <HeroISTClock initialNow={initialNow}/>
  </div>
  <div className="tw-head">
   <p className="tw-arrows" aria-hidden="true"><span>←</span>PULL · HOLD · WIN<span>→</span></p>
   <h1 id="tw-title"><span className="tw-tug">TUG</span><span className="tw-of">of</span><span className="tw-war">WAR</span></h1>
  </div>
  <div className="tw-arena">
   <span className="tw-mark is-blue" aria-hidden="true"/><span className="tw-mark is-mid" aria-hidden="true"/><span className="tw-mark is-red" aria-hidden="true"/>
   <div className="tw-big-rope" style={{transform:`translateX(${phase==='champions'?(draw.final.winner==='red'?14:-14):pull*14}%)`}}><Rope/><span className="tw-flag" aria-hidden="true"/></div>
  </div>
  {phase==='champions'&&draw.champion?<div className="tw-win"><Champions name={draw.champion} final={draw.final}/></div>:<>
  <div className="tw-cheer" role="group" aria-label="Cheer the rope your way">
   <button type="button" className="tw-cheer-btn is-blue" onClick={()=>cheer('blue')}><span aria-hidden="true">⟵</span> Pull for {blueName}<small>{cheers.blue} pulls</small></button>
   <button type="button" className="tw-cheer-btn is-red" onClick={()=>cheer('red')}>Pull for {redName} <span aria-hidden="true">⟶</span><small>{cheers.red} pulls</small></button>
  </div>
  <div className="tw-grid">
   <div className="tw-stage">
    {phase==='countdown'&&<Countdown initialNow={initialNow}/>}
    {phase==='pulling'&&<Pulling live={draw.live} next={draw.next}/>}
    <ul className="tw-facts">
     <li><span>DAY</span><b>Fri, 11 Dec</b></li>
     <li><span>FIRST PULL</span><b>9:00 AM IST</b></li>
     <li><span>VENUE</span><b>{TUG_DAY.venue}</b></li>
     <li><span>FORMAT</span><b>Knockout</b></li>
    </ul>
    <div className="tw-fees" aria-label="Entry fee">
     <span className="tw-fees-head">ENTRY FEE</span>
     {TUG_DAY.fees.map(([who,fee],i)=><span key={who} className={'tw-fee f'+i}><span>{who}</span><b>{fee}</b></span>)}
    </div>
   </div>
   <div className="tw-draw">
    <div className="tw-draw-head"><h2>THE DRAW</h2><span className="tw-tag is-ink">{draw.champion?'RESULTS':'FIXTURES'}</span></div>
    <ol className="tw-cards">{draw.round1.map(s=><DrawCard key={s.id} s={s}/>)}</ol>
    <div className="tw-draw-sub">SEMI-FINALS</div>
    <ol className="tw-cards is-semis">{draw.semis.map(s=><DrawCard key={s.id} s={s}/>)}</ol>
    <div className="tw-draw-sub is-gold">★ THE FINAL</div>
    <ol className="tw-cards"><DrawCard s={draw.final} big/></ol>
   </div>
  </div></>}
  <div className="tw-actions">
   <Link className="tw-btn is-blue" href="/match-centre?tab=live">Live centre</Link>
   <Link className="tw-btn" href="/sports/tug-of-war">Tug of War page</Link>
  </div>
  <div className="tw-foot"><span>GRIP TIGHT · PULL HARD · CHEER LOUD!</span></div>
 </section>;
}
