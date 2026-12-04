'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {Radio,Trophy} from 'lucide-react';
import {usePublicContent} from './event-provider';
import {datedMatchBucket,indiaDay,latestWinner} from '@/lib/event-days';
import {sports} from '@/lib/data';
export function LiveSignal(){return <span className="live-signal"><i aria-hidden="true"/>LIVE</span>;}
export function LiveCoverage({initialNow,basePath='/match-centre'}:{initialNow:number;basePath?:string}){
 const {matches,events}=usePublicContent();const [now,setNow]=useState(initialNow);const router=useRouter();
 useEffect(()=>{const clock=setInterval(()=>setNow(Date.now()),1000);const tick=()=>{if(document.visibilityState==='visible')router.refresh();};const refresh=setInterval(tick,10000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(clock);clearInterval(refresh);document.removeEventListener('visibilitychange',tick);};},[router]);
 const live=matches.filter(m=>datedMatchBucket(m,events,indiaDay(new Date(now)),now)==='live');const winner=latestWinner(matches,events,now);
 return <section className="live-coverage" aria-label="Live matches and latest winner">
 {winner&&<aside className={'winner-news'+(winner.trial?' trial-news':'')} aria-live="polite"><div className="winner-news-label"><Trophy size={23}/><span>{winner.trial?'TEST ONLY · DEMO WINNER':'WINNER JUST IN'}</span></div><div><strong>{winner.result.winner}</strong><p>{sports.find(s=>s.slug===winner.match.sport)?.name} · {winner.match.team_a} vs {winner.match.team_b}</p><span>{winner.lastOfDay?'Last recorded result today · stays until midnight IST':'Verified result · five-minute announcement'}</span></div><Link href={basePath+'?tab='+(datedMatchBucket(winner.match,events,indiaDay(new Date(now)),now)==='completed'?'completed':'live')}>View result</Link></aside>}
 <div className="home-live-panel"><div><LiveSignal/><h2>AT THE ARENA</h2><p>{live.length?`${live.length} ${live.length===1?'match':'matches'} live or showing a just-declared result.`:'No matches live right now. See the next events in Upcoming.'}</p></div><div className="live-panel-links"><Link className="button" href={basePath+'?tab=live'}><Radio size={18}/> Watch live scores</Link><Link className="button outline" href={basePath+'?tab=upcoming'}>Upcoming events</Link></div></div>
 </section>;
}
