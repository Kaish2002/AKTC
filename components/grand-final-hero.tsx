'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {Fireworks} from './result-spotlight';
import type {Match} from '@/lib/content-types';
import {matchResult} from '@/lib/match-result';
import {GRAND_FINAL,countdownParts,findGrandFinal,grandFinalPhase} from '@/lib/grand-final';
import {innings,margin} from './cricket-matchday';
import {HeroISTClock} from './hero-ist-clock';

const pad=(n:number)=>String(n).padStart(2,'0');

function Trophy(){
 return <svg className="gf-trophy" viewBox="0 0 120 150" aria-hidden="true">
  <defs><linearGradient id="gf-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff4c4"/><stop offset=".45" stopColor="#f2c14e"/><stop offset="1" stopColor="#a8701d"/></linearGradient></defs>
  <path d="M30 14h60v26c0 24-13 42-30 42S30 64 30 40z" fill="url(#gf-gold)"/>
  <path d="M30 22H14c0 20 8 32 22 34M90 22h16c0 20-8 32-22 34" fill="none" stroke="url(#gf-gold)" strokeWidth="6" strokeLinecap="round"/>
  <path d="M52 80h16l4 26H48z" fill="url(#gf-gold)"/>
  <rect x="34" y="106" width="52" height="12" rx="2" fill="url(#gf-gold)"/>
  <rect x="26" y="118" width="68" height="18" rx="3" fill="#2a1b05" stroke="url(#gf-gold)" strokeWidth="3"/>
  <path d="M60 28l4.5 9 10 1.5-7.2 7 1.7 10-9-4.7-9 4.7 1.7-10-7.2-7 10-1.5z" fill="#fff8e1" opacity=".9"/>
 </svg>;
}

function Countdown({initialNow}:{initialNow:number}){
 const [now,setNow]=useState(initialNow);
 // Milliseconds need every frame, so the countdown runs its own animation loop.
 useEffect(()=>{let raf=0;const loop=()=>{setNow(Date.now());raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf);},[]);
 const c=countdownParts(now);
 const units:[string,string,string][]=[[pad(c.hours),'Hrs',''],[pad(c.minutes),'Mins',''],[pad(c.seconds),'Secs',' is-sec'],[String(c.millis).padStart(3,'0'),'Ms',' is-ms']];
 return <div className="gf-panel gf-countdown" role="timer" aria-label="Countdown to the first ball at 11:00 AM IST, Thursday 10 December">
  <span className="gf-panel-label"><i aria-hidden="true"/>FIRST BALL IN</span>
  <div className="gf-tiles" aria-hidden="true">{units.map(([v,l,cls])=><div key={l} className={'gf-tile'+cls}><b>{v}</b><span>{l}</span></div>)}</div>
  <p className="gf-panel-note">Thursday 10 December · <b>11:00 AM IST</b></p>
 </div>;
}

function Starting(){
 return <div className="gf-panel gf-starting" aria-live="polite">
  <span className="gf-panel-label is-warm"><i aria-hidden="true"/>IT&apos;S 11:00 AM · GROUND IS SET</span>
  <strong className="gf-starting-title">Match starting <em>shortly</em></strong>
  <div className="gf-dots" aria-hidden="true"><i/><i/><i/></div>
  <p className="gf-panel-note">Toss and warm-ups underway. This screen turns live the moment the first ball is bowled.</p>
 </div>;
}

function LiveBoard({match}:{match:Match}){
 const inns=innings(match)||[];const current=inns.at(-1);const of=(side:'a'|'b')=>inns.find(i=>i.side===side);
 const batting=match.cricheroes?.battingSide??current?.side;
 return <div className="gf-panel gf-live" aria-live="polite" aria-label="Grand final live score">
  <span className="gf-panel-label is-live"><i aria-hidden="true"/>LIVE · GRAND FINAL</span>
  {(['a','b'] as const).map(side=>{const s=of(side);const team=side==='a'?match.team_a:match.team_b;return <div key={side} className={'gf-score-row'+(batting===side&&s?' is-batting':'')}>
   <span className="gf-score-team">{team}{batting===side&&s&&<small>BATTING</small>}</span>
   <span className="gf-score-runs">{s?`${s.runs}/${s.wickets}`:'—'}</span>
   <span className="gf-score-overs">{s?`${s.overs} ov`:'Yet to bat'}</span>
  </div>;})}
  <p className="gf-panel-note">{current?.target?<>Target <b>{current.target}</b> · {GRAND_FINAL.overs} overs a side</>:<>{GRAND_FINAL.overs} overs a side · {match.venue||GRAND_FINAL.venue}</>}</p>
  <Link className="gf-cta" href={'/match-centre?tab=live#match-'+match.id}>Ball-by-ball scorecard →</Link>
 </div>;
}

