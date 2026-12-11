// Boys' badminton day, Saturday 12 Dec 2026 at the NRSC Badminton Court. Matches start at
// 9:30 AM IST, the same instant for every visitor whatever their own time zone is.
// Every detail below comes from the official tournament poster.
export const BADMINTON_DAY={
 firstServe:Date.parse('2026-12-12T09:30:00+05:30'),
 // The homepage wears the badminton theme for the whole of match day…
 showFrom:Date.parse('2026-12-12T00:00:00+05:30'),
 // …and returns to normal at midnight after it.
 showUntil:Date.parse('2026-12-13T00:00:00+05:30'),
 venue:'NRSC Badminton Court',
 format:[
  {label:'All rounds',value:'3 sets × 11 points'},
  {label:'Finals',value:'3 sets × 21 points'},
 ],
 inCharge:['MD Arif','Gauhar Jamal','Hassan'],
};

export const badmintonWindow=(now:number)=>now>=BADMINTON_DAY.showFrom&&now<BADMINTON_DAY.showUntil;

export type BadmintonPhase='countdown'|'live';
export const badmintonPhase=(now:number):BadmintonPhase=>now<BADMINTON_DAY.firstServe?'countdown':'live';

export function badmintonCountdown(now:number,target=BADMINTON_DAY.firstServe){
 const ms=Math.max(0,Math.floor(target-now));const left=Math.floor(ms/1000);
 return {hours:Math.floor(left/3600),minutes:Math.floor(left%3600/60),seconds:left%60,millis:ms%1000,total:ms};
}
