import {Suspense} from 'react';
import {SportsDirectory} from '@/components/ui';
export const metadata={title:'Explore Sports'};
export default function Page(){return <div className="container page"><div className="page-heading"><span className="eyebrow">16 SPORTS. ONE SPORTING SPIRIT.</span><h1>FIND YOUR<br/><em>ARENA.</em></h1><p>From the pitch to the chessboard. Discover the games of Olympia 2026.</p></div><Suspense fallback={<p>Loading sports…</p>}><SportsDirectory/></Suspense></div>;}
