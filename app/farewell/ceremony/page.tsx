import {ClosingCeremony} from '@/components/farewell/ceremony';
import {farewellData} from '@/lib/farewell';
import {getPublicContent} from '@/lib/supabase/content';
export default async function Page(){const content=await getPublicContent();return <ClosingCeremony data={farewellData(content.matches)}/>;}
