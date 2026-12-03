import Link from 'next/link';
import {entryFees,rupees} from '@/lib/fees';
import {sports} from '@/lib/data';
export function EntryFees({slug}:{slug:string}) {
  const fees=entryFees[slug];
  return <section className="entry-fees" aria-labelledby="entry-fees-title">
    <div><span className="eyebrow">YOUR PLACE IN THE GAME</span><h2 id="entry-fees-title">ENTRY FEES<span>.</span></h2><p>All amounts in Indian rupees (INR).</p></div>
    {fees?<dl className="fee-list">{fees.map(f=><div key={f.label}><dt>{f.label}</dt><dd>{rupees(f.amount)}</dd></div>)}</dl>:<p className="fee-pending">Entry fee details have not been announced for this sport.</p>}
    <Link href="/fees" className="fee-link">View all sports’ entry fees</Link>
  </section>;
}
export function FeesDirectory(){return <div className="fees-grid">{sports.filter(s=>entryFees[s.slug]).map(s=><article className="fee-card" key={s.slug}><span className="eyebrow">OLYMPIA 2026</span><h2><Link href={'/sports/'+s.slug}>{s.name}</Link></h2><dl>{entryFees[s.slug].map(f=><div key={f.label}><dt>{f.label}</dt><dd>{rupees(f.amount)}</dd></div>)}</dl><Link className="text-link" href={'/sports/'+s.slug}>Event details</Link></article>)}</div>;}
