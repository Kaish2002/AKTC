'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {FOOTBALL_DAY,footballCountdown,footballPhase} from '@/lib/football';
import {HeroISTClock} from './hero-ist-clock';

const pad=(n:number)=>String(n).padStart(2,'0');

// A classic black-and-white panel ball drawn in SVG.
function Ball({className}:{className?:string}){
 return <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="46" fill="#fbfbf6" stroke="#0b1020" strokeWidth="4"/>
  <path d="M50 30 L66 42 L60 61 L40 61 L34 42 Z" fill="#0b1020"/>
  <path d="M50 30 V10 M66 42 L84 35 M60 61 L71 78 M40 61 L29 78 M34 42 L16 35" stroke="#0b1020" strokeWidth="3.5" strokeLinecap="round"/>
  <path d="M43 7 L50 10 L57 7 L56 4 Q50 2.5 44 4 Z M88 30 L84 35 L87 44 L95 44 Q94 36 88 30 Z M77 86 L71 78 L63 82 L64 91 Q71 89 77 86 Z M23 86 L29 78 L37 82 L36 91 Q29 89 23 86 Z M12 30 L16 35 L13 44 L5 44 Q6 36 12 30 Z" fill="#0b1020"/>
  <path d="M28 22 a32 32 0 0 1 18 -9" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".9"/>
 </svg>;
}

function Jumbotron({initialNow}:{initialNow:number}){
 const [now,setNow]=useState(initialNow);
 // The milliseconds need every frame, so the countdown runs its own animation loop.
 useEffect(()=>{let raf=0;const loop=()=>{setNow(Date.now());raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf);},[]);
 const c=footballCountdown(now);
 return <div className="fb-board" role="timer" aria-label="Countdown to kick-off at 9:00 AM IST, Sunday 13 December">
  <div className="fb-board-head"><span className="fb-led"/>KICK-OFF IN<span className="fb-board-tag">HOME · AWAY</span></div>
  <div className="fb-digits" aria-hidden="true">
   {([[pad(c.hours),'HRS'],[pad(c.minutes),'MIN'],[pad(c.seconds),'SEC'],[String(c.millis).padStart(3,'0'),'MS']] as const).map(([v,l],i)=><div key={l} className={'fb-digit d'+i}><b>{v}</b><span>{l}</span></div>)}
  </div>
  <p className="fb-board-note">Sunday 13 December · <b>9:00 AM IST</b> · the whistle won&apos;t wait</p>
 </div>;
}

function LiveBoard(){
 return <div className="fb-board is-live" aria-live="polite">
  <div className="fb-board-head"><span className="fb-led is-on"/>WE&apos;RE LIVE<span className="fb-board-tag">{FOOTBALL_DAY.venue}</span></div>
  <strong className="fb-live-title">The ball is <em>rolling</em></strong>
  <p className="fb-board-note">Kick-off has happened. Get to the touchline or follow every goal live.</p>
  <Link className="fb-cta" href="/match-centre?tab=live">Follow it live →</Link>
 </div>;
}

type Dir='left'|'centre'|'right';
const DIRS:Dir[]=['left','centre','right'];
// The keeper picks a side at random when the ball is struck.
const keeperGuess=():Dir=>DIRS[Math.floor(Math.random()*3)];

// Penalty shoot-out: pick a corner, the keeper guesses.
function Penalty(){
 const [shot,setShot]=useState<{aim:Dir;dive:Dir;n:number}|null>(null);
 const [goals,setGoals]=useState(0);const [shots,setShots]=useState(0);
 const busy=useRef(false);
 const shoot=(aim:Dir)=>{
  if(busy.current)return;busy.current=true;
  const dive=keeperGuess();
  setShot(s=>({aim,dive,n:(s?.n||0)+1}));setShots(n=>n+1);if(dive!==aim)setGoals(g=>g+1);
  setTimeout(()=>{busy.current=false;},700);
 };
 const scored=shot&&shot.aim!==shot.dive;
 return <div className="fb-pen" role="group" aria-label="Penalty shoot-out mini game">
  <div className="fb-goal">
   <span className="fb-net" aria-hidden="true"/>
   <span className={'fb-keeper '+(shot?'dive-'+shot.dive:'is-ready')} key={'k'+(shot?.n||0)} aria-hidden="true"><i/></span>
   <span className={'fb-pen-ball '+(shot?'to-'+shot.aim+(scored?' is-goal':' is-saved'):'is-spot')} key={'b'+(shot?.n||0)} aria-hidden="true"><Ball/></span>
   {shot&&<span className={'fb-pen-call '+(scored?'is-goal':'is-saved')} key={'c'+shot.n} aria-live="polite">{scored?'GOAL!':'SAVED!'}</span>}
  </div>
  <div className="fb-pen-bar">
   <span className="fb-pen-label">Take a penalty</span>
   <div className="fb-pen-aims">{DIRS.map(d=><button key={d} type="button" onClick={()=>shoot(d)} aria-label={'Shoot '+d}>{d==='left'?'◤ Left':d==='right'?'Right ◥':'▲ Centre'}</button>)}</div>
   <span className="fb-pen-score"><b>{goals}</b>/{shots} scored</span>
  </div>
 </div>;
}

export function FootballHero({initialNow}:{initialNow:number}){
 const [now,setNow]=useState(initialNow);
 useEffect(()=>{const tick=()=>setNow(Date.now());const t=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',tick);};},[]);
 const phase=footballPhase(now);
 return <section className={'hero fb-hero is-'+phase} aria-labelledby="fb-title">
  <div className="fb-lights" aria-hidden="true"><i/><i/></div>
  <div className="fb-pitch" aria-hidden="true"/>
  <div className="fb-top">
   <span className="fb-eyebrow"><b>OLYMPIA 2026</b><span> · BOYS&apos; FOOTBALL</span></span>
   <HeroISTClock initialNow={initialNow}/>
  </div>
  <div className="fb-head">
   <p className="fb-kicker"><span>SUN 13 DEC</span><i aria-hidden="true">/</i>MATCHDAY · FINAL DAY</p>
   <h1 id="fb-title"><span className="fb-word">F<Ball className="fb-o"/><Ball className="fb-o is-2"/>T<span>BALL</span></span></h1>
   <p className="fb-slab"><span>OWN THE PITCH</span><em>9:00 AM KICK-OFF</em></p>
   <span className="fb-cards" aria-hidden="true"><i className="is-y"/><i className="is-r"/></span>
  </div>
  <Penalty/>
  <div className="fb-grid">
   <div className="fb-col">
    {phase==='countdown'?<Jumbotron initialNow={initialNow}/>:<LiveBoard/>}
    <ul className="fb-facts">
     <li className="is-date"><span>DAY</span><b>Sun, 13 Dec</b></li>
     <li><span>KICK-OFF</span><b>9:00 AM IST</b></li>
     <li className="is-wide"><span>VENUE</span><b>{FOOTBALL_DAY.venue}</b></li>
    </ul>
   </div>
  </div>
  <div className="fb-actions">
   <Link className="fb-btn is-chalk" href="/match-centre?tab=live">Live centre</Link>
   <Link className="fb-btn" href="/sports/football">Football page</Link>
  </div>
  <div className="fb-foot"><span>PASS · PRESS · SCORE</span></div>
 </section>;
}
