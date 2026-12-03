'use client';
import {useRef,useState} from 'react';
import Image from 'next/image';
import {X} from 'lucide-react';
import {sports} from '@/lib/data';
import {usePublicContent} from './event-provider';
import {Empty} from './ui';
export function PublishedNotices({compact=false}:{compact?:boolean}){
 const {announcements}=usePublicContent();const list=compact?announcements.slice(0,3):announcements;
 return list.length?<div className="published-notices">{list.map(n=><article className="notice" key={n.id}><span className="eyebrow">{n.pinned?'PINNED · ':''}<time dateTime={n.published_at}>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium'}).format(new Date(n.published_at))}</time></span><h2>{n.title}</h2><p className="notice-body">{n.body}</p></article>)}</div>:null;
}
export function PublishedResults({champions=false}:{champions?:boolean}){
 const {results}=usePublicContent();const [category,setCategory]=useState('All');const [sport,setSport]=useState('All');
 const list=results.filter(r=>(category==='All'||r.category===category)&&(sport==='All'||r.sport===sport));
 return <><div className="directory-tools"><div className="chips">{['All','Boys','Girls'].map(c=><button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c==='All'?'All results':c+'’ games'}</button>)}</div><label className="public-select">Sport<select value={sport} onChange={e=>setSport(e.target.value)}><option value="All">All sports</option>{sports.map(s=><option key={s.slug} value={s.slug}>{s.name}</option>)}</select></label></div>{list.length?<div className="results-grid">{list.map(r=><article className="winner-card" key={r.id}><span className="eyebrow">{sports.find(s=>s.slug===r.sport)?.name} · {r.category}’ games</span><h2>{r.title}</h2><span className="eyebrow">WINNER</span><h3>{r.winner}</h3>{r.runner_up&&<p>Runner-up · {r.runner_up}</p>}{r.summary&&<p className="notice-body">{r.summary}</p>}</article>)}</div>:<Empty title={champions?'Champions in the making.':'No results in this view yet.'} description="Only official results published by the organisers appear here."/>}</>;
}
export function PublishedGallery(){
 const {gallery}=usePublicContent();const [category,setCategory]=useState('All');const [sport,setSport]=useState('All');const [day,setDay]=useState('All');const [selected,setSelected]=useState<string|null>(null);const dialog=useRef<HTMLDialogElement>(null);
 const list=gallery.filter(p=>(category==='All'||p.category===category)&&(sport==='All'||p.sport===sport)&&(day==='All'||p.event_day===Number(day)));const photo=gallery.find(p=>p.id===selected);
 return <><div className="directory-tools"><div className="chips">{['All','Boys','Girls'].map(c=><button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c==='All'?'All photos':c+'’ games'}</button>)}</div><div className="selects"><label>Sport<select value={sport} onChange={e=>setSport(e.target.value)}><option value="All">All sports</option>{sports.map(s=><option key={s.slug} value={s.slug}>{s.name}</option>)}</select></label><label>Day<select value={day} onChange={e=>setDay(e.target.value)}><option value="All">All days</option>{Array.from({length:9},(_,i)=><option key={i} value={String(i+5)}>{i+5} December</option>)}</select></label></div></div>{list.length?<div className="gallery-grid">{list.map(p=><button className="gallery-item" key={p.id} onClick={()=>{setSelected(p.id);dialog.current?.showModal();}}><Image src={'/api/gallery/'+p.id} alt={p.caption} width={800} height={600} unoptimized loading="lazy"/><span>{p.caption}</span></button>)}</div>:<Empty title="The best moments are still ahead." description="Official event photography will appear here once published. Try another filter if photographs are available."/>}<dialog ref={dialog} className="photo-lightbox" aria-label="Photo viewer"><button className="lightbox-close" aria-label="Close photo" onClick={()=>dialog.current?.close()}><X/></button>{photo&&<figure><Image src={'/api/gallery/'+photo.id} alt={photo.caption} width={1600} height={1200} unoptimized/><figcaption>{photo.caption}</figcaption></figure>}</dialog></>;
}
