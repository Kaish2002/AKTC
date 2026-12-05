import type {Event} from './data';
import {indiaDay,eventDay} from './event-days';
// The homepage looks ahead to tomorrow; skip empty days without showing past events.
export function homeScheduleDay(events:Event[],now:number){
 const tomorrow=indiaDay(new Date(now))+1;
 const days=events.filter(e=>e.status!=='cancelled'&&e.status!=='completed').flatMap(e=>{
  const day=Math.max(tomorrow,eventDay(e.start));return day<=eventDay(e.end)?[day]:[];
 });
 if(!days.length)return null;
 return new Date(Math.min(...days)*86400000).getUTCDate();
}
