import Image from 'next/image';
import {Anton,Instrument_Serif} from 'next/font/google';
import {coreTeam} from '@/lib/core-team';
const anton=Anton({weight:'400',subsets:['latin'],display:'swap',variable:'--font-team-display'});
const serif=Instrument_Serif({weight:'400',style:['italic'],subsets:['latin'],display:'swap',variable:'--font-team-serif'});
const tones=['gold','maroon','pitch','cream'] as const;
const nameRoll=[...coreTeam.map(m=>m.name||'Core Member'),'Batch of 2022'];
export function TeamSection(){return <section id="core-team" className={'team-x '+anton.variable+' '+serif.variable} aria-labelledby="team-x-title">
 <div className="team-x-rail" aria-hidden="true"><div>{[0,1].map(r=><span key={r}>CORE TEAM <i>✳</i> OLYMPIA 2026 <i>✳</i> THE STARTING SEVEN <i>✳</i> AKTC · AMU <i>✳</i> </span>)}</div></div>
 <div className="container team-x-inner">
  <header className="team-x-head">
   <div><span className="team-x-kicker">THE ENERGY BEHIND THE EVENT · SQUAD SHEET 2026</span><h2 id="team-x-title"><span className="team-x-line">THE</span><span className="team-x-line team-x-line-serif">starting</span><span className="team-x-line team-x-line-big">SEVEN<sup>07</sup></span></h2></div>
   <div className="team-x-note"><span className="team-x-stamp" aria-hidden="true"><b>07</b>CORE<br/>TEAM</span><p>Seven people. Nine days. One arena. The squad that turned a batch idea into Olympia.</p></div>
  </header>
  <ol className="team-x-grid">{coreTeam.map((member,index)=>{const no=String(index+1).padStart(2,'0');const name=member.name||'Core Member';return <li className={'team-x-card tone-'+tones[index%tones.length]} key={member.cutout}>
   <figure>
    <div className="team-x-stage">
     <span className="team-x-num" aria-hidden="true">{no}</span>
     <span className="team-x-ghost" aria-hidden="true">{(name+' · ').repeat(4)}</span>
     <Image src={member.cutout} alt={member.name?member.name+' · Olympia core team':'Olympia core team member '+(index+1)} fill sizes="(max-width: 600px) 50vw, (max-width: 1000px) 34vw, 25vw" className="team-x-photo"/>
     <span className="team-x-sticker" aria-hidden="true">OLYMPIA<br/>&rsquo;26</span>
    </div>
    <figcaption><span className="team-x-no">№ {no}</span><h3>{name}</h3><span className="team-x-role">{member.role.toUpperCase()}</span></figcaption>
   </figure>
  </li>;})}</ol>
 </div>
 <div className="team-x-roll" aria-hidden="true"><div>{[0,1].map(r=><span key={r}>{nameRoll.map((n,i)=><span key={i}>{n}<i>✳</i></span>)}</span>)}</div></div>
</section>;}
