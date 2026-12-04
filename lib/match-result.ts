import type {Match} from './content-types';
import {readSportScore} from './sport-score';
import {cricketSchema,inningsScore} from './cricket';
export function matchResult(match:Match){
 if(match.sport==='cricket'){
  const parsed=cricketSchema.safeParse(match.cricket_state);if(!parsed.success||parsed.data.innings.length!==2)return null;
  try{const state=parsed.data;const score=inningsScore(state,1);if(!score.ended)return null;const chasing=state.firstBat==='a'?match.team_b:match.team_a;const defending=state.firstBat==='a'?match.team_a:match.team_b;const draw=score.total===score.target!-1;return {winner:draw?null:score.total>=score.target!?chasing:defending,draw,verified:state.verified===true,declaredAt:state.declaredAt|| (state.verified?match.updated_at:null)||null};}catch{return null;}
 }
 const score=readSportScore(match.score_summary);if(!score||score.outcome==='ongoing')return null;
 return {winner:score.outcome==='a'?match.team_a:score.outcome==='b'?match.team_b:null,draw:score.outcome==='draw',verified:score.verified===true,declaredAt:score.declaredAt||(score.verified?match.updated_at:null)||null};
}
export const completionDelay=5*60*1000;
export function matchScoreLabel(match:Match){
 if(match.sport==='cricket'){
  const parsed=cricketSchema.safeParse(match.cricket_state);if(parsed.success){try{const state=parsed.data,s=inningsScore(state,state.innings.length-1);return `${s.total}/${s.wickets} · ${Math.floor(s.legal/6)}.${s.legal%6} overs`;}catch{return 'Score pending';}}
 }
 const score=readSportScore(match.score_summary);if(!score)return match.score_summary||'Score pending';if(score.sets.length)return score.sets.map(set=>set.join('–')).join(', ');if(score.a!==null&&score.b!==null)return `${score.a}–${score.b}`;return '';
}
