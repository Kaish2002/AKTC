import {roleLabel,type Team} from '@/lib/team-rosters';
export function ScorecardMembers({teams,category,teamA,teamB}:{teams:Team[];category:string;teamA:string;teamB:string}){
 const squads=[teamA,teamB].map(name=>({name,team:teams.find(t=>t.sport==='volleyball'&&t.category===category&&t.name.trim().toLowerCase()===name.trim().toLowerCase())}));
 if(!squads.some(s=>s.team))return null;
 return <details className="scorecard-members"><summary>Team members</summary><div className="scorecard-member-grid">{squads.map(({name,team})=><section key={name} aria-label={name+' team members'}><h3>{name}</h3>{team?.members.length?<table><thead><tr><th scope="col">Player</th><th scope="col">Role</th></tr></thead><tbody>{team.members.map(member=><tr key={member.name}><th scope="row">{member.name}</th><td>{roleLabel(member.role)||'Player'}</td></tr>)}</tbody></table>:<p className="muted">Team members to be announced.</p>}</section>)}</div></details>;
}
