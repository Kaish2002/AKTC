export type Category = 'Boys' | 'Girls';
export type Sport = { slug: string; name: string; headline: string; setting: 'Indoor' | 'Outdoor' | 'Unconfirmed'; format: 'Team' | 'Individual' | 'Mixed' | 'Unconfirmed'; art: string };
export const sports: Sport[] = [
['cricket','Cricket','LET THE BAT DO THE TALKING','Outdoor','Team','cricket'],
['football','Football','OWN THE PITCH','Outdoor','Team','football'],
['volleyball','Volleyball','RISE ABOVE','Outdoor','Team','volleyball'],
['badminton','Badminton','SMASH YOUR LIMITS','Unconfirmed','Mixed','badminton'],
['table-tennis','Table Tennis','EVERY POINT COUNTS','Indoor','Unconfirmed','table-tennis'],
['kabaddi','Kabaddi','POWER. PRECISION. PRIDE.','Outdoor','Team','kabaddi'],
['kho-kho','Kho Kho','SPEED MEETS STRATEGY','Outdoor','Team','kho-kho'],
['tug-of-war','Tug of War','STRONGER TOGETHER','Outdoor','Team','rope'],
['dodgeball','Dodgeball','MAKE YOUR MOVE','Outdoor','Team','dodgeball'],
['chess','Chess','THINK BEYOND THE MOVE','Indoor','Individual','chess'],
['carrom','Carrom','FIND YOUR ANGLE','Indoor','Unconfirmed','carrom'],
['ludo','Ludo','EVERY TURN IS A NEW CHANCE','Indoor','Individual','ludo'],
['relay-race','Relay Race','PASS ON THE SPIRIT','Outdoor','Team','relay'],
['sack-race','Sack Race','GO ALL IN','Outdoor','Individual','sack'],
['lemon-race','Lemon Race','BALANCE MEETS AMBITION','Outdoor','Individual','lemon'],
].map(([slug,name,headline,setting,format,art])=>({slug,name,headline,setting,format,art}) as Sport);
export type Event = { id:string; sport:string; category:Category; start:number; end:number; label?:string; venue?:string; time?:string; status?:'scheduled'|'live'|'completed'|'cancelled' };
export const events:Event[] = [
{id:'b-vol',sport:'volleyball',category:'Boys',start:5,end:5,label:'Inauguration & Volleyball',venue:'College Campus',time:'Inauguration 10:00 AM · Matches 10:30 AM–4:20 PM'},
...['ludo','carrom','chess'].map(sport=>({id:'b-'+sport,sport,category:'Boys' as Category,start:6,end:6,venue:sport==='chess'?'Sir Syed Hall · South Common Room':'S.S. Hall Common Room',...(sport==='chess'||sport==='ludo'?{status:'completed' as const}:{})})),
{id:'b-cri',sport:'cricket',category:'Boys',start:7,end:10,venue:'Willingdon Cricket Ground',time:'9:00 AM'},
{id:'b-tug',sport:'tug-of-war',category:'Boys',start:11,end:11,venue:'College',time:'9:00 AM'},
{id:'b-tt',sport:'table-tennis',category:'Boys',start:6,end:6,venue:'NRSC',status:'completed'},
{id:'b-bad',sport:'badminton',category:'Boys',start:12,end:12,label:'Badminton · Singles & Doubles',venue:'NRSC Badminton Court',time:'9:30 AM'},
{id:'b-foot',sport:'football',category:'Boys',start:13,end:13,venue:'NRSC',time:'Kick-off 9:00 AM'},
...['chess','carrom','ludo'].map(sport=>({id:'g-'+sport,sport,category:'Girls' as Category,start:5,end:5,label:sports.find(s=>s.slug===sport)?.name+' · Indoor Games',venue:'COLLEGE ROOM NO 26',time:'10:30 AM onwards'})),
{id:'g-kho',sport:'kho-kho',category:'Girls',start:6,end:6,venue:'IG Hall Ground',time:'10:00 AM onwards'},
{id:'g-dod',sport:'dodgeball',category:'Girls',start:7,end:7,venue:'IG Hall Ground'},
...['relay-race','sack-race','lemon-race'].map(sport=>({id:'g-'+sport,sport,category:'Girls' as Category,start:7,end:7,venue:'IG Hall Ground'})),
{id:'g-tug',sport:'tug-of-war',category:'Girls',start:9,end:9,venue:'IG Hall Ground'},
{id:'g-bad',sport:'badminton',category:'Girls',start:10,end:11,label:'Badminton · Singles & Doubles',venue:'IG Hall Badminton Court'},
{id:'g-vol',sport:'volleyball',category:'Girls',start:12,end:13,venue:'IG Hall Ground'},
{id:'g-kab',sport:'kabaddi',category:'Girls',start:12,end:13,venue:'IG Hall Ground'},
];
export const dates = Array.from({length:9},(_,i)=>i+5);
export const dateLabel=(e:Event)=>`${e.start}${e.end!==e.start?'–'+e.end:''} Dec`;
export function todayIST(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
export function calendar(eventsToExport:Event[]){const endDate=(n:number)=>`202612${String(n+1).padStart(2,'0')}`;const esc=(s:string)=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//OLYMPIA AKTC//Sports Week 2026//EN','CALSCALE:GREGORIAN',...eventsToExport.flatMap(e=>['BEGIN:VEVENT',`UID:${e.id}@olympia-aktc.local`,`DTSTAMP:20261201T000000Z`,`DTSTART;VALUE=DATE:202612${String(e.start).padStart(2,'0')}`,`DTEND;VALUE=DATE:${endDate(e.end)}`,`SUMMARY:${esc(`${e.label||sports.find(s=>s.slug===e.sport)?.name} — ${e.category}`)}`,`DESCRIPTION:${esc('OLYMPIA 2026 · AKTC. All-day event window. See Match Centre for individual fixtures and confirmed match times.'+(e.time?' '+e.time+'.':''))}`,...(e.venue?[`LOCATION:${esc(e.venue)}`]:[]),'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');}
// Cricket matchday theme: on when a scheduled cricket event covers today's IST date.
export function cricketMatchday(list:Event[],date=todayIST()){
 if(!date.startsWith('2026-12-'))return null;const day=Number(date.slice(8));
 return list.find(e=>e.sport==='cricket'&&e.status!=='cancelled'&&e.start<=day&&e.end>=day)||null;
}
