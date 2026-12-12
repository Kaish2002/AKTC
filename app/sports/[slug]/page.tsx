import {FootballMatchdayBanner} from '@/components/football-matchday-banner';
import '@/app/football-strip.css';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {TeamRosters} from '@/components/team-rosters';
import {getTeams} from '@/lib/supabase/teams';
import {EntryFees} from '@/components/entry-fees';
import {sports} from '@/lib/data';
import {getPublicContent} from '@/lib/supabase/content';
import {EventRow,SportArt} from '@/components/ui';
export function generateStaticParams(){return sports.map(s=>({slug:s.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const s=sports.find(s=>s.slug===slug);return {title:s?.name||'Sport',description:`${s?.name} at Olympia 2026. Official AKTC Sports Week dates and event information.`};}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const s=sports.find(s=>s.slug===slug);if(!s)notFound();const {events}=await getPublicContent();const rosters=slug==='volleyball'?await getTeams():null;const se=events.filter(e=>e.sport===slug);return <><section className={"sport-hero container sport-theme-"+slug}><Link className="eyebrow" href="/sports">ALL SPORTS / {s.name.toUpperCase()}</Link><div><div><span className="eyebrow">OLYMPIA 2026 · {s.name.toUpperCase()}</span><h1>{s.headline}</h1><p>A place to compete. A reason to come together.<br/>{s.name} at AKTC Sports Week.</p><Link className="button gold" href="#event-info">View event details</Link></div><SportArt kind={s.art}/></div></section><div className="container">{slug==='football'&&<FootballMatchdayBanner/>}<section className="section" id="event-info"><div className="section-heading"><h2>ON THE CALENDAR</h2><span className="eyebrow">DECEMBER 2026 · IST</span></div>{se.map(e=><EventRow key={e.id} event={e}/>)}{se.some(e=>e.category==='Girls')&&<p className="muted">Girls’ games are open to Teachers, UGs, PGs and Interns of AKTC.</p>}</section>{rosters&&rosters.teams.length>0&&<TeamRosters teams={rosters.teams}/>}<EntryFees slug={slug}/><Link className="button outline sport-match-link" href="/match-centre">Fixtures, scores & tournament tracker →</Link></div></>;}
