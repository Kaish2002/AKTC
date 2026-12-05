'use client';
import {useEffect,useRef,useState} from 'react';
import {Headset,MessageCircle,Phone,X} from 'lucide-react';

const PHONE_DISPLAY='+91 76689 76917';

export function SupportContact(){
 const ref=useRef<HTMLDetailsElement>(null);
 const [lift,setLift]=useState(0);

 // Close on outside tap and Escape.
 useEffect(()=>{
  const el=ref.current;if(!el)return;
  const onDown=(e:PointerEvent)=>{if(el.open&&!el.contains(e.target as Node))el.open=false;};
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'&&el.open){el.open=false;el.querySelector('summary')?.focus();}};
  document.addEventListener('pointerdown',onDown);document.addEventListener('keydown',onKey);
  return()=>{document.removeEventListener('pointerdown',onDown);document.removeEventListener('keydown',onKey);};
 },[]);

 // Dock above the footer's bottom bar so it never covers "Back to top".
 useEffect(()=>{
  const bar=document.querySelector('.sf-bottom');if(!bar)return;
  let raf=0;
  const update=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
   const top=bar.getBoundingClientRect().top;const overlap=window.innerHeight-top;
   setLift(overlap>0?Math.round(overlap):0);
  });};
  update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};
 },[]);

 return <details ref={ref} className="support-contact" style={{'--support-lift':`${lift}px`} as React.CSSProperties}>
  <summary aria-label="Event support">
   <span className="sc-trigger-star" aria-hidden="true">✳</span>
   <span className="sc-trigger-text"><b>Need help?</b><small>Event support</small></span>
   <Headset className="sc-trigger-icon" size={20} aria-hidden="true"/>
   <X className="sc-trigger-close" size={20} aria-hidden="true"/>
  </summary>
  <section className="support-contact-card" aria-label="Contact event support">
   <header className="sc-head">
    <span className="sc-tag"><span className="sc-dot" aria-hidden="true"/>Event support</span>
    <span className="sc-dates">5–13 Dec</span>
   </header>
   <h2 className="sc-title">Here to <em>help.</em></h2>
   <p className="sc-lede">Lost, late, or stuck on a fixture? Contact Arif for Olympia enquiries.</p>
   <div className="sc-ticket">
    <span className="sc-avatar" aria-hidden="true">A</span>
    <div><span className="sc-label">Your contact</span><strong className="sc-name">Arif</strong><span className="support-phone">{PHONE_DISPLAY}</span></div>
    <span className="sc-ticket-star" aria-hidden="true">✳</span>
   </div>
   <div className="support-actions">
    <a className="sc-wa" href="https://wa.me/917668976917" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Arif (opens in a new tab)"><MessageCircle size={18} aria-hidden="true"/>WhatsApp Arif</a>
    <a className="sc-call" href="tel:+917668976917"><Phone size={18} aria-hidden="true"/>Call Arif</a>
   </div>
  </section>
 </details>;
}
