import Link from 'next/link';
import {HeroISTClock} from './hero-ist-clock';
import {SportArt} from './sport-art';
import {Fireworks} from './result-spotlight';
import {matchResult,completionDelay} from '@/lib/match-result';
import {cricheroesLink} from '@/lib/cricheroes-legacy';
import {CricheroesBoard} from './cricheroes-board';
import {inningsScore,oversLabel,cricketSchema,cricketMarginText} from '@/lib/cricket';
import {todayIST,type Event} from '@/lib/data';
import type {Match} from '@/lib/content-types';

const istDate=(iso:string)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(iso));
const istTime=(iso:string)=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(iso)).toUpperCase();
const weekday=(day:number)=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short'}).format(new Date(`2026-12-${String(day).padStart(2,'0')}T12:00:00+05:30`)).toUpperCase();

function innings(match:Match){
 if(match.cricheroes){const ch=match.cricheroes;return ch.innings.filter(i=>i.started).map(i=>({side:i.side,runs:i.runs,wickets:i.wickets,overs:i.overs,target:i.side===ch.battingSide?ch.target:null}));}
 const parsed=cricketSchema.safeParse(match.cricket_state);if(!parsed.success)return null;const state=parsed.data;
 try{return state.innings.map((_,i)=>{const s=inningsScore(state,i);const side:'a'|'b'=(i===0)===(state.firstBat==='a')?'a':'b';return {side,runs:s.total,wickets:s.wickets,overs:oversLabel(s.legal),target:s.target??null};});}catch{return null;}
}

type Result=NonNullable<ReturnType<typeof matchResult>>;
const margin=(match:Match)=>{if(match.cricheroes?.result)return match.cricheroes.result.text.replace(new RegExp('^'+(match.cricheroes.result.winner==='a'?match.team_a:match.team_b)+'\\s*','i'),'')||'won';const parsed=cricketSchema.safeParse(match.cricket_state);if(!parsed.success)return null;try{return cricketMarginText(parsed.data);}catch{return null;}};
// A declared result stays on the board for five minutes, then the match counts as finished.
const finished=(m:Match,now:number)=>{const r=matchResult(m);return !!(r?.verified&&r.declaredAt&&now>=Date.parse(r.declaredAt)+completionDelay)||m.match_status==='completed';};

function Scoreboard({matches,event,now}:{matches:Match[];event:Event;now:number}){
 const live=matches.find(m=>m.match_status==='live'&&!finished(m,now));
 if(live){
  const inns=innings(live)||[];const current=inns.at(-1);const scoreFor=(side:'a'|'b')=>inns.find(i=>i.side===side);
  const result:Result|null=matchResult(live);const declared=!!result?.verified;const ended=!!result;const chBatting=live.cricheroes?.battingSide;
  const until=declared&&result?.declaredAt?Date.parse(result.declaredAt)+completionDelay:0;
  const won=(team:string)=>declared&&!result!.draw&&result!.winner===team;
  return <div className={'cm-board'+(declared?' is-result':'')} aria-label={declared?'Cricket result':'Live cricket scoreboard'}>
   {declared&&until>now&&<Fireworks until={until} variant="crackle"/>}
   <div className="cm-board-head">{declared?<span className="cm-live is-result"><i aria-hidden="true"/>RESULT</span>:ended?<span className="cm-live is-idle"><i aria-hidden="true"/>INNINGS OVER</span>:<span className="cm-live"><i aria-hidden="true"/>LIVE</span>}<span>{live.stage||'Boys Cricket'}</span></div>
   {(['a','b'] as const).map(side=>{const s=scoreFor(side);const team=side==='a'?live.team_a:live.team_b;const batting=!ended&&(chBatting!==undefined?chBatting===side:current?.side===side);return <div key={side} className={'cm-row'+(batting?' is-batting':'')+(won(team)?' is-winner':'')}>
    <span className="cm-team">{team}{batting&&<small>BATTING</small>}{won(team)&&<small className="cm-won">🏆 WINNER</small>}</span>
    <span className="cm-digits">{s?`${s.runs}/${s.wickets}`:'—'}</span><span className="cm-overs">{s?s.overs+' OV':'YET TO BAT'}</span></div>;})}
   {declared&&<p className="cm-result-line">{result!.draw||!result!.winner?'Match tied':`${result!.winner} ${margin(live)||'won'}`}</p>}
   <div className="cm-board-foot">{declared?<span>✓ Verified result</span>:ended?<span>Result awaiting declaration</span>:current?.target?<span>TARGET <b>{current.target}</b></span>:<span>{live.venue||event.venue}</span>}<Link href={'/match-centre?tab=live#match-'+live.id}>Full scorecard →</Link></div>
   {cricheroesLink(live.team_a,live.team_b)&&<a className="cm-cricheroes" href={cricheroesLink(live.team_a,live.team_b)!} target="_blank" rel="noopener noreferrer">Ball-by-ball on CricHeroes ↗</a>}
  </div>;
 }
 return <div className="cm-board" aria-label="Today's cricket fixtures">
  <div className="cm-board-head"><span className="cm-live is-idle"><i aria-hidden="true"/>TODAY</span><span>{event.venue||'Cricket ground'}</span></div>
  {matches.length?matches.slice(0,4).map(m=>{const inns=innings(m);const done=finished(m,now);return <div key={m.id} className="cm-fixture">
   <span className="cm-time">{m.starts_at?istTime(m.starts_at):'TBA'}</span>
   <span className="cm-team">{m.team_a} <em>vs</em> {m.team_b}{m.stage&&<small>{m.stage}</small>}</span>
   <span className="cm-overs">{done?(()=>{const r=matchResult(m);const score=inns?.length?inns.map(i=>`${i.runs}/${i.wickets}`).join(' · '):'';return r?.verified?<>{r.draw||!r.winner?'TIED':'🏆 '+r.winner.toUpperCase()+' WON'}{score&&<small>{score}</small>}</>:score||'RESULT';})():'UPCOMING'}</span></div>;})
  :<div className="cm-empty"><span className="cm-digits">0/0</span><p>Fixtures for today will appear here the moment they are announced.</p></div>}
  <div className="cm-board-foot"><span>Ball-by-ball on the Live page</span><Link href="/match-centre?tab=live">Live centre →</Link></div>
 </div>;
}

