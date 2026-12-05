'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import {Copy,Headset,Phone,X} from 'lucide-react';

const PHONE_DISPLAY='+91 76689 76917';
const PHONE_TEL='tel:+917668976917';
const PHONE_RAW='+917668976917';

export function SupportContact(){
 const ref=useRef<HTMLDetailsElement>(null);
 const [lift,setLift]=useState(0);
 const [note,setNote]=useState('');

 const copyNumber=async()=>{
  try{await navigator.clipboard.writeText(PHONE_RAW);return true;}catch{return false;}
 };

 // Some in-app browsers (Instagram, Facebook, etc.) silently ignore tel: links.
 // Try the link, then if the page never lost focus, copy the number and say so.
 const onCall=()=>{
  setNote('');
  let left=false;
  const mark=()=>{left=true;};
  window.addEventListener('blur',mark,{once:true});
  document.addEventListener('visibilitychange',mark,{once:true});
  window.setTimeout(async()=>{
   window.removeEventListener('blur',mark);document.removeEventListener('visibilitychange',mark);
   if(left||document.hidden)return;
   const ok=await copyNumber();
   setNote(ok?`Your browser didn't open the dialer, so we copied ${PHONE_DISPLAY}. Paste it in your Phone app, or open this page in Chrome or Safari.`:`Your browser didn't open the dialer. Dial ${PHONE_DISPLAY}, or open this page in Chrome or Safari.`);
  },1200);
 };

 const onCopy=async()=>{setNote(await copyNumber()?'Number copied.':`Dial ${PHONE_DISPLAY}`);};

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
    <Image className="sc-avatar" src="/support/arif.webp" alt="Arif" width={160} height={160} sizes="56px"/>
    <div><span className="sc-label">Your contact</span><strong className="sc-name">Arif</strong><span className="sc-phone-row"><a className="support-phone" href={PHONE_TEL}>{PHONE_DISPLAY}</a><button type="button" className="sc-copy" onClick={onCopy} aria-label="Copy Arif's number"><Copy size={14} aria-hidden="true"/></button></span></div>
    <span className="sc-ticket-star" aria-hidden="true">✳</span>
   </div>
   <div className="support-actions">
    <a className="sc-wa" href="https://wa.me/917668976917" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Arif (opens in a new tab)"><WhatsAppIcon/>WhatsApp Arif</a>
    <a className="sc-call" href={PHONE_TEL} onClick={onCall}><Phone size={18} aria-hidden="true"/>Call Arif</a>
   </div>
   <p className="sc-note" role="status" aria-live="polite">{note}</p>
  </section>
 </details>;
}

function WhatsAppIcon(){
 return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.46 9.46 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47a9.4 9.4 0 0 1 6.7 2.78 9.4 9.4 0 0 1 2.77 6.7c0 5.23-4.25 9.47-9.47 9.47m8.06-17.53A11.32 11.32 0 0 0 12.05.63C5.77.63.66 5.74.66 12.02c0 2.01.52 3.97 1.52 5.7L.56 23.63l6.04-1.58a11.4 11.4 0 0 0 5.44 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05"/></svg>;
}
