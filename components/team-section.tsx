import Image from 'next/image';
import {Anton,Instrument_Serif} from 'next/font/google';
import {coreTeam} from '@/lib/core-team';
import './team-section.css';
const anton=Anton({weight:'400',subsets:['latin'],display:'swap',variable:'--font-team-display'});
const serif=Instrument_Serif({weight:'400',style:['italic'],subsets:['latin'],display:'swap',variable:'--font-team-serif'});
// Pitch positions in % (desktop landscape x,y then mobile portrait x,y). Index 0 is the Core Head in the centre circle.
const spots=[[50,50,50,54],[14,30,30,10],[14,72,70,10],[36,17,20,30],[64,84,80,30],[86,30,24,82],[86,72,76,82]];
export function TeamSection(){return <section id="core-team" className={'ts-c '+anton.variable+' '+serif.variable} aria-labelledby="ts-c-title">
 <div className="container ts-c-inner">
  <header className="ts-c-head"><div><span className="ts-c-live"><i/>MATCH DAY · OLYMPIA 2026</span><h2 id="ts-c-title">TODAY&rsquo;S <em>line-up</em></h2></div><p>Formation: 1 Core Head + 6. Captained from the centre circle.</p></header>
  <div className="ts-c-board">
   <div className="ts-c-pitch">
    <div className="ts-c-lines" aria-hidden="true"><i className="half"/><i className="circle"/><i className="box l"/><i className="box r"/><i className="spot"/></div>
    <ol className="ts-c-players">{coreTeam.map((m,i)=>{const no=String(i+1).padStart(2,'0');const name=m.name||'Core Member';const [x,y,mx,my]=spots[i];return <li key={m.cutout} className={i===0?'is-head':''} style={{'--x':x+'%','--y':y+'%','--mx':mx+'%','--my':my+'%'} as React.CSSProperties}>
     <div className="ts-c-badge"><Image src={m.cutout} alt={m.name?m.name+' · Olympia '+m.role:'Olympia core team member '+no} fill sizes={i===0?'200px':'120px'}/>{i===0&&<span className="ts-c-arm" aria-hidden="true">C</span>}</div>
     <div className="ts-c-tag"><b>{no}</b><span>{name}</span></div>
     {i===0&&<small className="ts-c-role">CORE HEAD</small>}
    </li>;})}</ol>
   </div>
   <aside className="ts-c-sheet"><span>TEAM SHEET</span><ol>{coreTeam.map((m,i)=><li key={m.cutout} className={i===0?'is-head':''}><b>{String(i+1).padStart(2,'0')}</b><span>{m.name||'Core Member'}{i===0&&<em> (C)</em>}</span><small>{m.role}</small></li>)}</ol><p>Batch of 2022 · AKTC</p></aside>
  </div>
 </div>
</section>;}
