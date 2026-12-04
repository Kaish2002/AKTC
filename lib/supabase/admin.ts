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
  if(data===true)return {kind:'admin' as const,userId:session.userId,db};
  const editor=await db.from('olympia_editors').select('display_name').eq('clerk_user_id',session.userId).eq('active',true).maybeSingle();
  if(editor.error)return {kind:'connection-error' as const,userId:session.userId};
  if(!editor.data)return {kind:'forbidden' as const,userId:session.userId};
  return {kind:'editor' as const,userId:session.userId,displayName:String(editor.data.display_name),db};
}
export async function requireOrganiser(){const organiser=await getOrganiser();if(organiser.kind!=='admin')throw new Error('Only approved organisers can make changes.');return organiser;}
export async function requireScoreEditor(){const organiser=await getOrganiser();if(organiser.kind!=='admin'&&organiser.kind!=='editor')throw new Error('Only approved editors or organisers can manage fixtures and scores.');return organiser;}
