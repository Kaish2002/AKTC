import Image from 'next/image';
import {TUG_PHOTOS,type TugResolved} from '@/lib/tug-of-war';

type Draw={round1:TugResolved[];semis:TugResolved[];final:TugResolved;champion:string|null};
const batch=(n:string|null)=>n&&/^\d{4}$/.test(n)?`Batch ${n}`:n||'—';

function SummaryRow({s}:{s:TugResolved}){
 const win=s.winner==='blue'?s.blueName:s.redName;const lose=s.winner==='blue'?s.redName:s.blueName;
 return <li className={'twc-row'+(s.walkover?' is-wo':'')}>
  <span className="twc-row-id">{s.id}</span>
  <span className="twc-row-body">
   <span className="twc-row-teams">
    <b className="twc-row-win">{win}</b>
    {lose&&<span className="twc-row-vs">{s.walkover?'vs':'beat'}</span>}
    {lose?<span className="twc-row-lose">{lose}</span>:null}
   </span>
   {s.note&&<small>{s.note}</small>}
  </span>
  <span className={'twc-res'+(s.walkover?' is-wo':'')}>{s.walkover?'WALKOVER':'WON'}</span>
 </li>;
}

export function TugChampions({draw}:{draw:Draw}){
 const f=draw.final;const champ=draw.champion;
 const runner=f.winner==='blue'?f.redName:f.blueName;
 if(!champ)return null;
 return <div className="twc">
  {/* 1 · Champions poster */}
  <figure className="twc-poster">
   <div className="twc-photo">
    <Image src={TUG_PHOTOS.champions.src} alt={TUG_PHOTOS.champions.alt} fill priority sizes="(min-width: 900px) 1100px, 100vw" style={{objectFit:'cover',objectPosition:'50% 35%'}}/>
    <span className="twc-stamp" aria-hidden="true">CHAMPIONS<br/><b>2026</b></span>
   </div>
   <figcaption className="twc-poster-cap">
    <span className="twc-kicker">🏆 TUG OF WAR CHAMPIONS</span>
    <strong className="twc-name"><small>BATCH</small>{champ}</strong>
    <span className="twc-line">Beat <b>{runner}</b> in the final</span>
    <span className="twc-date">Friday 11 December 2026 · Olympia 2026</span>
   </figcaption>
  </figure>

  {/* 2 · Winner and runner-up, either end of the rope */}
  <section className="twc-block" aria-labelledby="twc-final-two">
   <div className="twc-head"><span className="tw-tag is-ink">THE FINAL</span><h2 id="twc-final-two">WINNER &amp; RUNNER-UP</h2></div>
   <div className="twc-ends">
    <div className="twc-end is-gold"><span className="twc-medal" aria-hidden="true">🥇</span><span className="twc-end-role">WINNER</span><b>{champ}</b><small>{batch(champ)}</small></div>
    <div className="twc-end is-silver"><span className="twc-medal" aria-hidden="true">🥈</span><span className="twc-end-role">RUNNER-UP</span><b>{runner}</b><small>{batch(runner)}</small></div>
    <span className="twc-end-rope" aria-hidden="true"><span className="tw-rope is-small"><span className="tw-rope-cord"/><span className="tw-knot" style={{left:'12%'}}/></span></span>
   </div>
   <figure className="twc-wide">
    <div className="twc-photo is-wide"><Image src={TUG_PHOTOS.finalists.src} alt={TUG_PHOTOS.finalists.alt} fill sizes="(min-width: 900px) 1100px, 100vw" style={{objectFit:'cover',objectPosition:'50% 40%'}}/></div>
    <figcaption>One rope, two batches. <b>{batch(champ)}</b> and <b>{batch(runner)}</b> after the final pull.</figcaption>
   </figure>
  </section>

  {/* 3 · Moments */}
  <section className="twc-block twc-moments" aria-labelledby="twc-moments">
   <div className="twc-head"><span className="tw-tag is-ink">MOMENTS</span><h2 id="twc-moments">FLEX EARNED</h2></div>
   <div className="twc-moment">
    <figure className="twc-polaroid">
     <span className="twc-tape" aria-hidden="true"/>
     <div className="twc-photo is-polaroid"><Image src={TUG_PHOTOS.moments.src} alt={TUG_PHOTOS.moments.alt} fill sizes="(min-width: 900px) 640px, 92vw" style={{objectFit:'cover',objectPosition:'50% 45%'}}/></div>
     <figcaption>{batch(champ)} · after the final pull</figcaption>
    </figure>
    <blockquote className="twc-quote">Pull. Hold. <em>Win.</em><span>And they did it on the rope that mattered most.</span></blockquote>
   </div>
  </section>

  {/* 4 · Game summary */}
  <section className="twc-block" aria-labelledby="twc-summary">
   <div className="twc-head"><span className="tw-tag is-ink">RESULTS</span><h2 id="twc-summary">GAME SUMMARY</h2></div>
   <div className="twc-rounds">
    <div className="twc-round"><h3>First round</h3><ol>{draw.round1.map(s=><SummaryRow key={s.id} s={s}/>)}</ol></div>
    <div className="twc-round"><h3>Semi-finals</h3><ol>{draw.semis.map(s=><SummaryRow key={s.id} s={s}/>)}</ol></div>
    <div className="twc-round is-final"><h3>★ Final</h3><ol><SummaryRow s={f}/></ol></div>
   </div>
  </section>

  {/* 5 · Goodbye */}
  <section className="twc-bye" aria-labelledby="twc-bye">
   <span className="twc-bye-rope" aria-hidden="true"><span className="tw-rope"><span className="tw-rope-cord"/></span></span>
   <span className="twc-bye-kicker">TUG OF WAR · OLYMPIA 2026 · SIGNING OFF</span>
   <h2 id="twc-bye">THE ROPE<br/>IS <em>DOWN.</em></h2>
   <p className="twc-bye-see">SEE YOU NEXT YEAR</p>
   <strong className="twc-bye-year" aria-label="Olympia 2027">2027</strong>
   <p className="twc-bye-note">Thank you to every team, every grip and every cheer. Until the next pull.</p>
  </section>
 </div>;
}
