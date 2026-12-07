import type {Event} from './data';
import {matchResult,resultLiveUntil} from './match-result';
import type {Match} from './content-types';
const dayMs=86400000;
export function indiaDay(now:Date){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const part=(type:string)=>Number(parts.find(p=>p.type===type)!.value);return Date.UTC(part('year'),part('month')-1,part('day'))/dayMs;}
export function eventDay(day:number){return Date.UTC(2026,11,day)/dayMs;}
export function isTrial(match:Pick<Match,'stage'>){return /\btest only\b|\btrial\b|\bpractice\b/i.test(match.stage||'');}
export function eventBucket(event:Event,today:number){if(event.status==='cancelled')return null;if(event.status==='completed')return 'completed';if(event.status==='live')return 'live';return eventDay(event.end)>=today?'upcoming':null;}
export function dayHeading(day:number){return new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',day:'numeric',month:'long'}).format(new Date(day*dayMs));}
export function datedMatchBucket(match:Match,_events:Event[],_today:number,now=Date.now()){
 const result=matchResult(match);if(result?.verified&&result.declaredAt){const declared=Date.parse(result.declaredAt);if(Number.isFinite(declared)&&declared<=now)return now>=resultLiveUntil(match,result.declaredAt)?'completed':'live';}
 return match.match_status==='live'?'live':'upcoming';
}
export function upcomingDay(events:Event[],matches:Match[],today:number,now:number){
 const official=matches.filter(m=>!isTrial(m));const candidates:number[]=[];
 for(const e of events){if(e.status==='cancelled'||e.status==='completed'||eventDay(e.end)<today)continue;const day=Math.max(today,eventDay(e.start));const own=official.filter(m=>m.sport===e.sport&&m.category===e.category&&(!m.starts_at||indiaDay(new Date(m.starts_at))===day));if(own.length?own.some(m=>datedMatchBucket(m,events,today,now)==='upcoming'):e.status!=='live')candidates.push(day);}
 for(const m of official){if(m.starts_at&&datedMatchBucket(m,events,today,now)==='upcoming'){const day=indiaDay(new Date(m.starts_at));if(day>=today)candidates.push(day);}}
 return candidates.length?Math.min(...candidates):null;
}
export function latestWinner(matches:Match[],events:Event[],now:number){
 const today=indiaDay(new Date(now));const winners=matches.filter(m=>{const r=matchResult(m);return m.published&&r?.verified&&!r.draw&&r.winner&&r.declaredAt&&Date.parse(r.declaredAt)<=now&&indiaDay(new Date(r.declaredAt))===today;}).sort((a,b)=>Date.parse(matchResult(b)!.declaredAt!)-Date.parse(matchResult(a)!.declaredAt!));
 const latest=winners.find(m=>!isTrial(m))||winners[0];if(!latest)return null;
 const result=matchResult(latest)!;const trial=isTrial(latest);
 const remaining=matches.some(m=>m.published&&isTrial(m)===trial&&m.id!==latest.id&&m.starts_at&&indiaDay(new Date(m.starts_at))===today&&datedMatchBucket(m,events,today,now)!=='completed'&&!matchResult(m)?.verified);
 const lastOfDay=!remaining;
 if(now>=resultLiveUntil(latest,result.declaredAt!)&&!lastOfDay)return null;
 return {match:latest,result,lastOfDay,trial};
}
