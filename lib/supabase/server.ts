import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {isDatabaseConfigured} from '@/lib/config';
export function databaseClient(accessToken?:()=>Promise<string|null>){
  if(!isDatabaseConfigured())return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    ...(accessToken?{accessToken}:{}),
    global:{fetch:(input,init)=>fetch(input,{...init,cache:'no-store',signal:init?.signal??AbortSignal.timeout(10000)})},
  });
}
