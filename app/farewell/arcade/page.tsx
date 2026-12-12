import {Press_Start_2P} from 'next/font/google';
import {ArcadeCountdown} from '@/components/farewell/arcade';
import {farewellData} from '@/lib/farewell';
import {getPublicContent} from '@/lib/supabase/content';
const pixel=Press_Start_2P({weight:'400',subsets:['latin'],display:'swap',variable:'--font-pixel'});
export default async function Page(){const content=await getPublicContent();return <ArcadeCountdown data={farewellData(content.matches)} initialNow={new Date().getTime()} pixel={pixel.variable}/>;}
