'use server';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {requireScoreEditor} from '@/lib/supabase/admin';
import {membersSchema} from '@/lib/team-rosters';
import type {DeskState} from './desk-actions';
const schema=z.object({id:z.uuid().nullable(),expected:z.string().datetime({offset:true}).nullable(),category:z.enum(['Boys','Girls']),name:z.string().trim().min(1).max(120),members:membersSchema});
export async function saveTeam(_:DeskState,form:FormData):Promise<DeskState>{
 try{const {db}=await requireScoreEditor();const f=schema.parse({id:form.get('id')||null,expected:form.get('expected_updated_at')||null,category:form.get('category'),name:form.get('name'),members:JSON.parse(String(form.get('members')||'[]'))});
 const {error}=await db.rpc('save_olympia_team',{team_id:f.id,team_name:f.name,team_category:f.category,team_members:f.members,expected_updated_at:f.expected});
 if(error)return {ok:false,message:error.code==='40001'?'This team changed. Reload before saving.':error.code==='23505'?'This team already exists. Select it from the list to edit.':'Unable to save the team. Check the names and roles.'};
 revalidatePath('/','layout');return {ok:true,message:'Team members updated.'};
 }catch{return {ok:false,message:'Check the team and members. Use unique names, one captain and one vice-captain.'};}
}
