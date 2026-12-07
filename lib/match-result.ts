import type {Match} from './content-types';
import {readSportScore} from './sport-score';
import {cricketSchema,inningsScore,cricketResult} from './cricket';
export function matchResult(match:Match){
 if(match.cricheroes){const r=match.cricheroes.result;if(!r)return null;return {winner:r.draw||!r.winner?null:r.winner==='a'?match.team_a:match.team_b,draw:r.draw||!r.winner,verified:true,declaredAt:r.endedAt};}
 if(match.sport==='cricket'){
  const parsed=cricketSchema.safeParse(match.cricket_state);if(!parsed.success||parsed.data.innings.length!==2)return null;
  try{const state=parsed.data;const result=cricketResult(state);if(!result)return null;return {winner:result.outcome==='draw'?null:result.outcome==='a'?match.team_a:match.team_b,draw:result.outcome==='draw',verified:state.verified===true,declaredAt:state.declaredAt||(state.verified?match.updated_at:null)||null};}catch{return null;}
 }
 const score=readSportScore(match.score_summary);if(!score||score.outcome==='ongoing')return null;
 return {winner:score.outcome==='a'?match.team_a:score.outcome==='b'?match.team_b:null,draw:score.outcome==='draw',verified:score.verified===true,declaredAt:score.declaredAt||(score.verified?match.updated_at:null)||null};
}
export const completionDelay=5*60*1000;
// Requested one-day Live result display for Teachers vs 2021.
export function resultLiveUntil(match:Match,declaredAt:string){
 const normal=Date.parse(declaredAt)+completionDelay;
 return match.id==='028a14e1-a50b-4959-b2b1-b9db80241409'&&declaredAt.startsWith('2026-12-07')?Math.max(normal,Date.parse('2026-12-08T00:00:00+05:30')):normal;
}
export function matchScoreLabel(match:Match){
 if(match.cricheroes){const c=match.cricheroes.innings.filter(i=>i.started).at(-1);return c?`${c.runs}/${c.wickets} · ${c.overs} overs`:'Yet to start';}
 if(match.sport==='cricket'){
  const parsed=cricketSchema.safeParse(match.cricket_state);if(parsed.success){try{const state=parsed.data,s=inningsScore(state,state.innings.length-1);return `${s.total}/${s.wickets} · ${Math.floor(s.legal/6)}.${s.legal%6} overs`;}catch{return 'Score pending';}}
 }
 const score=readSportScore(match.score_summary);if(!score)return match.score_summary||'Score pending';if(score.sets.length)return score.sets.map(set=>set.join('–')).join(', ');if(score.a!==null&&score.b!==null)return `${score.a}–${score.b}`;return '';
}
