'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {usePublicContent} from './event-provider';
import {cricketSchema,celebrationKind,type Ball} from '@/lib/cricket';
import {cricketMatchday} from '@/lib/data';
import type {Match} from '@/lib/content-types';

type Kind='four'|'six'|'wicket';
type Moment={id:number;kind:Kind;title:string;detail:string};

const emojis:Record<Kind,string[]>={
 four:['4️⃣','🏏','🔥','👏','💥','⚡'],
 six:['6️⃣','🚀','💥','🏏','🔥','🤩','🎉'],
 wicket:['🎯','☝️','😱','🏏','💥','🔴','🙌'],
};
const titles:Record<Kind,string>={four:'FOUR!',six:'SIX!',wicket:'WICKET!'};
const dismissals:Record<string,string>={bowled:'Bowled','caught':'Caught',lbw:'LBW',stumped:'Stumped','hit-wicket':'Hit wicket','run-out':'Run out'};

function allBalls(match:Match){const parsed=cricketSchema.safeParse(match.cricket_state);return parsed.success?parsed.data.innings.flatMap(i=>i.balls):null;}
function describe(kind:Kind,ball:Ball,match:Match){
 const fixture=`${match.team_a} vs ${match.team_b}`;
 if(kind==='wicket')return `${ball.outBatter||ball.striker} · ${dismissals[ball.dismissal]||'Out'}${ball.dismissal!=='run-out'?' · '+ball.bowler:''} — ${fixture}`;
 return `${ball.striker} · off ${ball.bowler} — ${fixture}`;
}

// Throws emoji bursts on the homepage (cricket days) and in the Match Centre when a
// live cricket match records a new four, six or wicket. Baselines are taken on load,
// so only balls bowled while the page is open are celebrated.
export function CricketCelebrations(){
 const {matches,events}=usePublicContent();const path=usePathname();
 const active=path==='/match-centre'||(path==='/'&&!!cricketMatchday(events));
 const seen=useRef(new Map<string,number>());const counter=useRef(0);
 const [queue,setQueue]=useState<Moment[]>([]);

 useEffect(()=>{
  if(!active)return;
  const found:Moment[]=[];
  for(const match of matches){
   if(match.sport!=='cricket'||!match.published)continue;
   if(match.cricheroes){
    const ch=match.cricheroes;const key='ch:'+match.id;const latest=ch.balls[0]?.id??0;const before=seen.current.get(key);seen.current.set(key,latest);
    if(before===undefined||latest<=before||ch.status!=='live')continue;
    for(const ball of ch.balls.filter(b=>b.id>before).reverse())if(ball.kind)found.push({id:++counter.current,kind:ball.kind,title:titles[ball.kind],detail:`${ball.text} — ${match.team_a} vs ${match.team_b}`});
    continue;
   }
   const balls=allBalls(match);if(!balls)continue;
   const before=seen.current.get(match.id);seen.current.set(match.id,balls.length);
   if(before===undefined||balls.length<=before||match.match_status!=='live')continue;
   for(const ball of balls.slice(before)){const kind=celebrationKind(ball);if(kind)found.push({id:++counter.current,kind,title:titles[kind],detail:describe(kind,ball,match)});}
  }
  if(found.length)queueMicrotask(()=>setQueue(q=>[...q,...found].slice(-4)));
 },[matches,active]);

 // Preview any celebration with ?celebrate=four|six|wicket
 useEffect(()=>{
  if(!active)return;const kind=new URLSearchParams(window.location.search).get('celebrate');
  if(kind==='four'||kind==='six'||kind==='wicket')queueMicrotask(()=>setQueue(q=>[...q,{id:++counter.current,kind,title:titles[kind],detail:'Preview celebration'}]));
 },[active]);

 const current=queue[0];
 useEffect(()=>{if(!current)return;const timer=setTimeout(()=>setQueue(q=>q.slice(1)),3000);return()=>clearTimeout(timer);},[current]);

 if(!active||!current)return null;
 const pieces=Array.from({length:26},(_,i)=>{
  const fromLeft=i%2===0;const spread=(i*37)%100;
  return {emoji:emojis[current.kind][i%emojis[current.kind].length],style:{
   '--sx':fromLeft?'-6vw':'106vw','--x':(fromLeft?1:-1)*(25+spread*0.6)+'vw','--y':-(38+(i*53)%45)+'vh',
   '--r':((i%2?1:-1)*(180+(i*47)%360))+'deg','--d':(i%9)*0.07+'s','--s':(1+((i*29)%10)/10).toFixed(2),
  } as React.CSSProperties};
 });
 return <div className={'cc-overlay cc-'+current.kind} key={current.id}>
  <div className="cc-burst" aria-hidden="true">{pieces.map((p,i)=><span key={i} style={p.style}>{p.emoji}</span>)}</div>
  <div className="cc-banner" role="status" aria-live="polite"><strong>{current.title}</strong><span>{current.detail}</span></div>
 </div>;
}
