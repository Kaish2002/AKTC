'use client';
import {useEffect,useState} from 'react';
import {Clock3} from 'lucide-react';
const timeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
const dateFormat=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'2-digit',month:'short'});
export function HeroISTClock({initialNow}:{initialNow:number}){const [now,setNow]=useState(initialNow);useEffect(()=>{const tick=()=>setNow(Date.now());const timer=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick);};},[]);return <div className="hero-ist-clock" aria-label="Current time in India"><span className="hero-clock-label"><Clock3 size={13} aria-hidden="true"/> CAMPUS CLOCK</span><div><time dateTime={new Date(now).toISOString()}>{timeFormat.format(new Date(now))}</time><span className="hero-clock-zone">IST</span></div><span className="hero-clock-date">{dateFormat.format(new Date(now)).toUpperCase()}</span></div>;}
