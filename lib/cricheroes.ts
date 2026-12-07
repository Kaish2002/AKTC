// CricHeroes live scorecards for OLYMPIA cricket fixtures, keyed by the two batch names (any order).
const links:Record<string,string>={
 '2024|2026':'https://cricheroes.com/scorecard/28778000/olympia-aktc-cricket-tournament-/2026-vs-2024/live',
};
const key=(a:string,b:string)=>[a.trim(),b.trim()].sort().join('|');
export function cricheroesLink(teamA:string,teamB:string):string|null{return links[key(teamA,teamB)]??null;}

export type CricheroesTeam={name:string;score:string|null;overs:string|null};
export type CricheroesLive={url:string;teams:CricheroesTeam[];status:string|null;live:boolean;fetchedAt:string;totalOvers?:number;lines?:string[];manual?:boolean};

// Manual snapshot, copied from the CricHeroes scorecard, shown while CricHeroes blocks the site's server.
// Update `fetchedAt` (IST) and the scores with each new screenshot.
export const manualScores:Record<string,Omit<CricheroesLive,'url'>>={
 '2024|2026':{
  manual:true,live:true,totalOvers:16,fetchedAt:'2026-12-07T09:59:00+05:30',
  teams:[{name:'2026',score:'43/3',overs:'6.0'},{name:'2024',score:null,overs:null}],
  status:'Quarter Final · Toss: 2024 opted to field · CRR 7.17',
  lines:['Mohd Sajid 8* (9) · Hammadullah 1 (3)','Bowling: Abdul Qadir 2-0-16-1'],
 },
};
export function manualScore(teamA:string,teamB:string):CricheroesLive|null{const url=cricheroesLink(teamA,teamB);const m=manualScores[key(teamA,teamB)];return url&&m?{...m,url}:null;}

type Json=Record<string,unknown>;
const isObj=(v:unknown):v is Json=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown)=>typeof v==='string'&&v.trim()?v.trim():typeof v==='number'?String(v):null;

/** Finds the first object (depth-first) that has both team_a and team_b objects with a name. */
function findMatch(node:unknown,depth=0):Json|null{
 if(depth>12||!node||typeof node!=='object')return null;
 if(isObj(node)&&isObj(node.team_a)&&isObj(node.team_b)&&(str(node.team_a.name)||str(node.team_a.team_name)))return node;
 for(const v of Array.isArray(node)?node:Object.values(node)){const f=findMatch(v,depth+1);if(f)return f;}
 return null;
}
function team(t:Json):CricheroesTeam{
 const name=str(t.name)||str(t.team_name)||'Team';
 const innings=Array.isArray(t.innings)?t.innings.filter(isObj):[];
 const last=innings.at(-1);
 let score:string|null=null,overs:string|null=null;
 if(last){
  const s=isObj(last.summary)?last.summary:null;
  score=str(s?.score)||(last.total_run!==undefined?`${str(last.total_run)??0}/${str(last.total_wicket)??0}`:null);
  overs=str(s?.over)||str(last.overs_played);
 }
 if(!score&&typeof t.summary==='string'){const m=t.summary.match(/(\d+\/\d+)(?:\s*\(([\d.]+)\s*(?:ov|Ov))?/);if(m){score=m[1];overs=overs||m[2]||null;}}
 if(overs)overs=overs.replace(/[()]/g,'').replace(/\s*ov(er)?s?$/i,'').trim();
 return {name,score,overs};
}
function statusText(m:Json):string|null{
 const ms=isObj(m.match_summary)?m.match_summary:null;
 return str(ms?.summary)||str(m.match_result)||str(m.win_by)||str(m.toss_details)||str(m.status)||null;
}
export function extractNextData(html:string):unknown{
 const m=html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);if(!m)return null;
 try{return JSON.parse(m[1]);}catch{return null;}
}
export function parseCricheroes(data:unknown,url:string):CricheroesLive|null{
 const m=findMatch(data);if(!m)return null;
 const status=statusText(m);const st=(str(m.status)||'').toLowerCase();
 return {url,teams:[team(m.team_a as Json),team(m.team_b as Json)],status,live:st?st==='live'||st==='running'||st==='inprogress':!/won|tied|drawn|abandon/i.test(status||''),fetchedAt:new Date().toISOString()};
}
/** Lists key paths (no values) so the parser can be adjusted if CricHeroes changes shape. */
export function keyPaths(node:unknown,prefix='',out:string[]=[],depth=0):string[]{
 if(depth>6||out.length>400||!node||typeof node!=='object')return out;
 for(const [k,v] of Object.entries(node)){const p=prefix?prefix+'.'+k:k;if(Array.isArray(v)){out.push(p+'[]');if(v[0])keyPaths(v[0],p+'[0]',out,depth+1);}else if(isObj(v)){out.push(p);keyPaths(v,p,out,depth+1);}else out.push(p+'='+JSON.stringify(v)?.slice(0,60));}
 return out;
}
