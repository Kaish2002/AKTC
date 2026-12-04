'use server';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {requireScoreEditor} from '@/lib/supabase/admin';
const command=z.object({id:z.uuid(),expected:z.string().datetime({offset:true}),status:z.enum(['live','upcoming'])});
export async function changeLiveStatus(_: {ok:boolean;message:string},form:FormData){
 try{const value=command.parse({id:form.get('id'),expected:form.get('expected_updated_at'),status:form.get('status')});const {db}=await requireScoreEditor();const {error}=await db.rpc('set_olympia_match_live',{match_id:value.id,new_status:value.status,expected_updated_at:value.expected});if(error)return {ok:false,message:error.code==='40001'?'This match changed. Reload before trying again.':error.code==='22023'?"Only today's fixtures can start live. Undo a declared result before changing coverage.":'Unable to change coverage. Check your access and try again.'};revalidatePath('/','layout');return {ok:true,message:value.status==='live'?'Match is now Live and removed from Upcoming.':'Match returned to Upcoming. Scores have been kept.'};}catch{return {ok:false,message:'Unable to update coverage. Check your sign-in and reload the match.'};}
}
