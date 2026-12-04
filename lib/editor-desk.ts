import type {Match} from './content-types';
import type {Event} from './data';
import {indiaDay,eventDay} from './event-days';
export function fixtureOnDay(match:Match,events:Event[],iso:string){if(match.starts_at)return indiaDay(new Date(match.starts_at))===indiaDay(new Date(iso+'T12:00:00+05:30'));const e=events.find(e=>e.id===match.event_id)||events.find(e=>e.sport===match.sport&&e.category===match.category);if(!e||e.status==='cancelled')return false;const day=indiaDay(new Date(iso+'T12:00:00+05:30'));return day>=eventDay(e.start)&&day<=eventDay(e.end);}
export function timeOrder(a:Match,b:Match){return (a.starts_at?Date.parse(a.starts_at):Infinity)-(b.starts_at?Date.parse(b.starts_at):Infinity)||a.team_a.localeCompare(b.team_a);}
export function inputIST(value:string|null){return value?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(value)).replace(' ','T'):'';}
