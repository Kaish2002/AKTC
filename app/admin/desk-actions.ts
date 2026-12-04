'use server';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {requireScoreEditor} from '@/lib/supabase/admin';
import {confirmedStart} from '@/lib/fixture-validation';
const identity=z.object({id:z.uuid(),expected:z.string().datetime({offset:true})});
const details=identity.extend({event_id:z.string().regex(/^[a-zA-Z0-9-]{1,80}$/),team_a:z.string().trim().min(1).max(120),team_b:z.string().trim().min(1).max(120),stage:z.string().trim().max(120),starts_at:z.string().datetime({offset:true}).nullable(),venue:z.string().trim().max(180),reset:z.boolean()}).refine(f=>f.team_a.toLowerCase()!==f.team_b.toLowerCase(),'Choose different teams.');
export type DeskState={ok:boolean;message:string};
function failure(error:{code?:string}|null){return {ok:false,message:error?.code==='40001'?'This fixture changed. Reload before saving.':'Unable to save. Check the selected event, date and details, then try again.'};}
export async function editFixture(_:DeskState,form:FormData):Promise<DeskState>{
 try{const {db}=await requireScoreEditor();const f=details.parse({id:form.get('id'),expected:form.get('expected_updated_at'),event_id:form.get('event_id'),team_a:form.get('team_a'),team_b:form.get('team_b'),stage:form.get('stage'),starts_at:confirmedStart(form.get('starts_at')),venue:form.get('venue'),reset:form.get('reset_scoring')==='on'});
 const {error}=await db.rpc('edit_olympia_fixture',{match_id:f.id,event_id:f.event_id,team_a_name:f.team_a,team_b_name:f.team_b,match_stage:f.stage,confirmed_start:f.starts_at,confirmed_venue:f.venue,expected_updated_at:f.expected,allow_score_reset:f.reset});if(error)return failure(error);revalidatePath('/','layout');return {ok:true,message:'Fixture details updated.'};}catch{return failure(null);}
}
export async function manageFixture(_:DeskState,form:FormData):Promise<DeskState>{
 try{const {db}=await requireScoreEditor();const f=identity.extend({operation:z.enum(['undo_result','remove'])}).parse({id:form.get('id'),expected:form.get('expected_updated_at'),operation:form.get('operation')});const {error}=await db.rpc('manage_olympia_fixture',{match_id:f.id,operation:f.operation,expected_updated_at:f.expected});if(error)return failure(error);revalidatePath('/','layout');return {ok:true,message:f.operation==='remove'?'Fixture and its linked result removed from public pages.':'Result undone. Recorded scores have been kept.'};}catch{return failure(null);}
}
