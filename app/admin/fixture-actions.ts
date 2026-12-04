'use server';
import {fixtureStage} from '@/lib/tournament';
import {revalidatePath} from 'next/cache';
import {requireScoreEditor} from '@/lib/supabase/admin';
import {fixtureSchema,confirmedStart} from '@/lib/fixture-validation';
import {datedMatchBucket,indiaDay} from '@/lib/event-days';
import {events} from '@/lib/data';
import type {Match} from '@/lib/content-types';
export type FixtureSaveState={ok:boolean;message:string;href?:string};
export async function createFixture(_:FixtureSaveState,form:FormData):Promise<FixtureSaveState>{
 try{
  const {db}=await requireScoreEditor();
  const f=fixtureSchema.parse({request_id:form.get('request_id'),event_id:form.get('event_id'),team_a:form.get('team_a'),team_b:form.get('team_b'),stage:fixtureStage(form.get('round'),form.get('format'),String(form.get('stage')||'')),starts_at:confirmedStart(form.get('starts_at')),venue:form.get('venue'),practice:form.get('practice')==='on'});
  if(f.practice&&!f.starts_at)f.starts_at=new Date().toISOString();
  const {error}=await db.rpc('create_olympia_fixture_v2',{request_id:f.request_id,event_id:f.event_id,team_a_name:f.team_a,team_b_name:f.team_b,match_stage:f.stage,confirmed_start:f.starts_at,confirmed_venue:f.venue,practice_mode:f.practice});
  if(error&&error.code!=='23505')return {ok:false,message:error.code==='22023'?'For tests, select Test today and today’s India date. Official fixtures must use the published event dates and different team names.':'Fixture was not published. Check your connection and editing access.'};
  const {data:saved,error:readError}=await db.from('olympia_matches').select('*').eq('id',f.request_id).eq('published',true).single();
  if(readError||!saved)return {ok:false,message:'The save could not be confirmed. Refresh the published fixtures list before retrying.'};
  const {data:calendar}=await db.from('olympia_events').select('id,sport,category,start_day,end_day,event_status').eq('published',true);
  const datedEvents=calendar?.map(e=>({id:e.id,sport:e.sport,category:e.category,start:e.start_day,end:e.end_day,status:e.event_status}))||events;
  const bucket=datedMatchBucket(saved as Match,datedEvents,indiaDay(new Date()));
  revalidatePath('/','layout');
  return {ok:true,message:bucket==='live'?'Fixture published under Live for today.':bucket==='upcoming'?'Fixture published under Upcoming for tomorrow. It moves to Live on its event day.':bucket==='completed'?'Fixture published under Completed because its event day has passed.':'Fixture saved. Its event is more than one day away, so it will appear under Upcoming the day before the event.',href:bucket?'/match-centre?tab='+bucket+'#match-'+saved.id:'/admin#fixture-'+saved.id};
 }catch{return {ok:false,message:'Check your sign-in, select an event, enter two different teams, and leave unconfirmed time blank.'};}
}
