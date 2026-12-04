import type {Team} from '@/lib/team-rosters';
import {ScorecardMembers} from './scorecard-members';
import {WinnerCelebration} from './winner-celebration';
import {readSportScore,scoreMode} from '@/lib/sport-score';
export function SportScorecard({summary,sport,teamA,teamB,status,teams=[],category='Boys'}:{summary:string|null;sport:string;teamA:string;teamB:string;status?:'upcoming'|'live'|'completed';teams?:Team[];category?:string}){
 const members=sport==='volleyball'?<ScorecardMembers teams={teams} category={category} teamA={teamA} teamB={teamB}/>:null;
 const score=status==='upcoming'?null:readSportScore(summary);if(!score)return <><p>{status==='upcoming'?'Score not yet published':summary||'Score not yet published'}</p>{members}</>;
 const mode=scoreMode(sport);const names=[teamA,teamB];
 return <div className="sport-scorecard">{(score.outcome==='a'||score.outcome==='b')&&<WinnerCelebration key={score.outcome} name={score.outcome==='a'?teamA:teamB} verified={score.verified===true}/>}<div className="sport-score-teams">{names.map((name,i)=><div key={i} className={score.outcome===(i===0?'a':'b')?'score-team-winner':''}><strong>{name}</strong>{mode==='points'&&<b>{i===0?score.a:score.b}</b>}<span>{score.outcome==='ongoing'?'In progress':score.outcome==='draw'?'Draw':score.outcome===(i===0?'a':'b')?'Winner':'Runner-up'}</span></div>)}</div>{score.outcome==='draw'&&<p className="verified-draw">Draw / tie · {score.verified?'Verified result':'Awaiting re-verification'}</p>}{mode==='sets'&&<div className="sport-set-table" tabIndex={0} aria-label="Set scores, scroll horizontally"><table><caption>Points by set / game</caption><thead><tr><th scope="col">Team / player</th>{score.sets.map((_,i)=><th scope="col" key={i}>{i+1}</th>)}</tr></thead><tbody>{names.map((name,i)=><tr key={i}><th scope="row">{name}</th>{score.sets.map((set,j)=><td key={j}>{set[i]}</td>)}</tr>)}</tbody></table></div>}{score.note&&<p className="muted">{score.note}</p>}{members}</div>;
}
