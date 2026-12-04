import Image from 'next/image';
import Link from 'next/link';
import {Anton,Instrument_Serif} from 'next/font/google';
import {coreTeam} from '@/lib/core-team';
const anton=Anton({weight:'400',subsets:['latin'],display:'swap',variable:'--font-team-display'});
const serif=Instrument_Serif({weight:'400',style:['italic'],subsets:['latin'],display:'swap',variable:'--font-team-serif'});
const tones=['gold','maroon','pitch','cream'] as const;
const nameRoll=[...coreTeam.map(m=>m.name||'Core Member'),'Batch of 2022'];
function TeamSection(){return <section id="core-team" className={'team-x '+anton.variable+' '+serif.variable} aria-labelledby="team-x-title">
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
    <figcaption><span className="team-x-no">№ {no}</span><h3>{name}</h3><span className="team-x-role">CORE TEAM</span></figcaption>
   </figure>
  </li>;})}</ol>
 </div>
 <div className="team-x-roll" aria-hidden="true"><div>{[0,1].map(r=><span key={r}>{nameRoll.map((n,i)=><span key={i}>{n}<i>✳</i></span>)}</span>)}</div></div>
</section>;}
export function AboutUs(){return <div className="about-us">
 <section className="about-intro"><div className="container"><div className="about-topline"><span className="eyebrow">ABOUT US / OLYMPIA 2026</span><span className="eyebrow">AKTC · ALIGARH MUSLIM UNIVERSITY</span></div><div className="about-intro-grid"><div><span className="about-small-title">ONE CAMPUS. ONE SPIRIT.</span><h1>THE PEOPLE<br/>BEHIND<br/><em>THE ARENA.</em></h1></div><div className="about-intro-note"><span className="about-star" aria-hidden="true">✳</span><p>Built by a batch.<br/>Brought to life together.</p><span>Olympia is the sports week of Ajmal Khan Tibbiya College, Aligarh Muslim University. Organised by the Batch of 2022, it brings our campus together through play, competition and shared pride.</span><a href="#core-team" className="about-meet-link">Meet our core team <span aria-hidden="true">↘</span></a></div></div><div className="about-facts"><div><strong>2022</strong><span>THE ORGANISING BATCH</span></div><div><strong>05—13 DEC</strong><span>NINE DAYS. ONE ARENA.</span></div><div><strong>ALIGARH</strong><span>OUR CAMPUS. OUR HOME.</span></div></div></div></section>
 <TeamSection/>
 <section className="container about-purpose"><div><span className="eyebrow">WHY WE COME TOGETHER</span><h2>FOR THE GAME.<br/><em>FOR OUR CAMPUS.</em></h2></div><div><p>From the first fixture to the final cheer, Olympia is a celebration of participation, teamwork and respect. Every sport is another chance to connect beyond the classroom.</p><div className="about-purpose-links"><Link className="button" href="/sports">Explore the sports</Link><Link className="button outline" href="/schedule">See the schedule ↗</Link></div></div></section>
 </div>;}
export function AboutPreview(){const head=coreTeam.find(m=>m.name==='Arif')||coreTeam[0];const rest=coreTeam.filter(m=>m!==head);const hand=[...rest.slice(0,3),head,...rest.slice(3)];return <section className={'people-play '+anton.variable+' '+serif.variable} aria-labelledby="people-play-title">
 <div className="people-play-copy">
  <span className="people-play-kicker"><i aria-hidden="true">✳</i> BATCH OF 2022 · AKTC</span>
  <h2 id="people-play-title"><span>THE PEOPLE</span><em>behind</em><span>THE PLAY<b>.</b></span></h2>
  <p>A shared vision. A collective effort. Seven people bringing Olympia to life, led by our Core Head.</p>
  <div className="people-play-actions"><Link className="people-play-cta" href="/about#core-team">Meet the team <span aria-hidden="true">↗</span></Link><span className="people-play-count"><strong>07</strong>CORE<br/>MEMBERS</span></div>
 </div>
 <div className="people-play-hand" aria-hidden="true">{hand.map((m,i)=>{const isHead=m===head;return <div key={m.cutout} className={'people-play-card'+(isHead?' is-head':'')} style={{'--i':i-3,zIndex:10-Math.abs(i-3)} as React.CSSProperties}>
  <Image src={m.cutout} alt="" fill sizes="(max-width: 600px) 30vw, 200px"/>
  <span className="people-play-name">{m.name||'Core'}</span>
  {isHead&&<span className="people-play-head"><i>C</i>CORE HEAD</span>}
 </div>;})}</div>
</section>;}
