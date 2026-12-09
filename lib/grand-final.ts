import type {Match} from './content-types';
import {matchResult} from './match-result';
import {cricketSchema} from './cricket';

// Boys cricket grand final. The first ball is fixed at 10:00 AM IST, so the countdown
// is the same instant for every visitor, whatever their own time zone is.
export const GRAND_FINAL={
 kickoff:Date.parse('2026-12-10T10:00:00+05:30'),
 // The homepage switches to the grand-final theme from this moment…
 showFrom:Date.parse('2026-12-09T00:00:00+05:30'),
 // …and back to the normal homepage at midnight after the final.
 showUntil:Date.parse('2026-12-11T00:00:00+05:30'),
 date:'2026-12-10',
 venue:'Willingdon Cricket Ground',
 overs:16,
 // Finalists confirmed on 9 Dec. A Score desk fixture with stage "Final" overrides these.
 teams:['2022','2023'] as const,
};

// Emergency switch if the Score desk is unavailable on match day: set to 'live' to
// show the live state without a fixture, or 'starting' to hold the pre-match screen.
// Leave null to follow the Score desk.
export const GRAND_FINAL_MANUAL:null|'starting'|'live'=null;

export type GrandFinalPhase='countdown'|'starting'|'live'|'result';

export const grandFinalWindow=(now:number)=>now>=GRAND_FINAL.showFrom&&now<GRAND_FINAL.showUntil;

const istDate=(iso:string)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(iso));
const isFinalStage=(stage:string|null)=>!!stage&&/\bfinal\b/i.test(stage)&&!/semi|quarter|play-?off/i.test(stage);

// The final is the published boys cricket fixture whose stage says "Final", or failing
// that, the boys cricket fixture scheduled on the final's date.
export function findGrandFinal(matches:Match[]){
 const cricket=matches.filter(m=>m.sport==='cricket'&&m.category==='Boys'&&m.published!==false&&!/test only|practice/i.test(m.stage||''));
 return cricket.find(m=>isFinalStage(m.stage))||cricket.find(m=>m.starts_at&&istDate(m.starts_at)===GRAND_FINAL.date)||null;
}

// Has scoring actually begun? Marking the fixture Live in the Score desk is not enough:
// the countdown stays until the first ball (or an imported scorecard) is recorded.
export function finalHasStarted(match:Match|null){
 if(!match)return false;
 const parsed=cricketSchema.safeParse(match.cricket_state);
 if(parsed.success&&parsed.data.innings.some(i=>i.balls.length>0||(i.snapshot?.legal??0)>0||(i.snapshot?.total??0)>0))return true;
 const ch=match.cricheroes;
 return !!ch&&ch.status!=='upcoming'&&ch.innings.some(i=>i.started&&(i.runs>0||i.wickets>0||!/^0(\.0)?$/.test(String(i.overs))));
}

export function grandFinalPhase(match:Match|null,now:number,manual=GRAND_FINAL_MANUAL):GrandFinalPhase{
 if(match&&matchResult(match)?.verified)return 'result';
 if(manual==='live'||finalHasStarted(match))return 'live';
 if(manual==='starting')return 'starting';
 return now<GRAND_FINAL.kickoff?'countdown':'starting';
}

// Hours run past 24 (no days column), down to milliseconds.
export function countdownParts(now:number,target=GRAND_FINAL.kickoff){
 const ms=Math.max(0,Math.floor(target-now));const left=Math.floor(ms/1000);
 return {hours:Math.floor(left/3600),minutes:Math.floor(left%3600/60),seconds:left%60,millis:ms%1000,total:ms};
}
