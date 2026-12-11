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
 fees:[
  {label:'Singles',fee:'₹50'},
  {label:'Doubles',fee:'₹100'},
  {label:'Re-entry · R1 only',fee:'₹25 / ₹50'},
 ],
 format:[
  {label:'All rounds',value:'3 sets × 11 points'},
  {label:'Finals',value:'3 sets × 21 points'},
 ],
 guidelines:[
  ['Register on arrival','Singles and doubles players register at the venue as soon as they arrive.'],
  ['Avoid the rush','Register early so matches can be scheduled smoothly.'],
  ['Kit','Bring your own racket if you want. Proper indoor sports attire only.'],
  ['Re-entry','First round only · Singles ₹25, Doubles ₹50. No re-entry in later rounds.'],
 ] as const,
 inCharge:['MD Arif','Gauhar Jamal','Hassan'],
 sponsors:['PYQ Adda','TaiyariBook','AMUGPT'],
};

export const badmintonWindow=(now:number)=>now>=BADMINTON_DAY.showFrom&&now<BADMINTON_DAY.showUntil;

export type BadmintonPhase='countdown'|'live';
export const badmintonPhase=(now:number):BadmintonPhase=>now<BADMINTON_DAY.firstServe?'countdown':'live';

export function badmintonCountdown(now:number,target=BADMINTON_DAY.firstServe){
 const ms=Math.max(0,Math.floor(target-now));const left=Math.floor(ms/1000);
 return {hours:Math.floor(left/3600),minutes:Math.floor(left%3600/60),seconds:left%60,millis:ms%1000,total:ms};
}
