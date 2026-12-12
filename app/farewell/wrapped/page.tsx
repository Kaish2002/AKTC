import {OlympiaWrapped} from '@/components/farewell/wrapped';
import {farewellData} from '@/lib/farewell';
import {getPublicContent} from '@/lib/supabase/content';
export default async function Page(){const content=await getPublicContent();return <OlympiaWrapped data={farewellData(content.matches)}/>;}
