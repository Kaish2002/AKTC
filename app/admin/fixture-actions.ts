'use server';
import {revalidatePath} from 'next/cache';
import {requireScoreEditor} from '@/lib/supabase/admin';
import {fixtureSchema,confirmedStart} from '@/lib/fixture-validation';
import type {SaveState} from './actions';
export async function createFixture(_:SaveState,form:FormData):Promise<SaveState>{
 try{
  const {db}=await requireScoreEditor();
  const f=fixtureSchema.parse({request_id:form.get('request_id'),event_id:form.get('event_id'),team_a:form.get('team_a'),team_b:form.get('team_b'),stage:form.get('stage'),starts_at:confirmedStart(form.get('starts_at')),venue:form.get('venue')});
  const {error}=await db.rpc('create_olympia_fixture',{request_id:f.request_id,event_id:f.event_id,team_a_name:f.team_a,team_b_name:f.team_b,match_stage:f.stage,confirmed_start:f.starts_at,confirmed_venue:f.venue});
  if(error)return {ok:false,message:error.code==='23505'?'This fixture was already submitted. Reload to see it.':error.code==='22023'?'Check the event, different team names, and date within the published event window.':'Fixture was not published. Check your connection and editing access.'};
  revalidatePath('/','layout');return {ok:true,message:'Fixture published. You can now update its score below.'};
 }catch{return {ok:false,message:'Check your sign-in, select an event, enter two different teams, and leave unconfirmed time blank.'};}
}
