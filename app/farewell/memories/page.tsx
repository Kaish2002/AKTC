import {MemoryWall,type Memory} from '@/components/farewell/memory-wall';
import {farewellData} from '@/lib/farewell';
import {getPublicContent} from '@/lib/supabase/content';

// Photos already on the site from the week. Published gallery photos can join this list later.
const photos:Memory[]=[
 {src:'/farewell/tug-champions-2022.jpg',caption:'Tug of war champs · 2022'},
 {src:'/posters/volleyball-champions-2023.jpg',caption:'Volleyball kings · 2023'},
 {src:'/farewell/tug-moments-2022.jpg',caption:'Grip tight, pull hard'},
 {src:'/posters/chess-champion-rahila.jpg',caption:'Checkmate · Rahila'},
 {src:'/posters/carrom-doubles-champions-mantasha-atiya.jpg',caption:'Carrom queens'},
 {src:'/farewell/tug-finalists.jpg',caption:'The final pull'},
 {src:'/posters/olympia-2026-instagram.png',caption:'Where it all began'},
 {src:'/posters/carrom-singles-mantasha-result.jpg',caption:'Mantasha strikes'},
];
export default async function Page(){const content=await getPublicContent();return <MemoryWall data={farewellData(content.matches)} photos={photos}/>;}
