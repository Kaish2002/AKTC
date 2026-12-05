'use client';
import {useEffect,useRef,type ReactNode} from 'react';
import {ChevronDown} from 'lucide-react';
import {sports} from '@/lib/data';
export function SportResultsGroup({sport,count,label='results',collapsible=true,children}:{sport:string;count:number;label?:string;collapsible?:boolean;children:ReactNode}){
 const details=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{
  if(!collapsible)return;
  function revealTarget(){
   const hash=window.location.hash;if(!hash)return;
   let id:string;try{id=decodeURIComponent(hash.slice(1));}catch{return;}
   const target=document.getElementById(id);
   if(target&&details.current?.contains(target)){details.current.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
  }
  revealTarget();window.addEventListener('hashchange',revealTarget);
  return()=>window.removeEventListener('hashchange',revealTarget);
 },[collapsible]);
 const name=sports.find(s=>s.slug===sport)?.name||sport;
 const heading=<><h2>{name}</h2><span>{count} {label}</span>{collapsible&&<ChevronDown className="sport-results-chevron" size={22} aria-hidden="true"/>}</>;
 const className='sport-event-section game-colour game-'+sport;
 return collapsible?<details ref={details} className={className+' sport-results-group'}><summary className="sport-section-heading">{heading}</summary>{children}</details>:<section className={className} aria-label={name+' fixtures'}><div className="sport-section-heading">{heading}</div>{children}</section>;
}
