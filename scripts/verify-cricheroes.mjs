import assert from 'node:assert/strict';import fs from 'node:fs';import ts from 'typescript';import {createRequire} from 'node:module';const require=createRequire(import.meta.url);
function compile(path,imports={}){const out={};new Function('require','exports',ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText)(name=>imports[name]??require(name),out);return out;}
const source=compile('lib/cricheroes.ts',{'server-only':{}});
const fixture={sport:'cricket',team_a:'2024',team_b:'2026'};
const data={match_id:28778000,overs:16,status:'live',team_a:{id:1,name:'2026',innings:[{inning:1,total_run:94,total_wicket:7,overs_played:'16.0',inning_start_time:'2026-12-07T03:44:00Z',inning_end_time:'2026-12-07T05:23:00Z'}]},team_b:{id:2,name:'2024',innings:[{inning:2,total_run:0,total_wicket:0,overs_played:'0',inning_start_time:'',inning_end_time:''}]},commentary:[{ball_id:519,ball:'16.0',commentary:'Zeeshan to Mohd Sajid, 2 runs',run:2}],batsmen:{sb:{name:'Mohd Sajid',runs:32,balls:34,'4s':2,'6s':0}},bowlers:{sb:{name:'Zeeshan',overs:4,runs:19,wickets:0,maidens:0}},recent_over:'1 1 1 0 1 2'};
function html(d){return `<script>self.__next_f.push([1,${JSON.stringify('payload:'+JSON.stringify({miniScorecard:{data:d}}))}])</script>`;}
let parsed=source.parseCricHeroes(html(data),fixture,'28778000');assert.equal(parsed.overs,16);assert.equal(parsed.target,95);assert.equal(parsed.battingSide,null);assert.equal(parsed.innings[1].started,false);assert.equal(parsed.balls[0].id,519);assert.equal(parsed.batters[0].runs,32);
const reversed=source.parseCricHeroes(html(data),{...fixture,team_a:'2026',team_b:'2024'},'28778000');assert.equal(reversed.innings[0].side,'a');
assert.equal(source.parseCricHeroes(html({...data,match_id:99}),fixture,'28778000'),null);assert.equal(source.parseCricHeroes(html(data),{team_a:'PG',team_b:'2026'},'28778000'),null);
const chase=structuredClone(data);chase.team_b.innings[0]={inning:2,total_run:5,total_wicket:0,overs_played:'0.3',inning_start_time:'2026-12-07T05:30:00Z'};parsed=source.parseCricHeroes(html(chase),fixture,'28778000');assert.equal(parsed.battingSide,'a');assert.equal(parsed.target,95);
chase.status='completed';chase.winning_team='2';chase.match_result='2024 won';chase.team_b.innings[0].inning_end_time='2026-12-07T06:30:00Z';parsed=source.parseCricHeroes(html(chase),fixture,'28778000');assert.equal(parsed.result.winner,'a');
const originalFetch=globalThis.fetch,originalNow=Date.now;let reads=0,fail=false;
try{
 globalThis.fetch=async()=>{reads++;if(fail)throw Error('offline');return {ok:true,text:async()=>html(data)};};
 const [one,two]=await Promise.all([source.getCricHeroesLive(fixture),source.getCricHeroesLive(fixture)]);assert.equal(reads,1);assert.deepEqual(one,two);await source.getCricHeroesLive(fixture);assert.equal(reads,1);
 Date.now=()=>originalNow()+20000;fail=true;const stale=await source.getCricHeroesLive(fixture);assert.equal(stale.fetchedAt,one.fetchedAt);assert.equal(reads,2);await source.getCricHeroesLive(fixture);assert.equal(reads,2,'Back off after an unavailable source');
}finally{globalThis.fetch=originalFetch;Date.now=originalNow;}
const actual=process.argv[2];if(actual){const live=source.parseCricHeroes(fs.readFileSync(actual,'utf8'),fixture,'28778000');assert.ok(live);assert.ok(live.balls.length);console.log(`Verified real CricHeroes payload: ${live.innings.map(i=>i.team+' '+i.runs+'/'+i.wickets+' ('+i.overs+')').join(' · ')}; ${live.balls.length} recent deliveries.`);}
console.log('Passed CricHeroes: current payload format, exact match/team validation, batting order, innings break target, chase, final winner, concurrent fetch deduplication, cache expiry and honest stale timestamps.');

// Exercise the browser polling lifecycle without writing any real match scores.
let hooks=[],cursor=0,effect,cleanup,tick,requests=0,broken=false;const saved={fetch:globalThis.fetch,document:globalThis.document,setInterval:globalThis.setInterval,clearInterval:globalThis.clearInterval};
try{
 const initial=source.parseCricHeroes(html(data),fixture,'28778000');let response=initial;
 globalThis.document={visibilityState:'visible',addEventListener(){},removeEventListener(){}};globalThis.setInterval=fn=>{tick=fn;return 1;};globalThis.clearInterval=()=>{};
 globalThis.fetch=async()=>{requests++;if(broken)throw Error('offline');return {ok:true,json:async()=>response};};
 const react={useState(value){const i=cursor++;if(!(i in hooks))hooks[i]=value;return [hooks[i],v=>{hooks[i]=v;}];},useEffect(fn){effect??=fn;}};
 const view=compile('components/live-cricheroes-scorecard.tsx',{'react':react,'./cricheroes-scorecard':{CricHeroesScorecard:()=>null},'./cricket-scorecard':{CricketScorecard:()=>null},'@/lib/cricheroes-legacy':{cricheroesLink:()=>source.cricHeroesUrl('28778000')}});
 const render=()=>{cursor=0;return view.LiveCricHeroesScorecard({teamA:'2024',teamB:'2026'});};
 render();cleanup=effect();await new Promise(setImmediate);assert.equal(requests,1);assert.equal(hooks[0].balls[0].id,519);
 response={...initial,balls:[{id:520,ball:'0.1',text:'New delivery',kind:null}],fetchedAt:new Date().toISOString()};await tick();assert.equal(hooks[0].balls[0].id,520);
 broken=true;await tick();assert.equal(hooks[1],true);assert.equal(hooks[0].balls[0].id,520);
 const count=requests;document.visibilityState='hidden';await tick();assert.equal(requests,count);
 cleanup();console.log('Passed live card polling: initial load, newer delivery, offline fallback, hidden-tab pause and cleanup.');
}finally{Object.assign(globalThis,saved);}
const endpoint=compile('app/api/cricheroes/route.ts',{'next/server':{NextResponse:{json:(body,options={})=>({body,status:options.status??200,headers:options.headers})}},'@/lib/cricheroes':{cricHeroesIdFor:source.cricHeroesIdFor,getCricHeroesLive:async()=>source.parseCricHeroes(html(data),fixture,'28778000')}});
assert.equal((await endpoint.GET(new Request('https://olympiaaktc.in/api/cricheroes?a=PG&b=2026'))).status,404);
const api=await endpoint.GET(new Request('https://olympiaaktc.in/api/cricheroes?a=2024&b=2026'));assert.equal(api.status,200);assert.equal(api.body.target,95);assert.equal(api.body.balls[0].id,519);assert.equal(api.body.teams.find(t=>t.name==='2026').score,'94/7');assert.equal(api.headers['cache-control'],'no-store');
console.log('Passed live API: fixture allowlist, rich commentary payload, legacy board compatibility and no browser caching.');
