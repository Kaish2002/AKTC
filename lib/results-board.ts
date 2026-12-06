import type {Match} from './content-types';
import {matchResult} from './match-result';
import {tournamentRound} from './tournament';
import {compareCompletedRounds} from './published-results';
export function resultRoundLabel(match:Match){
 const round=tournamentRound(match.stage);
 if(round!=='League / early rounds')return round;
 return match.stage?.split(' · ').find(part=>/^Round \d+$/i.test(part))||'Early rounds';
}
// Draw connections only when the recorded winners establish a complete knockout path.
export function volleyballResultsBracket(matches:Match[]){
 const official=matches.filter(m=>!/test only|practice|trial/i.test(m.stage||''));
 const finals=official.filter(m=>tournamentRound(m.stage)==='Final');
 const semis=official.filter(m=>tournamentRound(m.stage)==='Semi-final');
 const quarters=official.filter(m=>tournamentRound(m.stage)==='Quarter-final');
 if(finals.length!==1||semis.length!==2||quarters.length!==4||official.length!==7)return null;
 const final=finals[0];
 function feeders(match:Match,candidates:Match[]){return [match.team_a,match.team_b].map(team=>candidates.find(m=>matchResult(m)?.verified&&matchResult(m)?.winner===team));}
 const orderedSemis=feeders(final,semis);if(orderedSemis.some(m=>!m))return null;
 const orderedQuarters=orderedSemis.flatMap(m=>feeders(m!,quarters));
 if(orderedQuarters.some(m=>!m)||new Set(orderedQuarters.map(m=>m!.id)).size!==4)return null;
 if(!matchResult(final)?.verified)return null;
 return {final,semis:orderedSemis as Match[],quarters:orderedQuarters as Match[]};
}
export function sortBoardMatches(matches:Match[]){return [...matches].sort(compareCompletedRounds);}
