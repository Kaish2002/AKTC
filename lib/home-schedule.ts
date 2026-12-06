import type {Event} from './data';
import {indiaDay,eventDay} from './event-days';
// Show today’s planned events first, then the next scheduled day.
export function homeScheduleDay(events:Event[],now:number){
 const today=indiaDay(new Date(now));
 const days=events.filter(e=>e.status!=='cancelled'&&e.status!=='completed').flatMap(e=>{
  const day=Math.max(today,eventDay(e.start));return day<=eventDay(e.end)?[day]:[];
 });
 if(!days.length)return null;
 return new Date(Math.min(...days)*86400000).getUTCDate();
}
