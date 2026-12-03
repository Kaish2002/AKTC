'use server';
import {revalidatePath} from 'next/cache';
import {requireScoreEditor} from '@/lib/supabase/admin';
import {scoreSchema} from '@/lib/admin-validation';
import type {SaveState} from './actions';

export async function saveScore(_:SaveState,form:FormData):Promise<SaveState>{
  try{
    const {db}=await requireScoreEditor();
    const score=scoreSchema.parse({id:form.get('id'),score_summary:form.get('score_summary'),expected_updated_at:form.get('expected_updated_at')});
    const {error}=await db.rpc('update_olympia_score',{
      match_id:score.id,new_score:score.score_summary,expected_updated_at:score.expected_updated_at,
    });
    if(error)return {ok:false,message:error.code==='40001'?'This fixture changed since you opened it. Reload before updating its score.':'Score was not saved. Reload and check your editing access.'};
    revalidatePath('/','layout');
    return {ok:true,message:'Score updated on the website.'};
  }catch{
    return {ok:false,message:'Score was not saved. Check your sign-in and use no more than 500 characters.'};
  }
}
