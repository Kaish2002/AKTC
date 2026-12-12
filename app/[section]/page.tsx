import {FootballMatchdayBanner} from '@/components/football-matchday-banner';
import '@/app/football-strip.css';
import Link from 'next/link';
import {BatchPointsTable} from '@/components/batch-points-table';
import {AboutUs} from '@/components/about-us';
import {getTeams} from '@/lib/supabase/teams';
import {indiaDay} from '@/lib/event-days';
import {notFound,redirect} from 'next/navigation';
import {MatchCentre} from '@/components/ui';
import {PublishedResults,PublishedGallery} from '@/components/published-content';
const content:Record<string,{title:string;kicker:string;description:string}>={
'match-centre':{title:'MATCH CENTRE',kicker:'EVERY GAME. EVERY MOMENT.',description:'Follow official fixtures, scores and results as they are published.'},
points:{title:'BATCH STANDINGS',kicker:'EVERY FINISH COUNTS',description:'Game-wise contributions and overall batch rankings. First: 3 points. Second: 2 points. Every other participant: 1 point.'},
results:{title:'THE RESULTS',kicker:'EARNED ON THE FIELD',description:'Verified results from completed fixtures, plus published awards and placings.'},
champions:{title:'ROAD TO GLORY',kicker:'THE PODIUM AWAITS',description:'Meet the winners and runners-up once official results are announced.'},
gallery:{title:'THE MOMENTS',kicker:'THE SPIRIT, IN EVERY FRAME',description:'Official Olympia photographs and highlights will appear here after publication.'},
team:{title:'ABOUT US · OUR CORE TEAM',kicker:'BATCH OF 2022 · AKTC',description:'A shared vision. A collective effort. A sporting week brought to life by Batch of 2022.'},
about:{title:'ABOUT US',kicker:'THIS IS OLYMPIA',description:'Olympia 2026 is the sports week of Ajmal Khan Tibbiya College, Aligarh Muslim University. Organised by Batch of 2022, AKTC, the event takes place from 5–13 December 2026 in Aligarh, India.'},

};
export function generateStaticParams(){return Object.keys(content).map(section=>({section}));}
export async function generateMetadata({params}:{params:Promise<{section:string}>}){const {section}=await params;return {title:content[section]?.title||'Page'};}
export default async function Page({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<{tab?:string}>}){const {section}=await params;if(section==='announcements')redirect('/points');const query=await searchParams;const initialTab=query.tab==='live'?'Live':query.tab==='completed'?'Completed':'Upcoming';const c=content[section];if(!c)notFound();if(section==='about'||section==='team')return <AboutUs/>;const requestTime=new Date();const rosters=section==='match-centre'?await getTeams():null;return <div className={"container page"+(section==='match-centre'?' match-centre-page':'')}>{section!=='match-centre'&&<div className="page-heading"><span className="eyebrow">{c.kicker}</span><h1>{c.title}</h1><p>{c.description}</p></div>}{(section==='match-centre'||section==='results'||section==='points')&&<FootballMatchdayBanner/>}{section==='points'?<BatchPointsTable/>:section==='match-centre'?<MatchCentre initialDay={indiaDay(requestTime)} initialTab={initialTab} initialNow={requestTime.getTime()} teams={rosters?.teams||[]}/>:section==='gallery'?<PublishedGallery/>:<><p><Link className="button" href="/points">View batch points table →</Link></p><PublishedResults champions={section==='champions'} initialNow={requestTime.getTime()}/></>}</div>;}
