'use client';
import {useEffect,useRef} from 'react';
import {BadgeCheck,Trophy} from 'lucide-react';
import type {Match} from '@/lib/content-types';
import {matchResult,resultLiveUntil} from '@/lib/match-result';
import {cricketSchema,inningsScore,oversLabel,cricketMarginText} from '@/lib/cricket';
import {readSportScore,scoreMode} from '@/lib/sport-score';

type Line={team:string;score:string;winner:boolean};

function details(match:Match,winner:string|null):{margin:string|null;lines:Line[]}{
 if(match.sport==='cricket'){
  const parsed=cricketSchema.safeParse(match.cricket_state);if(!parsed.success)return {margin:null,lines:[]};const state=parsed.data;
  try{
   const lines=state.innings.map((_,i)=>{const s=inningsScore(state,i);const side=(i===0)===(state.firstBat==='a')?'a':'b';const team=side==='a'?match.team_a:match.team_b;return {team,score:`${s.total}/${s.wickets} (${oversLabel(s.legal)} ov)`,winner:team===winner};});
   const margin=cricketMarginText(state);
   return {margin,lines};
  }catch{return {margin:null,lines:[]};}
 }
 const score=readSportScore(match.score_summary);if(!score)return {margin:null,lines:[]};const mode=scoreMode(match.sport);
 const sets=mode==='sets'?[score.sets.filter(([a,b])=>a>b).length,score.sets.filter(([a,b])=>b>a).length]:null;
 const value=(i:0|1)=>sets?`${sets[i]} set${sets[i]===1?'':'s'}`:mode==='points'?String((i===0?score.a:score.b)??'—'):'';
 const lines=[match.team_a,match.team_b].map((team,i)=>({team,score:value(i as 0|1),winner:team===winner}));
 return {margin:sets?`won ${Math.max(...sets)}–${Math.min(...sets)}`:mode==='points'&&score.a!==null&&score.b!==null?`won ${Math.max(score.a,score.b)}–${Math.min(score.a,score.b)}`:null,lines};
}

export type FireworkStyle='sparkle'|'peony'|'willow'|'crackle';

// Canvas fireworks that keep going until `until` (the end of the five-minute result window).
export function Fireworks({until,variant}:{until:number;variant:FireworkStyle}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const palette=variant==='willow'?['#ffcf3f','#ffb43f','#fff1c2']:['#ffcf3f','#ff4d6a','#fff6d8','#6fe3a1','#ffa53f','#7fc8ff','#ff8ad8'];
  const pick=()=>palette[Math.floor(Math.random()*palette.length)];
  type P={x:number;y:number;px:number;py:number;vx:number;vy:number;life:number;max:number;c:string;size:number;drag:number;g:number;line?:boolean;strobe?:boolean;rocket?:boolean;burst?:string;split?:number};
  let parts:P[]=[];let w=0,h=0,frame=0,last=0,next=0,fountain=0;
  const resize=()=>{const dpr=Math.min(2,window.devicePixelRatio||1);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);};
  resize();const ro=new ResizeObserver(resize);ro.observe(canvas);
  const add=(o:Partial<P>&{x:number;y:number;vx:number;vy:number})=>parts.push({px:o.x,py:o.y,life:0,max:60,c:'#fff',size:1.8,drag:.975,g:.045,...o});
  const launch=()=>{const x=w*(.12+Math.random()*.76);const peak=h*(.1+Math.random()*.3);add({x,y:h,vx:(Math.random()-.5)*1.4,vy:-Math.sqrt(2*.12*(h-peak)),max:999,c:'#fff3c4',size:2,drag:1,g:.12,rocket:true,line:variant!=='sparkle',burst:pick()});};
  const explode=(p:P)=>{
   const c=p.burst||'#ffcf3f';
   if(variant==='sparkle'){const n=46+Math.floor(Math.random()*24);const ring=Math.random()<.35;for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+Math.random()*.2;const sp=ring?3.4:1+Math.random()*3.4;add({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,max:55+Math.random()*35,c:Math.random()<.2?'#ffffff':c,size:1.6+Math.random()*1.4,strobe:true});}return;}
   if(variant==='peony'){const n=70+Math.floor(Math.random()*30);const c2=Math.random()<.5?pick():c;for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2;const sp=3.2+Math.random()*1.6;add({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,max:50+Math.random()*25,c:i%2?c:c2,size:1.6,drag:.955,g:.05,line:true});}for(let i=0;i<14;i++){const a=Math.random()*Math.PI*2;add({x:p.x,y:p.y,vx:Math.cos(a)*1.2,vy:Math.sin(a)*1.2,max:40,c:'#ffffff',size:1.4,drag:.95,g:.02,strobe:true});}return;}
   if(variant==='willow'){const n=60+Math.floor(Math.random()*20);for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+Math.random()*.1;const sp=2+Math.random()*1.6;add({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,max:110+Math.random()*50,c,size:1.5,drag:.97,g:.028,line:true});}return;}
   const n=36;for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2;const sp=2.6+Math.random()*1.2;add({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,max:26+Math.random()*12,c,size:1.8,drag:.965,g:.04,line:true,split:Math.random()<.6?5:0});}
  };
  const crackle=(p:P)=>{for(let i=0;i<(p.split||0);i++){const a=Math.random()*Math.PI*2;const sp=.8+Math.random()*1.6;add({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,max:16+Math.random()*14,c:Math.random()<.5?'#ffffff':'#fff1a8',size:1.4,drag:.93,g:.03,strobe:true});}};
  const tick=(t:number)=>{
   frame=requestAnimationFrame(tick);if(t-last<15)return;last=t;
   ctx.globalCompositeOperation='destination-out';ctx.fillStyle=variant==='willow'?'rgba(0,0,0,.12)':'rgba(0,0,0,.2)';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
   const on=Date.now()<until;
   if(on&&t>next){launch();if(Math.random()<.4)launch();next=t+(variant==='willow'?1100:700)+Math.random()*900;}
   if(on&&variant==='crackle'&&t>fountain){fountain=t+40;for(const side of [0,1])add({x:side?w-6:6,y:h,vx:(side?-1:1)*(1.2+Math.random()*1.4),vy:-(3.5+Math.random()*2.5),max:38+Math.random()*16,c:Math.random()<.5?'#ffcf3f':'#fff6d8',size:1.3,drag:.985,g:.11,strobe:true});}
   const keep:P[]=[];
   for(const p of parts){
    p.px=p.x;p.py=p.y;
    if(p.rocket){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;if(p.vy>=-.4){explode(p);continue;}
     ctx.strokeStyle=p.c;ctx.fillStyle=p.c;ctx.lineWidth=2;if(p.line){ctx.beginPath();ctx.moveTo(p.x-p.vx*3,p.y-p.vy*3);ctx.lineTo(p.x,p.y);ctx.stroke();}ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,7);ctx.fill();
     if(variant!=='sparkle'&&Math.random()<.6)add({x:p.x,y:p.y,vx:(Math.random()-.5)*.6,vy:Math.random()*.5,max:18,c:'#ffd98a',size:1,drag:.95,g:.02});
     keep.push(p);continue;}
    p.life++;p.vx*=p.drag;p.vy=p.vy*p.drag+p.g;p.x+=p.vx;p.y+=p.vy;const alpha=Math.max(0,1-p.life/p.max);
    if(alpha<=0){if(p.split)crackle(p);continue;}
    const flick=p.strobe?(Math.random()<.55?1:.15):1;
    ctx.globalAlpha=alpha*flick;
    if(p.line){ctx.strokeStyle=p.c;ctx.lineWidth=p.size*(.5+alpha*.8);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(p.px-p.vx*(variant==='willow'?2:1.4),p.py-p.vy*(variant==='willow'?2:1.4));ctx.lineTo(p.x,p.y);ctx.stroke();}
    else{ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.size*alpha+.4,0,7);ctx.fill();}
    if(variant==='willow'&&Math.random()<.06){ctx.fillStyle='#fff6d8';ctx.fillRect(p.x,p.y,1.4,1.4);}
    ctx.globalAlpha=1;keep.push(p);
   }
   parts=keep.length>1600?keep.slice(-1600):keep;
   if(!on&&!parts.length)cancelAnimationFrame(frame);
  };
  frame=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(frame);ro.disconnect();};
 },[until,variant]);
 return <canvas ref={ref} className="rs-fx" aria-hidden="true"/>;
}

