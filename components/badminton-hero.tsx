'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {BADMINTON_DAY,badmintonCountdown,badmintonPhase} from '@/lib/badminton';
import {HeroISTClock} from './hero-ist-clock';

const pad=(n:number)=>String(n).padStart(2,'0');

// A feather shuttlecock drawn in SVG: white skirt, lime band, orange cork.
function Shuttle({className}:{className?:string}){
 return <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
  <path d="M33 39 L39 33 L22 3 L3 22 Z" fill="#f4f7f2" stroke="#0a1f1b" strokeWidth="2.4" strokeLinejoin="round"/>
  <path d="M36 36 L12 12 M34.5 37.5 L6 17 M37.5 34.5 L17 6" stroke="#9fb3ab" strokeWidth="1.4" strokeLinecap="round"/>
  <path d="M8 21 Q14 13 21 8" stroke="#0a1f1b" strokeWidth="1.8" fill="none"/>
  <path d="M29.5 35.5 L35.5 29.5 L39 33 L33 39 Z" fill="#c8f031" stroke="#0a1f1b" strokeWidth="2.2" strokeLinejoin="round"/>
  <circle cx="43" cy="43" r="9.5" fill="#ff6a3d" stroke="#0a1f1b" strokeWidth="2.4"/>
  <path d="M37.5 40 a7 7 0 0 1 6-4" stroke="#ffd2c2" strokeWidth="2" fill="none" strokeLinecap="round"/>
 </svg>;
}

function Scoreboard({initialNow}:{initialNow:number}){
 const [now,setNow]=useState(initialNow);
 // The milliseconds need every frame, so the countdown runs its own animation loop.
 useEffect(()=>{let raf=0;const loop=()=>{setNow(Date.now());raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf);},[]);
 const c=badmintonCountdown(now);
 return <div className="bd-board" role="timer" aria-label="Countdown to the first serve at 9:30 AM IST, Saturday 12 December">
  <div className="bd-board-head"><span className="bd-led"/>FIRST SERVE IN<span className="bd-board-court">COURT · NRSC</span></div>
  <div className="bd-digits" aria-hidden="true">
   {([[pad(c.hours),'HRS'],[pad(c.minutes),'MIN'],[pad(c.seconds),'SEC'],[String(c.millis).padStart(3,'0'),'MS']] as const).map(([v,l],i)=><div key={l} className={'bd-digit d'+i}><b>{v}</b><span>{l}</span></div>)}
  </div>
  <p className="bd-board-note">Saturday 12 December · <b>9:30 AM IST</b> · register at the court on arrival</p>
 </div>;
}

function LiveBoard(){
 return <div className="bd-board is-live" aria-live="polite">
  <div className="bd-board-head"><span className="bd-led is-on"/>ON COURT NOW<span className="bd-board-court">NRSC</span></div>
  <strong className="bd-live-title">Shuttles are <em>flying</em></strong>
  <p className="bd-board-note">Singles and doubles rounds are underway at the NRSC Badminton Court. Still want in? Register at the venue.</p>
  <Link className="bd-cta" href="/match-centre?tab=live">Follow it live →</Link>
 </div>;
}

export function BadmintonHero({initialNow}:{initialNow:number}){
 const [now,setNow]=useState(initialNow);
 const [rally,setRally]=useState(0);
 useEffect(()=>{const tick=()=>setNow(Date.now());const t=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',tick);};},[]);
 const phase=badmintonPhase(now);
 // Each tap sends the shuttle over the net to the other side.
 const side=rally===0?'is-rest':rally%2?'to-right':'to-left';
 return <section className={'hero bd-hero is-'+phase} aria-labelledby="bd-title">
  <div className="bd-lines" aria-hidden="true"/>
  <div className="bd-top">
   <span className="bd-eyebrow"><b>OLYMPIA 2026</b><span> · BOYS&apos; BADMINTON</span></span>
   <HeroISTClock initialNow={initialNow}/>
  </div>
  <div className="bd-head">
   <p className="bd-kicker"><span>SAT 12 DEC</span><i aria-hidden="true">/</i>SINGLES &amp; DOUBLES</p>
   <h1 id="bd-title"><span className="bd-word">BADMIN<span>TON</span></span></h1>
   <p className="bd-slab"><span>BOYS&apos; TOURNAMENT</span><em>SMASH IT!</em></p>
   <Shuttle className="bd-hero-shuttle"/>
  </div>
  <div className="bd-court" role="group" aria-label="Keep the rally going">
   <span className="bd-court-net" aria-hidden="true"/>
   <span className={'bd-court-shuttle '+side} key={rally} aria-hidden="true"><Shuttle/></span>
   <button type="button" className="bd-rally" onClick={()=>setRally(r=>r+1)}>
    <span>{rally===0?'Tap to serve':rally%2?'Return it!':'Smash!'}</span>
    <small>{rally} {rally===1?'shot':'shots'} in this rally</small>
   </button>
  </div>
  <div className="bd-grid">
   <div className="bd-col">
    {phase==='countdown'?<Scoreboard initialNow={initialNow}/>:<LiveBoard/>}
    <ul className="bd-facts">
     <li className="is-date"><span>DAY</span><b>Sat, 12 Dec</b></li>
     <li><span>MATCHES START</span><b>9:30 AM onwards</b></li>
     <li className="is-wide"><span>VENUE</span><b>{BADMINTON_DAY.venue}</b></li>
    </ul>
    <div className="bd-fees" aria-label="Entry fee">
     {BADMINTON_DAY.fees.map((f,i)=><div key={f.label} className={'bd-fee f'+i}><span>{f.label}</span><b>{f.fee}</b></div>)}
    </div>
    <div className="bd-format">
     {BADMINTON_DAY.format.map((f,i)=><div key={f.label} className={'bd-set s'+i}><span>{f.label}</span><b>{f.value}</b></div>)}
    </div>
   </div>
   <div className="bd-col">
    <div className="bd-rules">
     <h2>Important guidelines</h2>
     <ul>{BADMINTON_DAY.guidelines.map(([t,d])=><li key={t}><b>{t}:</b> {d}</li>)}</ul>
    </div>
    <div className="bd-crew">
     <span>BADMINTON IN-CHARGE</span>
     <strong>{BADMINTON_DAY.inCharge.join(' · ')}</strong>
    </div>
    <div className="bd-sponsors" aria-label="Sponsored by">
     <span>SPONSORED BY</span>
     <div>{BADMINTON_DAY.sponsors.map(s=><b key={s}>{s}</b>)}</div>
    </div>
   </div>
  </div>
  <div className="bd-actions">
   <Link className="bd-btn is-volt" href="/match-centre?tab=live">Live centre</Link>
   <Link className="bd-btn" href="/sports/badminton">Badminton page</Link>
  </div>
  <div className="bd-foot"><span>SERVE · RALLY · SMASH</span></div>
 </section>;
}
