// Boys' football day, Sunday 13 Dec 2026. Kick-off is 9:00 AM IST, the same instant for every
// visitor whatever their own time zone is. The venue comes from the sports-week schedule.
export const FOOTBALL_DAY={
 kickoff:Date.parse('2026-12-13T09:00:00+05:30'),
 // The homepage wears the football theme for the whole of match day…
 showFrom:Date.parse('2026-12-13T00:00:00+05:30'),
 // …and returns to normal at midnight after it.
 showUntil:Date.parse('2026-12-14T00:00:00+05:30'),
 venue:'NRSC',
};

export const footballWindow=(now:number)=>now>=FOOTBALL_DAY.showFrom&&now<FOOTBALL_DAY.showUntil;

export type FootballPhase='countdown'|'live';
export const footballPhase=(now:number):FootballPhase=>now<FOOTBALL_DAY.kickoff?'countdown':'live';

export function footballCountdown(now:number,target=FOOTBALL_DAY.kickoff){
 const ms=Math.max(0,Math.floor(target-now));const left=Math.floor(ms/1000);
 return {hours:Math.floor(left/3600),minutes:Math.floor(left%3600/60),seconds:left%60,millis:ms%1000,total:ms};
}
