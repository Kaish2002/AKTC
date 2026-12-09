'use server';
import {revalidatePath} from 'next/cache';
import {z} from 'zod';
import {requireScoreEditor} from '@/lib/supabase/admin';
import {applyCricket,cricketCommand,cricketSchema,cricketSummary,type CricketState} from '@/lib/cricket';
export async function scoreCricket(input:unknown):Promise<{ok:boolean;message:string;state?:CricketState;updatedAt?:string}>{
 try{
  const request=z.object({id:z.uuid(),expected:z.string().datetime({offset:true}),command:cricketCommand,reverified:z.boolean().optional()}).strict().parse(input);
  const {db}=await requireScoreEditor();
  const {data:match,error}=await db.from('olympia_matches').select('id,sport,team_a,team_b,score_summary,cricket_state,updated_at').eq('id',request.id).eq('published',true).single();
  if(error||!match||match.sport!=='cricket')return {ok:false,message:'Published cricket fixture not available.'};
  // The RPC performs the atomic version check in PostgreSQL, preserving microseconds
  // and accepting equivalent timestamp offsets/JSON representations.
  if(request.command.type==='verify'&&request.reverified!==true)return {ok:false,message:'Tick I HAVE REVERIFIED THE RESULT before declaring the result.'};
  const state=applyCricket(match.cricket_state?cricketSchema.parse(match.cricket_state):null,request.command,match.score_summary);
  if(request.command.type==='verify')state.declaredAt=new Date().toISOString();
  const {data:updatedAt,error:saveError}=await db.rpc('update_olympia_cricket',{match_id:request.id,new_state:state,new_summary:cricketSummary(state,match.team_a,match.team_b),expected_updated_at:request.expected});
  if(saveError)return {ok:false,message:saveError.code==='40001'?'Match changed. Reload before scoring.':'Score was not saved. Check your connection and try again.'};
  if(typeof updatedAt!=='string'||!z.string().datetime({offset:true}).safeParse(updatedAt).success)return {ok:false,message:'Could not confirm the saved score. Reload and check the last delivery before trying again.'};
  revalidatePath('/','layout');return {ok:true,message:request.command.type==='undo'?'Last action undone.':request.command.type==='swap-strike'?'Strike swapped.':'Score saved.',state,updatedAt:String(updatedAt)};
 }catch(error){return {ok:false,message:error instanceof Error&&error.name!=='ZodError'?error.message:'Check player names and delivery values.'};}
}
