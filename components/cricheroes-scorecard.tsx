import {CricketScorecard} from './cricket-scorecard';
import type {CricketState} from '@/lib/cricket';
import {ExternalLink} from 'lucide-react';
import {WinnerCelebration} from './winner-celebration';
import type {CricHeroesLive} from '@/lib/cricheroes-types';

const legalBalls=(overs:string)=>{const [o,b]=overs.split('.').map(Number);return (o||0)*6+(b||0);};
const time=(iso:string)=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}).format(new Date(iso));

function ballClass(token:string){const t=token.toLowerCase();if(t==='w')return 'is-wicket';if(/wd|nb|lb|b/.test(t))return 'is-extra';if(t==='6')return 'is-six';if(t==='4')return 'is-four';return '';}

// Live scorecard mirrored from CricHeroes (see lib/cricheroes.ts).
export function CricHeroesScorecard({live,teamA,teamB,snapshotState}:{live:CricHeroesLive;teamA:string;teamB:string;snapshotState?:CricketState|null}){
 const name=(side:'a'|'b')=>side==='a'?teamA:teamB;
 const current=live.innings.filter(i=>i.started).at(-1)||null;
 const legal=current?legalBalls(current.overs):0;const left=Math.max(0,live.overs*6-legal);
 const needed=live.target&&current?Math.max(0,live.target-current.runs):null;
 const overs=live.recent.split('|').map(o=>o.trim().split(/\s+/).filter(Boolean));
 const first=live.innings.find(i=>i.inning===1&&i.started)?.side||live.battingSide||'a';const order:('a'|'b')[]=first==='a'?['a','b']:['b','a'];
 const winner=live.result&&!live.result.draw&&live.result.winner?name(live.result.winner):null;
 return <div className="cricket-card ch-card">
  <div className="ch-source"><span className={'ch-dot'+(live.status==='live'?' is-live':'')} aria-hidden="true"/><span>{live.status==='live'?'Live from CricHeroes':live.status==='completed'?'Final · CricHeroes':'CricHeroes'} · updated {time(live.fetchedAt)}</span><a href={live.url} target="_blank" rel="noopener noreferrer">Full scorecard<ExternalLink size={13} aria-hidden="true"/></a></div>
  <div className="ch-innings">{order.map(side=>{const inn=live.innings.filter(i=>i.side===side&&i.started);const batting=live.status==='live'&&live.battingSide===side;return <div key={side} className={'ch-team'+(batting?' is-batting':'')+(winner===name(side)?' is-winner':'')}>
   <span className="ch-team-name">{name(side)}{batting&&<small>BATTING</small>}{winner===name(side)&&<small>WON</small>}</span>
   {inn.length?<span className="ch-team-score">{inn.map(i=><b key={i.inning}>{i.runs}<small>/{i.wickets}</small></b>)}<em>{inn.map(i=>i.overs).join(' & ')} / {live.overs} ov</em></span>:<span className="ch-team-score"><em>Yet to bat</em></span>}
  </div>;})}</div>
  {live.result?(winner?<WinnerCelebration name={winner} detail={live.result.text} verified/>:<p className="cricket-target">{live.result.text}</p>)
   :live.target&&live.battingSide===null?<p className="cricket-target">First innings complete · Target {live.target} from {live.overs} overs.</p>:live.target&&needed!==null&&current?<p className="cricket-target">Target {live.target} · Need {needed} from {left} balls{live.rrr?` · Required rate ${live.rrr}`:''}</p>
   :current?<p className="cricket-target">{name(current.side)} {current.runs}/{current.wickets} · Run rate {live.crr||'0.00'}{live.toss?` · ${live.toss}`:''}</p>
   :live.toss?<p className="cricket-target">{live.toss}</p>:null}
  {live.status==='live'&&(live.batters.length>0||live.bowler)&&<div className="cricket-crease" aria-label="At the crease">
   {live.batters.map(b=><div key={b.name} className={'cricket-crease-row'+(b.striker?' is-striker':'')}><span>{b.name}{b.striker&&<i aria-label="on strike"> *</i>}</span><b>{b.runs}<small> ({b.balls})</small></b></div>)}
   {live.bowler&&<div className="cricket-crease-row is-bowler"><span><small>Bowling</small>{live.bowler.name}</span><b>{live.bowler.wickets}-{live.bowler.runs}<small> ({live.bowler.overs})</small></b></div>}
  </div>}
  {overs.some(o=>o.length)&&<div className="ch-recent"><span className="eyebrow">Recent</span><div className="cricket-balls" aria-label="Recent deliveries">{overs.map((o,i)=><span key={i} className="ch-over">{o.map((t,j)=><span key={j} className={ballClass(t)}>{t.toUpperCase()==='W'?'W':t}</span>)}</span>)}</div></div>}
  {(live.partnership||live.lastWicket)&&live.status==='live'&&<p className="ch-meta">{live.partnership&&<>Partnership <b>{live.partnership}</b></>}{live.partnership&&live.lastWicket&&' · '}{live.lastWicket&&<>Last wicket <b>{live.lastWicket}</b></>}</p>}
  {snapshotState?.innings[0]?.snapshot&&<details className="fixture-team-members"><summary>Detailed batting & bowling · innings statistics</summary><CricketScorecard state={{...snapshotState,innings:[{...snapshotState.innings[0],balls:[]}]}} teamA={teamA} teamB={teamB}/></details>}
  {live.balls.length>0&&<ol className="ch-commentary" aria-label="Ball by ball commentary">{live.balls.slice(0,6).map(b=><li key={b.id} className={b.kind?'is-'+b.kind:''}><b>{b.ball}</b><span>{b.text}</span></li>)}</ol>}
 </div>;
}
