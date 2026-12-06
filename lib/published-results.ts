import type {Match} from './content-types';
import type {Event} from './data';
import {datedMatchBucket,indiaDay} from './event-days';
import {matchResult} from './match-result';
import {tournamentRound} from './tournament';
const roundPriority:Record<string,number>={'Final':6,'Third-place play-off':5,'Semi-final':4,'Quarter-final':3,'Round of 16':2,'League / early rounds':1};
export function compareCompletedRounds(a:Match,b:Match){
 const level=roundPriority[tournamentRound(b.stage)]-roundPriority[tournamentRound(a.stage)];
 if(level)return level;
 const earlyRound=(m:Match)=>Number(m.stage?.match(/(?:^| · )Round (\d+)(?:$| · )/i)?.[1]||0);
 if(tournamentRound(a.stage)==='League / early rounds'){const numbered=earlyRound(b)-earlyRound(a);if(numbered)return numbered;}
 return Date.parse(matchResult(b)?.declaredAt||b.starts_at||'1970-01-01')-Date.parse(matchResult(a)?.declaredAt||a.starts_at||'1970-01-01');
}
export function completedResultFixtures(matches:Match[],events:Event[],now:number,champions=false){
 const today=indiaDay(new Date(now));
 return matches.filter(m=>{
  const result=matchResult(m);
  if(!m.published||!result?.verified||datedMatchBucket(m,events,today,now)!=='completed')return false;
  return !champions||(!/test only|practice/i.test(m.stage||'')&&tournamentRound(m.stage)==='Final'&&!result.draw);
 }).sort(compareCompletedRounds);
}
