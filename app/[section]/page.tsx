import {indiaDay} from '@/lib/event-days';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {FeeUpdateNotice} from '@/components/fee-update-notice';
import {MatchCentre} from '@/components/ui';
import {PublishedNotices,PublishedResults,PublishedGallery} from '@/components/published-content';
const content:Record<string,{title:string;kicker:string;description:string}>={
'match-centre':{title:'MATCH CENTRE',kicker:'EVERY GAME. EVERY MOMENT.',description:'Follow official fixtures, scores and results as they are published.'},
results:{title:'THE RESULTS',kicker:'EARNED ON THE FIELD',description:'Official results will appear here once published by the organisers.'},
champions:{title:'ROAD TO GLORY',kicker:'THE PODIUM AWAITS',description:'Meet the winners and runners-up once official results are announced.'},
gallery:{title:'THE MOMENTS',kicker:'THE SPIRIT, IN EVERY FRAME',description:'Official Olympia photographs and highlights will appear here after publication.'},
team:{title:'THE PEOPLE BEHIND THE ARENA',kicker:'BATCH OF 2022 · AKTC',description:'A shared vision. A collective effort. A sporting week brought to life by Batch of 2022.'},
about:{title:'ONE CAMPUS. ONE SPIRIT.',kicker:'THIS IS OLYMPIA',description:'Olympia 2026 is the sports week of Ajmal Khan Tibbiya College, Aligarh Muslim University. Organised by Batch of 2022, AKTC, the event takes place from 5–13 December 2026 in Aligarh, India.'},
announcements:{title:'THE NOTICEBOARD',kicker:'NOTIFICATIONS & ANNOUNCEMENTS',description:'Event information and updates for Olympia 2026.'}
};
export function generateStaticParams(){return Object.keys(content).map(section=>({section}));}
export async function generateMetadata({params}:{params:Promise<{section:string}>}){const {section}=await params;return {title:content[section]?.title||'Page'};}
export default async function Page({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<{tab?:string}>}){const {section}=await params;const query=await searchParams;const initialTab=query.tab==='live'?'Live':query.tab==='completed'?'Completed':'Upcoming';const c=content[section];if(!c)notFound();const requestTime=new Date();return <div className={"container page"+(section==='announcements'?' noticeboard-page':'')}><div className="page-heading"><span className="eyebrow">{c.kicker}</span><h1>{c.title}</h1><p>{c.description}</p></div>{section==='match-centre'?<MatchCentre initialDay={indiaDay(requestTime)} initialTab={initialTab} initialNow={requestTime.getTime()}/>:section==='team'?<section className="team-panel"><span className="eyebrow">THE ORGANISING BATCH</span><h2>BATCH OF <em>2022.</em></h2><p>For the love of the game. For the pride of our college.</p><p>Committee members, photographs and roles will be added when confirmed.</p><Link href="/about" className="button gold">About Olympia</Link></section>:section==='about'?<div className="info-grid"><section><h2>Beyond the classroom</h2><p>Nine days of sport, participation and campus pride. Olympia brings the AKTC community together through competition and sportsmanship.</p></section><section><h2>A game for every spirit</h2><p>Explore the boys’ and girls’ events, from cricket and football to indoor games and races. Girls’ games are open to Teachers, UGs, PGs and Interns of AKTC.</p><Link className="button" href="/sports">Find your sport</Link></section></div>:section==='announcements'?<><PublishedNotices/><FeeUpdateNotice/></>:section==='gallery'?<PublishedGallery/>:<PublishedResults champions={section==='champions'}/>}</div>;}
