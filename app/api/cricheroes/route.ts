import {NextResponse} from 'next/server';
import {cricHeroesIdFor,getCricHeroesLive} from '@/lib/cricheroes';
export async function GET(request:Request){
 const params=new URL(request.url).searchParams;
 const match={sport:'cricket',team_a:params.get('a')||'',team_b:params.get('b')||''};
 if(!cricHeroesIdFor(match))return NextResponse.json({error:'No CricHeroes link for this match'},{status:404});
 const live=await getCricHeroesLive(match);
 if(!live)return NextResponse.json({error:'Live source temporarily unavailable. The saved scorecard remains available.'},{status:502,headers:{'cache-control':'no-store'}});
 const teams=([ 'a','b' ] as const).map(side=>{const innings=live.innings.filter(i=>i.side===side&&i.started).at(-1);return {name:side==='a'?match.team_a:match.team_b,score:innings?`${innings.runs}/${innings.wickets}`:null,overs:innings?.overs??null};});
 return NextResponse.json({...live,teams,live:live.status==='live'},{headers:{'cache-control':'no-store'}});
}
