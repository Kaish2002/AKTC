import 'server-only';
import type {Match} from './content-types';
import type {CricHeroesBall,CricHeroesInnings,CricHeroesLive} from './cricheroes-types';

// Olympia fixtures that are scored on CricHeroes. Matched by the two team names
// (in any order), so the link survives fixtures being re-created in the database.
export const cricHeroesLinks:{teams:[string,string];id:string}[]=[
 {teams:['2024','2026'],id:'28778000'},
];

const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
export function cricHeroesIdFor(match:Pick<Match,'sport'|'team_a'|'team_b'>){
 if(match.sport!=='cricket')return null;const pair=[norm(match.team_a),norm(match.team_b)].sort().join('|');
 return cricHeroesLinks.find(l=>l.teams.map(norm).sort().join('|')===pair)?.id||null;
}
export const cricHeroesUrl=(id:string)=>`https://cricheroes.com/scorecard/${id}/olympia-aktc-cricket-tournament/match/live`;

// Pull the JSON object that follows `"key":` out of the page's embedded React payload.
function objectAfter(text:string,key:string){
 const at=text.indexOf(`"${key}":{`);if(at<0)return null;const start=text.indexOf('{',at);let depth=0,inString=false,escaped=false;
 for(let i=start;i<text.length;i++){const c=text[i];
  if(inString){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')inString=false;}
  else if(c==='"')inString=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0){try{return JSON.parse(text.slice(start,i+1));}catch{return null;}}
 }
 return null;
}
function embeddedPayload(html:string){
 let out='';for(const m of html.matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)){try{out+=JSON.parse(`"${m[1]}"`);}catch{}}
 return out;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type Raw=Record<string,any>;
const num=(v:unknown)=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const str=(v:unknown)=>typeof v==='string'?v.trim():'';

export function parseCricHeroes(html:string,match:Pick<Match,'team_a'|'team_b'>,id:string):CricHeroesLive|null{
 const data=objectAfter(embeddedPayload(html),'miniScorecard')?.data as Raw|undefined;if(!data?.team_a||!data?.team_b)return null;
 const sideOf=(name:string):'a'|'b'=>norm(name)===norm(match.team_a)?'a':norm(name)===norm(match.team_b)?'b':(norm(data.team_a.name)===norm(name)?'a':'b');
 const teams=[data.team_a,data.team_b] as Raw[];
 const innings:CricHeroesInnings[]=teams.flatMap(t=>(Array.isArray(t.innings)?t.innings:[]).map((i:Raw)=>({side:sideOf(str(t.name)),team:sideOf(str(t.name))==='a'?match.team_a:match.team_b,inning:num(i.inning),runs:num(i.total_run),wickets:num(i.total_wicket),overs:str(i.overs_played)||'0',started:!!str(i.inning_start_time)||num(i.total_run)>0||str(i.overs_played)!=='0',ended:!!str(i.inning_end_time)}))).sort((a,b)=>a.inning-b.inning);
 const rawStatus=str(data.status).toLowerCase();
 const status:CricHeroesLive['status']=rawStatus==='live'?'live':['past','completed','finished','result'].includes(rawStatus)||!!str(data.match_result)?'completed':'upcoming';
 const current=innings.filter(i=>i.started&&!i.ended).at(-1)||null;
 const summary=data.match_summary as Raw|undefined;const target=Number(summary?.target);
 const batters=(['sb','nsb'] as const).map(k=>data.batsmen?.[k] as Raw|undefined).filter((b):b is Raw=>!!b?.name).map((b,i)=>({name:str(b.name),runs:num(b.runs),balls:num(b.balls),fours:num(b['4s']),sixes:num(b['6s']),sr:str(b.strike_rate)||'0.00',striker:i===0}));
 const bw=data.bowlers?.sb as Raw|undefined;
 const balls:CricHeroesBall[]=(Array.isArray(data.commentary)?data.commentary:[]).filter((c:Raw)=>c&&c.ball_id).slice(0,8).map((c:Raw)=>({id:num(c.ball_id),ball:str(c.ball),text:str(c.commentary).split('\n')[0],
  kind:num(c.is_out)?'wicket':!str(c.extra_type_code)||str(c.extra_type_code).toUpperCase()==='NB'?(num(c.run)===6?'six':num(c.run)===4&&num(c.is_boundry)?'four':null):null}));
 let result:CricHeroesLive['result']=null;
 const resultText=str(data.match_result)||str(summary?.summary);
 if(status==='completed'){
  const winnerName=str(data.winning_team);const draw=/\btie|tied|no result|abandon|draw/i.test(resultText)&&!winnerName;
  const winner=winnerName?sideOf(winnerName):null;
  const endedAt=innings.map(i=>teams.flatMap(t=>t.innings||[]).find((r:Raw)=>num(r.inning)===i.inning)?.inning_end_time).filter(Boolean).at(-1)||null;
  result={winner,draw,text:resultText||(winner?`${winner==='a'?match.team_a:match.team_b} won`:'Match finished'),endedAt:endedAt?new Date(endedAt).toISOString():null};
 }
 return {id,url:cricHeroesUrl(id),status,overs:num(data.overs),innings,battingSide:current?.side||null,target:Number.isFinite(target)&&target>0?target:null,
  rrr:str(summary?.rrr)&&str(summary?.rrr)!=='0.00'?str(summary?.rrr):null,crr:current?(()=>{const [o,b]=current.overs.split('.').map(Number);const legal=(o||0)*6+(b||0);return legal?(current.runs*6/legal).toFixed(2):null;})():null,
  summary:str(summary?.summary),toss:str(data.toss_details),batters,bowler:bw?.name?{name:str(bw.name),overs:String(bw.overs??'0'),maidens:num(bw.maidens),runs:num(bw.runs),wickets:num(bw.wickets),econ:str(bw.economy_rate)}:null,
  recent:str(data.recent_over),partnership:str(data.current_partnership),lastWicket:(str(data.last_wicket)&&str(data.last_wicket)!=='-'?str(data.last_wicket):str(data.fall_of_wicket)).split(';')[0].trim(),balls,result,fetchedAt:new Date().toISOString()};
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// Small per-instance cache so many visitors cause at most one CricHeroes request every 15 seconds.
const cache=new Map<string,{at:number;html:string|null}>();
async function scorecardHtml(id:string){
 const hit=cache.get(id);if(hit&&Date.now()-hit.at<15000)return hit.html;
 let html:string|null=hit?.html??null;
 try{const res=await fetch(`https://cricheroes.com/scorecard/${id}/olympia/live/live`,{cache:'no-store',signal:AbortSignal.timeout(6000),headers:{'user-agent':'Mozilla/5.0 (compatible; OlympiaScores/1.0)','accept':'text/html'}});if(res.ok)html=await res.text();}catch{}
 cache.set(id,{at:Date.now(),html});return html;
}

export async function withCricHeroes<T extends Match>(matches:T[]):Promise<T[]>{
 return Promise.all(matches.map(async m=>{
  const id=cricHeroesIdFor(m);if(!id||m.match_status==='completed')return m;
  const html=await scorecardHtml(id);const live=html?parseCricHeroes(html,m,id):null;
  return live?{...m,cricheroes:live}:m;
 }));
}