export function resultSpotlightActive(match:Match,now:number){
 const result=matchResult(match);if(!result?.verified||!result.declaredAt)return false;const declared=Date.parse(result.declaredAt);
 return Number.isFinite(declared)&&now>=declared&&now<resultLiveUntil(match,result.declaredAt);
}

// Big animated winner reveal shown on a Live card during its five-minute result window.
export function ResultSpotlight({match,now,fx='crackle'}:{match:Match;now:number;fx?:FireworkStyle}){
 const result=matchResult(match);if(!result?.verified||!result.declaredAt)return null;
 const until=resultLiveUntil(match,result.declaredAt);const left=Math.max(0,Math.ceil((until-now)/1000));
 const {margin,lines}=details(match,result.winner);const tied=result.draw||!result.winner;
 const name=tied?`${match.team_a} & ${match.team_b}`:result.winner!;
 return <section className={'result-spotlight'+(tied?' is-tied':'')} role="status" aria-live="polite" aria-label={tied?'Match tied':`${name} won`}>
  <div className="rs-rays" aria-hidden="true"/>
  <Fireworks until={until} variant={fx}/>
  <div className="rs-body">
   <span className="rs-kicker"><i aria-hidden="true"/>RESULT DECLARED<i aria-hidden="true"/></span>
   <div className="rs-trophy" aria-hidden="true"><Trophy size={40} strokeWidth={1.7}/></div>
   <span className="rs-label">{tied?'HONOURS SHARED':'WINNER'}</span>
   <strong className="rs-name">{tied?'MATCH TIED':name.split('').map((ch,i)=><span key={i} style={{'--i':i} as React.CSSProperties}>{ch===' '?' ':ch}</span>)}</strong>
   {tied?<p className="rs-margin">{name}</p>:margin&&<p className="rs-margin">{margin}</p>}
   {lines.length>0&&<ul className="rs-lines">{lines.map(l=><li key={l.team} className={l.winner?'is-winner':''}><span>{l.team}</span>{l.score&&<b>{l.score}</b>}{l.winner&&<em>WON</em>}</li>)}</ul>}
   <div className="rs-foot"><span className="rs-verified"><BadgeCheck size={15} aria-hidden="true"/>Verified result</span><span>Moves to Results in {Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</span></div>
   <div className="rs-progress" aria-hidden="true"><i style={{transform:`scaleX(${left/((until-Date.parse(result.declaredAt))/1000)})`}}/></div>
  </div>
 </section>;
}
