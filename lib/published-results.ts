import type {Match} from './content-types';
import type {Event} from './data';
import {datedMatchBucket,indiaDay} from './event-days';
import {matchResult} from './match-result';
import {tournamentRound} from './tournament';
export function completedResultFixtures(matches:Match[],events:Event[],now:number,champions=false){
 const today=indiaDay(new Date(now));
 return matches.filter(m=>{
  const result=matchResult(m);
  if(!m.published||!result?.verified||datedMatchBucket(m,events,today,now)!=='completed')return false;
  return !champions||(!/test only|practice/i.test(m.stage||'')&&tournamentRound(m.stage)==='Final'&&!result.draw);
 }).sort((a,b)=>Date.parse(matchResult(b)?.declaredAt||b.starts_at||'1970-01-01')-Date.parse(matchResult(a)?.declaredAt||a.starts_at||'1970-01-01'));
}
