import Image from 'next/image';
import {Anton,Instrument_Serif} from 'next/font/google';
import {coreTeam} from '@/lib/core-team';
import './team-section.css';
const anton=Anton({weight:'400',subsets:['latin'],display:'swap',variable:'--font-team-display'});
const serif=Instrument_Serif({weight:'400',style:['italic'],subsets:['latin'],display:'swap',variable:'--font-team-serif'});
export function TeamSection(){const [head,...crew]=coreTeam;const headName=head.name||'Core Head';return <section id="core-team" className={'ts-a '+anton.variable+' '+serif.variable} aria-labelledby="ts-a-title">
 <div className="container ts-a-inner">
  <div className="ts-a-top"><span>THE ENERGY BEHIND THE EVENT</span><span>OLYMPIA 2026 · CORE TEAM</span></div>
  <div className="ts-a-hero">
   <div className="ts-a-spot" aria-hidden="true"/>
   <div className="ts-a-type" aria-hidden="true"><span>CORE</span><span>HEAD</span></div>
   <span className="ts-a-no" aria-hidden="true">01</span>
   <div className="ts-a-head-photo"><Image src={head.cutout} alt={headName+' · Core Head, Olympia 2026'} fill priority sizes="(max-width: 700px) 90vw, 45vw"/></div>
   <div className="ts-a-head-card"><span className="ts-a-armband" aria-hidden="true">C</span><div><span className="ts-a-label">№ 01 · {head.role.toUpperCase()}</span><h2 id="ts-a-title">{headName}</h2><p>Leading the batch of 2022 into nine days of Olympia.</p></div></div>
  </div>
  <div className="ts-a-crew-head"><h3><em>and</em> the crew</h3><span>06 MEMBERS · ONE ARENA</span></div>
  <ol className="ts-a-crew">{crew.map((m,i)=>{const no=String(i+2).padStart(2,'0');const name=m.name||'Core Member';return <li key={m.cutout}><figure><div className="ts-a-crew-photo"><span aria-hidden="true">{no}</span><Image src={m.cutout} alt={m.name?m.name+' · Olympia core team':'Olympia core team member '+no} fill sizes="(max-width: 700px) 45vw, 16vw"/></div><figcaption><b>{name}</b><small>№ {no} · {m.role.toUpperCase()}</small></figcaption></figure></li>;})}</ol>
 </div>
</section>;}
