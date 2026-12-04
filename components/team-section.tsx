import Image from 'next/image';
import {Anton,Instrument_Serif} from 'next/font/google';
import {coreTeam} from '@/lib/core-team';
import './team-section.css';
const anton=Anton({weight:'400',subsets:['latin'],display:'swap',variable:'--font-team-display'});
const serif=Instrument_Serif({weight:'400',style:['italic'],subsets:['latin'],display:'swap',variable:'--font-team-serif'});
const tones=['maroon','green','gold','ink','green','gold','maroon'];
export function TeamSection(){return <section id="core-team" className={'ts-b '+anton.variable+' '+serif.variable} aria-labelledby="ts-b-title">
 <div className="container ts-b-inner">
  <header className="ts-b-head"><h2 id="ts-b-title">WHO RUNS<br/><em>Olympia?</em></h2><div><span>CORE TEAM · BATCH OF 2022</span><p>Seven faces behind nine days of sport. Hover a poster to bring it to colour.</p></div></header>
  <ol className="ts-b-wall">{coreTeam.map((m,i)=>{const no=String(i+1).padStart(2,'0');const name=m.name||'Core Member';const head=i===0;return <li key={m.cutout} className={'ts-b-poster tone-'+tones[i]+(head?' is-head':'')}>
   <figure>
    <span className="ts-b-no" aria-hidden="true">{no}</span>
    {head&&<span className="ts-b-vertical" aria-hidden="true">CORE HEAD · CORE HEAD · CORE HEAD</span>}
    <div className="ts-b-photo"><Image src={m.cutout} alt={m.name?m.name+' · Olympia '+m.role:'Olympia core team member '+no} fill sizes={head?'(max-width: 700px) 92vw, 46vw':'(max-width: 700px) 46vw, 23vw'}/></div>
    <figcaption><b>{name}</b><span>№ {no} · {m.role.toUpperCase()}</span></figcaption>
   </figure></li>;})}
   <li className="ts-b-filler" aria-hidden="true"><span>NINE DAYS.</span><span>ONE ARENA.</span><span>05—13 DEC 2026 ✳ AKTC · AMU</span></li>
  </ol>
 </div>
</section>;}
