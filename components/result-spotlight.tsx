'use client';
import {useEffect,useRef} from 'react';
import {BadgeCheck,Trophy} from 'lucide-react';
import type {Match} from '@/lib/content-types';
import {matchResult,completionDelay} from '@/lib/match-result';
import {cricketSchema,inningsScore,oversLabel} from '@/lib/cricket';
import {readSportScore,scoreMode} from '@/lib/sport-score';

type Line={team:string;score:string;winner:boolean};

function details(match:Match,winner:string|null):{margin:string|null;lines:Line[]}{
 if(match.sport==='cricket'){
  const parsed=cricketSchema.safeParse(match.cricket_state);if(!parsed.success)return {margin:null,lines:[]};const state=parsed.data;
  try{
   const lines=state.innings.map((_,i)=>{const s=inningsScore(state,i);const side=(i===0)===(state.firstBat==='a')?'a':'b';const team=side==='a'?match.team_a:match.team_b;return {team,score:`${s.total}/${s.wickets} (${oversLabel(s.legal)} ov)`,winner:team===winner};});
   const chase=inningsScore(state,1);
   const margin=chase.total===chase.target!-1?'Match tied':chase.total>=chase.target!?`won by ${state.players-1-chase.wickets} wickets`:`won by ${chase.target!-1-chase.total} runs`;
   return {margin,lines};
  }catch{return {margin:null,lines:[]};}
 }
 const score=readSportScore(match.score_summary);if(!score)return {margin:null,lines:[]};const mode=scoreMode(match.sport);
 const sets=mode==='sets'?[score.sets.filter(([a,b])=>a>b).length,score.sets.filter(([a,b])=>b>a).length]:null;
 const value=(i:0|1)=>sets?`${sets[i]} set${sets[i]===1?'':'s'}`:mode==='points'?String((i===0?score.a:score.b)??'—'):'';
 const lines=[match.team_a,match.team_b].map((team,i)=>({team,score:value(i as 0|1),winner:team===winner}));
 return {margin:sets?`won ${Math.max(...sets)}–${Math.min(...sets)}`:mode==='points'&&score.a!==null&&score.b!==null?`won ${Math.max(score.a,score.b)}–${Math.min(score.a,score.b)}`:null,lines};
}

// Canvas fireworks that keep going until `until` (the end of the five-minute result window).
function Fireworks({until}:{until:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const colours=['#ffcf3f','#ff4d6a','#fff6d8','#6fe3a1','#ffa53f','#ffffff'];
  type P={x:number;y:number;vx:number;vy:number;life:number;max:number;c:string;size:number;rocket?:boolean;burst?:string};
  let parts:P[]=[];let w=0,h=0,frame=0,last=0,next=0;
  const resize=()=>{const dpr=Math.min(2,window.devicePixelRatio||1);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);};
  resize();const ro=new ResizeObserver(resize);ro.observe(canvas);
  const launch=()=>{const x=w*(.12+Math.random()*.76);const peak=h*(.12+Math.random()*.33);const vy=-Math.sqrt(2*.12*(h-peak));parts.push({x,y:h,vx:(Math.random()-.5)*1.2,vy,life:0,max:999,c:'#fff3c4',size:2.2,rocket:true,burst:colours[Math.floor(Math.random()*colours.length)]});};
  const explode=(p:P)=>{const c=p.burst||'#ffcf3f';const n=46+Math.floor(Math.random()*24);const ring=Math.random()<.35;for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+Math.random()*.2;const sp=ring?3.4:1+Math.random()*3.4;parts.push({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:0,max:55+Math.random()*35,c:Math.random()<.2?'#ffffff':c,size:1.6+Math.random()*1.4});}};
  const tick=(t:number)=>{
   frame=requestAnimationFrame(tick);if(t-last<15)return;last=t;
   ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
   if(Date.now()<until&&t>next){launch();if(Math.random()<.35)launch();next=t+650+Math.random()*900;}
   const keep:P[]=[];
   for(const p of parts){
    if(p.rocket){p.x+=p.vx;p.y+=p.vy;p.vy+=.12;if(p.vy>=-.4){explode(p);continue;}ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,7);ctx.fill();keep.push(p);continue;}
    p.life++;p.vx*=.975;p.vy=p.vy*.975+.045;p.x+=p.vx;p.y+=p.vy;const alpha=Math.max(0,1-p.life/p.max);if(alpha<=0)continue;
    ctx.globalAlpha=alpha*(p.life%7<5?1:.45);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.size*alpha+.4,0,7);ctx.fill();ctx.globalAlpha=1;keep.push(p);
   }
   parts=keep;
   if(Date.now()>=until&&!parts.length)cancelAnimationFrame(frame);
  };
  frame=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(frame);ro.disconnect();};
 },[until]);
 return <canvas ref={ref} className="rs-fx" aria-hidden="true"/>;
}

export function resultSpotlightActive(match:Match,now:number){
 const result=matchResult(match);if(!result?.verified||!result.declaredAt)return false;const declared=Date.parse(result.declaredAt);
 return Number.isFinite(declared)&&now>=declared&&now<declared+completionDelay;
}

// Big animated winner reveal shown on a Live card during its five-minute result window.
export function ResultSpotlight({match,now}:{match:Match;now:number}){
 const result=matchResult(match);if(!result?.verified||!result.declaredAt)return null;
 const until=Date.parse(result.declaredAt)+completionDelay;const left=Math.max(0,Math.ceil((until-now)/1000));
 const {margin,lines}=details(match,result.winner);const tied=result.draw||!result.winner;
 const name=tied?`${match.team_a} & ${match.team_b}`:result.winner!;
 return <section className={'result-spotlight'+(tied?' is-tied':'')} role="status" aria-live="polite" aria-label={tied?'Match tied':`${name} won`}>
  <div className="rs-rays" aria-hidden="true"/>
  <Fireworks until={until}/>
  <div className="rs-body">
   <span className="rs-kicker"><i aria-hidden="true"/>RESULT DECLARED<i aria-hidden="true"/></span>
   <div className="rs-trophy" aria-hidden="true"><Trophy size={40} strokeWidth={1.7}/></div>
   <span className="rs-label">{tied?'HONOURS SHARED':'WINNER'}</span>
   <strong className="rs-name">{tied?'MATCH TIED':name.split('').map((ch,i)=><span key={i} style={{'--i':i} as React.CSSProperties}>{ch===' '?' ':ch}</span>)}</strong>
   {tied?<p className="rs-margin">{name}</p>:margin&&<p className="rs-margin">{margin}</p>}
   {lines.length>0&&<ul className="rs-lines">{lines.map(l=><li key={l.team} className={l.winner?'is-winner':''}><span>{l.team}</span>{l.score&&<b>{l.score}</b>}{l.winner&&<em>WON</em>}</li>)}</ul>}
   <div className="rs-foot"><span className="rs-verified"><BadgeCheck size={15} aria-hidden="true"/>Verified result</span><span>Moves to Results in {Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</span></div>
   <div className="rs-progress" aria-hidden="true"><i style={{transform:`scaleX(${left/(completionDelay/1000)})`}}/></div>
  </div>
 </section>;
}
