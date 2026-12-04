import Link from 'next/link';
import {TeamEditor} from '@/components/team-editor';
import {getTeams} from '@/lib/supabase/teams';
import {EditorDesk} from '@/components/editor-desk';
import type {Match} from '@/lib/content-types';
import {indiaDay} from '@/lib/event-days';
import {randomUUID} from 'node:crypto';
import {getPublicContent} from '@/lib/supabase/content';
import {UserButton} from '@clerk/nextjs';
import {getOrganiser} from '@/lib/supabase/admin';
import {AdminEditor,type AdminRecord} from '@/components/admin-editor';
export const metadata={title:'Organiser Dashboard',robots:{index:false,follow:false}};
const modules=[['events','Schedule'],['matches','Fixtures & scores'],['results','Results'],['announcements','Announcements'],['gallery','Gallery'],['teams','Team Members']] as const;
export default async function AdminPage({searchParams}:{searchParams:Promise<{section?:string}>}){
 const organiser=await getOrganiser();
 if(organiser.kind==='signed-out')return <div className="container page page-heading"><span className="eyebrow">THE ORGANISERS’ ARENA</span><h1>ORGANISER<br/>ACCESS.</h1><p>Sign in to manage Olympia schedules, coverage and announcements.</p><Link href="/sign-in" className="button">Sign in</Link></div>;
 if(organiser.kind==='unconfigured')return <div className="container page"><div className="page-heading"><h1>ORGANISER<br/>ACCESS.</h1></div><section className="notice"><h2>Connection setup pending</h2><p>The public site is available. Organiser access needs the Clerk and Supabase connections to be configured.</p></section></div>;
 if(organiser.kind==='forbidden'||organiser.kind==='connection-error')return <div className="container page"><UserButton/><div className="page-heading"><h1>{organiser.kind==='forbidden'?'APPROVAL NEEDED.':'CONNECTION PENDING.'}</h1><p>{organiser.kind==='forbidden'?'You are signed in, but this account has not been approved as an Olympia organiser.':'Your account is signed in. The organiser database connection is not ready yet.'}</p><p className="muted">Your Clerk user ID: <code>{organiser.userId}</code></p></div><Link href="/" className="button">Back to Olympia</Link></div>;
 if(organiser.kind==='editor'){
  const {events}=await getPublicContent();const rosters=await getTeams();
  const {data,error}=await organiser.db.from('olympia_matches').select('*').eq('published',true).order('starts_at',{ascending:true});
  const todayISO=new Date(indiaDay(new Date())*86400000).toISOString().slice(0,10);
  return <div className="container page admin-page"><div className="admin-title desk-title"><div><span className="eyebrow">OLYMPIA 2026 · {organiser.displayName}</span><h1>EDITOR DESK</h1><p>Choose a section to manage fixtures, live coverage or results.</p></div><UserButton/></div>{error?<p role="alert">Fixtures could not load. Reload to try again.</p>:<EditorDesk events={events} matches={(data||[]) as Match[]} todayISO={todayISO} requestId={randomUUID()} teams={rosters.teams} teamsError={rosters.error}/>}</div>;
 }

 const params=await searchParams;const selected=modules.find(([key])=>key===params.section)?.[0]||'events';
 if(selected==='teams'){const rosters=await getTeams();return <div className="container page admin-page"><div className="admin-title"><h1>TEAM MEMBERS</h1><UserButton/></div><Link href="/admin" className="button outline">Back to control room</Link><TeamEditor teams={rosters.teams} error={rosters.error}/></div>;}
 const {data,error}=await organiser.db.from('olympia_'+selected).select('*').order(selected==='events'?'start_day':'updated_at',{ascending:selected==='events'});
 return <div className="container page admin-page"><div className="admin-title"><div><span className="eyebrow">OLYMPIA 2026 · ORGANISERS ONLY</span><h1>THE CONTROL<br/>ROOM.</h1></div><UserButton/></div><nav className="chips admin-tabs" aria-label="Admin modules">{modules.map(([key,label])=><Link className={'button '+(key===selected?'':'outline')} href={'/admin?section='+key} key={key}>{label}</Link>)}</nav><section className="admin-panel"><h2>Add {modules.find(([key])=>key===selected)?.[1].toLowerCase()}</h2><p className="muted">Save as a draft first, or select “Publish” to make confirmed information visible. Leave unconfirmed fields blank.</p><AdminEditor key={selected+'-new'} module={selected}/></section><h2 className="section-title">EXISTING CONTENT</h2>{error?<p role="alert">Records could not load. Check the database setup.</p>:!data?.length?<p>No records yet. Create the first entry above.</p>:data.map(row=><details className="admin-record" key={row.id}><summary>{row.label||row.title||row.caption||(row.team_a?row.team_a+' vs '+row.team_b:row.sport)} <span>{row.published?'Published':'Draft'}</span></summary><AdminEditor module={selected} record={row as AdminRecord}/></details>)}</div>;
}