export function CricketMatchdayHero({event,matches,initialNow}:{event:Event;matches:Match[];initialNow:number}){
 const date=todayIST();const day=Number(date.slice(8));
 const today=matches.filter(m=>m.sport==='cricket'&&((m.match_status==='live'&&!finished(m,initialNow))||(m.starts_at&&istDate(m.starts_at)===date))).sort((a,b)=>Number(b.match_status==='live'&&!finished(b,initialNow))-Number(a.match_status==='live'&&!finished(a,initialNow))||(a.starts_at||'').localeCompare(b.starts_at||''));
 const days=Array.from({length:event.end-event.start+1},(_,i)=>event.start+i);
 return <section className="hero cm-hero" aria-labelledby="cm-title">
  <div className="cm-floodlight left" aria-hidden="true"/><div className="cm-floodlight right" aria-hidden="true"/>
  <div className="hero-top"><span className="eyebrow">AJMAL KHAN TIBBIYA COLLEGE<br/>ALIGARH MUSLIM UNIVERSITY</span><div className="hero-meta"><HeroISTClock initialNow={initialNow}/><span className="edition">CRICKET WEEK<br/><b>DAY {String(day-event.start+1).padStart(2,'0')} OF {String(days.length).padStart(2,'0')}</b></span></div></div>
  <div className="cm-grid">
   <div className="cm-copy">
    <span className="cm-kicker">OLYMPIA 2026 · {event.category.toUpperCase()} CRICKET</span>
    <h1 id="cm-title"><span className="cm-outline">CRICKET</span><span className="cm-solid">MATCH<span className="cm-ball" aria-hidden="true"/>DAY</span></h1>
    <p>Bat. Ball. Boundaries. Boys Cricket is on today at <b>{event.venue||'the cricket ground'}</b>. Follow every run, wicket and over live.</p>
    <div className="hero-actions"><Link className="button gold" href="/match-centre?tab=live">Live cricket score</Link><Link className="button outline" href="/sports/cricket">Cricket fixtures</Link></div>
   </div>
   <div className="cm-stage">
    <svg className="cm-field" viewBox="0 0 400 300" aria-hidden="true"><ellipse cx="200" cy="150" rx="190" ry="138" className="cm-rope"/><ellipse cx="200" cy="150" rx="112" ry="82" className="cm-circle"/><rect x="190" y="112" width="20" height="76" rx="2" className="cm-strip"/><path d="M190 122h20M190 178h20" className="cm-crease"/><circle className="cm-fielder" cx="95" cy="80" r="4"/><circle className="cm-fielder" cx="310" cy="95" r="4"/><circle className="cm-fielder" cx="70" cy="190" r="4"/><circle className="cm-fielder" cx="300" cy="215" r="4"/><circle className="cm-fielder" cx="200" cy="40" r="4"/><circle className="cm-fielder" cx="150" cy="245" r="4"/><path className="cm-arc" d="M200 125 Q 300 -20 372 70"/><circle className="cm-flight" r="6"><animateMotion dur="3.2s" repeatCount="indefinite" path="M200 125 Q 300 -20 372 70" keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear"/></circle></svg>
    <SportArt kind="cricket" className="cm-bat"/>
    {(()=>{const board=<Scoreboard matches={today} event={event} now={initialNow}/>;const ch=today.find(m=>cricheroesLink(m.team_a,m.team_b));const url=ch&&cricheroesLink(ch.team_a,ch.team_b);return ch&&url?<CricheroesBoard teamA={ch.team_a} teamB={ch.team_b} url={url} stage={ch.stage} fallback={board}/>:board;})()}
   </div>
  </div>
  <ol className="cm-days" aria-label="Cricket week days">{days.map(d=><li key={d} className={d===day?'is-today':d<day?'is-done':''} aria-current={d===day?'date':undefined}><span>{weekday(d)}</span><b>{String(d).padStart(2,'0')}</b><small>{d===day?'TODAY':d<day?'PLAYED':'DEC'}</small></li>)}</ol>
  <div className="hero-foot"><span>ORGANISED BY BATCH OF 2022, AKTC</span><span>PLAY WITH PRIDE. WIN WITH RESPECT.</span></div>
 </section>;
}
