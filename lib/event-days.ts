import type {Event} from './data';
import {matchResult,completionDelay} from './match-result';
import {matchStatus} from './match-status';
import type {Match} from './content-types';
const dayMs=86400000;
export function indiaDay(now:Date){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const part=(type:string)=>Number(parts.find(p=>p.type===type)!.value);return Date.UTC(part('year'),part('month')-1,part('day'))/dayMs;}
export function eventDay(day:number){return Date.UTC(2026,11,day)/dayMs;}
export function eventBucket(event:Event,today:number){if(event.status==='cancelled')return null;const start=eventDay(event.start),end=eventDay(event.end);if(today>end)return 'completed';if(today>=start)return 'live';if(start===today+1)return 'upcoming';return null;}
export function dayHeading(day:number){return new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',day:'numeric',month:'long'}).format(new Date(day*dayMs));}
export function datedMatchBucket(match:Match,events:Event[],today:number,now=Date.now()){
 const result=matchResult(match);if(result?.verified&&result.declaredAt){const declared=Date.parse(result.declaredAt);if(Number.isFinite(declared))return now>=declared+completionDelay?'completed':'live';}
 if(match.starts_at){const day=indiaDay(new Date(match.starts_at));return day<today?'completed':day===today?'live':day===today+1?'upcoming':null;}
 const event=events.find(e=>e.sport===match.sport&&e.category===match.category);
 return event?eventBucket(event,today):matchStatus(match);
}
