import {cricketSchema,inningsScore} from './cricket';
import {scoreStatus} from './sport-score';
export function matchStatus(match:{sport:string;score_summary:string|null;match_status:string;cricket_state?:unknown;cricheroes?:{status:string}|null}){
 if(match.cricheroes)return match.cricheroes.status==='upcoming'?match.match_status:match.cricheroes.status;
 if(match.sport==='cricket'){
  const parsed=cricketSchema.safeParse(match.cricket_state);
  if(parsed.success){
   try{
    const state=parsed.data;
    // A finished first innings is an interval, not a completed match.
    return state.innings.length===2&&inningsScore(state,1).ended?'completed':'live';
   }catch{return match.match_status;}
  }
 }
 return scoreStatus(match.score_summary,match.match_status);
}
