import 'server-only';
import {auth} from '@clerk/nextjs/server';
import {isClerkConfigured,isDatabaseConfigured} from '@/lib/config';
import {databaseClient} from './server';
export async function getOrganiser(){
  if(!isClerkConfigured()||!isDatabaseConfigured())return {kind:'unconfigured' as const};
  const session=await auth();
  if(!session.userId)return {kind:'signed-out' as const};
  const db=databaseClient(()=>session.getToken())!;
  const {data,error}=await db.rpc('is_olympia_admin');
  if(error)return {kind:'connection-error' as const,userId:session.userId};
  if(data!==true)return {kind:'forbidden' as const,userId:session.userId};
  return {kind:'admin' as const,userId:session.userId,db};
}
export async function requireOrganiser(){const organiser=await getOrganiser();if(organiser.kind!=='admin')throw new Error('Only approved organisers can make changes.');return organiser;}