function LiveManual(){
 return <div className="gf-panel gf-live" aria-live="polite">
  <span className="gf-panel-label is-live"><i aria-hidden="true"/>LIVE · GRAND FINAL</span>
  <strong className="gf-starting-title">We&apos;re <em>underway</em></strong>
  <p className="gf-panel-note">Follow every ball in the live centre.</p>
  <Link className="gf-cta" href="/match-centre?tab=live">Live centre →</Link>
 </div>;
}

function Champions({match}:{match:Match}){
 const r=matchResult(match);const winner=r&&!r.draw?r.winner:null;const inns=innings(match)||[];
 return <div className="gf-panel gf-result" aria-live="polite">
  <span className="gf-panel-label"><i aria-hidden="true"/>{r?.verified?'FULL TIME · VERIFIED':'FULL TIME'}</span>
  {winner?<><span className="gf-result-kicker">CHAMPIONS</span><strong className="gf-result-team">{winner}</strong><p className="gf-panel-note">{winner} {margin(match)||'won'}</p></>
   :<strong className="gf-starting-title">Final <em>complete</em></strong>}
  {inns.length>0&&<p className="gf-panel-note gf-result-score">{inns.map(i=>`${i.side==='a'?match.team_a:match.team_b} ${i.runs}/${i.wickets} (${i.overs})`).join(' · ')}</p>}
  <Link className="gf-cta" href={'/match-centre?tab=live#match-'+match.id}>Full scorecard →</Link>
 </div>;
}

export function GrandFinalHero({matches,initialNow}:{matches:Match[];initialNow:number}){
 const [now,setNow]=useState(initialNow);
 useEffect(()=>{const tick=()=>setNow(Date.now());tick();const t=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',tick);};},[]);
 const final=findGrandFinal(matches);const phase=grandFinalPhase(final,now);
 const teamA=final?.team_a||GRAND_FINAL.teams[0];const teamB=final?.team_b||GRAND_FINAL.teams[1];
 const otherLive=matches.find(m=>m.sport==='cricket'&&m.id!==final?.id&&m.match_status==='live'&&!matchResult(m)?.verified);
 return <section className={'hero gf-hero is-'+phase} aria-labelledby="gf-title">
  <div className="gf-sky" aria-hidden="true"><Fireworks until={GRAND_FINAL.showUntil} variant="peony"/><span className="gf-beam b1"/><span className="gf-beam b2"/><span className="gf-beam b3"/><span className="gf-sparkles"/></div>
  <div className="gf-top">
   <span className="gf-eyebrow">OLYMPIA 2026 · BOYS CRICKET</span>
   <HeroISTClock initialNow={initialNow}/>
  </div>
  {otherLive&&<Link className="gf-other-live" href={'/match-centre?tab=live#match-'+otherLive.id}><i aria-hidden="true"/>LIVE NOW · {otherLive.team_a} vs {otherLive.team_b}{otherLive.stage?` · ${otherLive.stage}`:''} →</Link>}
  <div className="gf-grid">
   <div className="gf-head">
    <Trophy/>
    <h1 id="gf-title"><span className="gf-the">The</span><span className="gf-grand">GRAND</span><span className="gf-final">FINAL</span></h1>
    <div className="gf-versus">
     <span className="gf-side"><small>BATCH</small><b>{teamA}</b></span>
     <span className="gf-vs" aria-label="versus">VS</span>
     <span className="gf-side"><small>BATCH</small><b>{teamB}</b></span>
    </div>
   </div>
   <div className="gf-stage">
    {phase==='countdown'&&<Countdown initialNow={initialNow}/>}
    {phase==='starting'&&<Starting/>}
    {phase==='live'&&(final?<LiveBoard match={final}/>:<LiveManual/>)}
    {phase==='result'&&final&&<Champions match={final}/>}
    <ul className="gf-facts">
     <li><span>DATE</span><b>Thu, 10 Dec</b></li>
     <li><span>FIRST BALL</span><b>11:00 AM IST</b></li>
     <li><span>VENUE</span><b>{final?.venue||GRAND_FINAL.venue}</b></li>
     <li><span>FORMAT</span><b>{GRAND_FINAL.overs} overs a side</b></li>
    </ul>
    <div className="gf-actions">
     <Link className="gf-btn is-gold" href="/match-centre?tab=live">{phase==='live'?'Watch live score':'Live centre'}</Link>
     <Link className="gf-btn" href="/sports/cricket">Road to the final</Link>
    </div>
   </div>
  </div>
  <div className="gf-foot"><span>ONE MATCH. ONE TROPHY.</span><span>WILLINGDON · ALIGARH</span></div>
 </section>;
}
