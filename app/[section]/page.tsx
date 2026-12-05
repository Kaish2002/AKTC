import {AboutUs} from '@/components/about-us';
import {getTeams} from '@/lib/supabase/teams';
import {indiaDay} from '@/lib/event-days';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {MatchCentre} from '@/components/ui';
import {PublishedNotices,PublishedResults,PublishedGallery} from '@/components/published-content';
const content:Record<string,{title:string;kicker:string;description:string}>={
'match-centre':{title:'MATCH CENTRE',kicker:'EVERY GAME. EVERY MOMENT.',description:'Follow official fixtures, scores and results as they are published.'},
results:{title:'THE RESULTS',kicker:'EARNED ON THE FIELD',description:'Verified results from completed fixtures, plus published awards and placings.'},
champions:{title:'ROAD TO GLORY',kicker:'THE PODIUM AWAITS',description:'Meet the winners and runners-up once official results are announced.'},
gallery:{title:'THE MOMENTS',kicker:'THE SPIRIT, IN EVERY FRAME',description:'Official Olympia photographs and highlights will appear here after publication.'},
team:{title:'ABOUT US · OUR CORE TEAM',kicker:'BATCH OF 2022 · AKTC',description:'A shared vision. A collective effort. A sporting week brought to life by Batch of 2022.'},
about:{title:'ABOUT US',kicker:'THIS IS OLYMPIA',description:'Olympia 2026 is the sports week of Ajmal Khan Tibbiya College, Aligarh Muslim University. Organised by Batch of 2022, AKTC, the event takes place from 5–13 December 2026 in Aligarh, India.'},
announcements:{title:'THE NOTICEBOARD',kicker:'NOTIFICATIONS & ANNOUNCEMENTS',description:'Event information and updates for Olympia 2026.'}
};
export function generateStaticParams(){return Object.keys(content).map(section=>({section}));}
export async function generateMetadata({params}:{params:Promise<{section:string}>}){const {section}=await params;return {title:content[section]?.title||'Page'};}
export default async function Page({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<{tab?:string}>}){const {section}=await params;const query=await searchParams;const initialTab=query.tab==='live'?'Live':query.tab==='completed'?'Completed':'Upcoming';const c=content[section];if(!c)notFound();if(section==='about'||section==='team')return <AboutUs/>;const requestTime=new Date();const rosters=section==='match-centre'?await getTeams():null;return <div className={"container page"+(section==='announcements'?' noticeboard-page':'')}><div className="page-heading"><span className="eyebrow">{c.kicker}</span><h1>{c.title.split(' ').slice(0,-1).join(' ')} <em>{c.title.split(' ').slice(-1)}</em></h1><p>{c.description}</p></div>{section==='match-centre'?<MatchCentre initialDay={indiaDay(requestTime)} initialTab={initialTab} initialNow={requestTime.getTime()} teams={rosters?.teams||[]}/>:section==='announcements'?<><PublishedNotices/></>:section==='gallery'?<PublishedGallery/>:<PublishedResults champions={section==='champions'} initialNow={requestTime.getTime()}/>}</div>;}
