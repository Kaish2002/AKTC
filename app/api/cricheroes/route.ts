import {NextResponse} from 'next/server';
import {cricheroesLink,extractNextData,keyPaths,parseCricheroes} from '@/lib/cricheroes-legacy';

// Reads the public CricHeroes scorecard for a known fixture (whitelisted in lib/cricheroes) and returns the live score.
export async function GET(request:Request){
 const q=new URL(request.url).searchParams;
 const url=cricheroesLink(q.get('a')||'',q.get('b')||'');
 if(!url)return NextResponse.json({error:'No CricHeroes link for this match'},{status:404});
 try{
  const res=await fetch(url,{headers:{'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36','accept':'text/html','accept-language':'en-IN,en;q=0.9'},next:{revalidate:15}});
  if(!res.ok)return NextResponse.json({error:'CricHeroes returned '+res.status},{status:502});
  const data=extractNextData(await res.text());
  if(q.get('debug')==='1')return NextResponse.json({found:!!data,paths:keyPaths(data)},{headers:{'cache-control':'no-store'}});
  const live=parseCricheroes(data,url);
  if(!live)return NextResponse.json({error:'Could not read the CricHeroes scorecard'},{status:502});
  return NextResponse.json(live,{headers:{'cache-control':'public, s-maxage=15, stale-while-revalidate=30'}});
 }catch{return NextResponse.json({error:'CricHeroes unreachable'},{status:502});}
}
