'use client';
import {useEffect,useRef,useState} from 'react';
import type {FarewellData} from '@/lib/farewell';

// Concept 3: memory wall. A cork board of polaroids from the week that can be dragged
// around, with a handwritten thank-you note pinned in the middle.
export type Memory={src:string;caption:string};
type Pos={x:number;y:number;r:number;z:number};

const seed=(i:number)=>{const s=Math.sin(i*99.13)*10000;return s-Math.floor(s);};

export function MemoryWall({data,photos}:{data:FarewellData;photos:Memory[]}){
 const board=useRef<HTMLDivElement>(null);
 // Photos frame the board: two rows above and below the note on desktop, a two-column stack on phones.
 const layout=(narrow:boolean)=>photos.map((_,i)=>{const cols=narrow?2:4;const col=i%cols,row=Math.floor(i/cols);
  const y=narrow?[2,17,48,64][row]??(64+(row-3)*16):[2,56][row]??(56+(row-1)*26);
  return {x:(narrow?3+col*50:3+col*24.5)+seed(i)*3,y:y+seed(i+7)*4,r:(seed(i+3)-.5)*14,z:i+1};});
 const [pos,setPos]=useState<Pos[]>(()=>layout(false));
 // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- one-off layout for the viewport after hydration
 useEffect(()=>{if(window.innerWidth<640)setPos(layout(true));},[]);
 const drag=useRef<{i:number;dx:number;dy:number}|null>(null);const top=useRef(photos.length+1);
 const down=(i:number)=>(e:React.PointerEvent<HTMLElement>)=>{const b=board.current!.getBoundingClientRect();
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  drag.current={i,dx:(e.clientX-b.left)/b.width*100-pos[i].x,dy:(e.clientY-b.top)/b.height*100-pos[i].y};
  setPos(p=>p.map((q,j)=>j===i?{...q,z:++top.current,r:0}:q));};
 const move=(e:React.PointerEvent)=>{const d=drag.current;if(!d)return;const b=board.current!.getBoundingClientRect();
  const x=Math.min(88,Math.max(-4,(e.clientX-b.left)/b.width*100-d.dx)),y=Math.min(88,Math.max(-2,(e.clientY-b.top)/b.height*100-d.dy));
  setPos(p=>p.map((q,j)=>j===d.i?{...q,x,y}:q));};
 const up=()=>{const d=drag.current;if(!d)return;drag.current=null;setPos(p=>p.map((q,j)=>j===d.i?{...q,r:(Math.random()-.5)*12}:q));};
 const shuffle=()=>setPos(p=>p.map((q,i)=>({...q,x:2+Math.random()*80,y:2+Math.random()*80,r:(Math.random()-.5)*20,z:i+1})));
 return <div className="fw mw">
  <header className="mw-head">
   <span className="mw-kicker">OLYMPIA 2026 · THE MEMORY WALL</span>
   <h1>NINE DAYS<br/><em>we won&apos;t forget</em></h1>
   <p>Drag the photos around. Every title, every cheer, every walkover. {data.stats.events} titles, {data.stats.entrants} entries, one campus.</p>
   <button className="mw-shuffle" onClick={shuffle}>Shuffle the wall ↻</button>
  </header>
  <div className="mw-board" ref={board} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
   <div className="mw-note" style={{zIndex:0}}>
    <span className="mw-pin" aria-hidden="true"/>
    <p className="mw-hand">Thank you, AKTC!</p>
    <p>For the noise, the nerves and the nine best days of the year.</p>
    {data.top&&<p className="mw-hand sm">Champions: Batch {data.top.batch} 🏆</p>}
    <p className="mw-sign">— Team Olympia, Batch of 2022</p>
   </div>
   {photos.map((m,i)=><figure key={m.src} className="mw-polaroid" onPointerDown={down(i)}
    style={{left:`${pos[i].x}%`,top:`${pos[i].y}%`,transform:`rotate(${pos[i].r}deg)`,zIndex:pos[i].z}}>
    <span className="mw-tape" aria-hidden="true"/>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={m.src} alt={m.caption} draggable={false}/>
    <figcaption>{m.caption}</figcaption>
   </figure>)}
   {data.champions.slice(0,6).map((c,i)=><span key={c.id} className="mw-sticker" style={{['--i' as string]:i,left:`${6+((i*37)%84)}%`,top:`${86+(i%3)*3.5}%`,transform:`rotate(${(seed(i+11)-.5)*14}deg)`}}>🏅 {c.event}: <b>{c.winner}</b></span>)}
  </div>
 </div>;
}
