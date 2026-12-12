import {Suspense} from 'react';
import {FootballMatchdayBanner} from '@/components/football-matchday-banner';
import '@/app/football-strip.css';
import {Schedule} from '@/components/ui';
export const metadata={title:'Official Schedule'};
export default function Page(){return <div className="container page"><div className="page-heading"><span className="eyebrow">05—13 DECEMBER 2026 · ALL DATES IN IST</span><h1>THE GAME<br/><em>PLAN.</em></h1><p>Your week, at a glance. Choose a day, find your game and be part of the action.</p></div><FootballMatchdayBanner/><Suspense fallback={<p>Loading schedule…</p>}><Schedule/></Suspense></div>;}
