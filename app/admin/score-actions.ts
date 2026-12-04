'use server';
import {revalidatePath} from 'next/cache';
import {requireScoreEditor} from '@/lib/supabase/admin';
import {encodeSportScore,scoreMode} from '@/lib/sport-score';
import {scoreSchema} from '@/lib/admin-validation';
import type {SaveState} from './actions';

export async function saveScore(_:SaveState,form:FormData):Promise<SaveState>{
  try{
    const {db}=await requireScoreEditor();
    const id=String(form.get('id')||'');
    const {data:fixture,error:fixtureError}=await db.from('olympia_matches').select('sport').eq('id',id).eq('published',true).single();
    if(fixtureError||!fixture)throw Error('Fixture unavailable');
    const outcome=form.get('outcome');
    if(outcome!=='ongoing'&&form.get('reverified')!=='on')return {ok:false,message:'Tick I HAVE REVERIFIED THE RESULT before declaring a winner or draw.'};
    const mode=scoreMode(fixture.sport);const count=Number(form.get('sets')||0);
    if(!Number.isInteger(count)||count<0||count>7)throw Error('Invalid sets');
    const number=(key:string)=>{const value=form.get(key);if(typeof value!=='string'||!value.trim())throw Error('Missing score');return Number(value);};
    const summary=encodeSportScore({v:1,a:mode==='points'?number('a'):null,b:mode==='points'?number('b'):null,sets:mode==='sets'?Array.from({length:count},(_,i)=>[number('set'+i+'0'),number('set'+i+'1')]):[],outcome,note:form.get('note'),...(outcome!=='ongoing'?{verified:true,declaredAt:new Date().toISOString()}:{})},fixture.sport);
    const score=scoreSchema.parse({id,score_summary:summary,expected_updated_at:form.get('expected_updated_at')});
    const {error}=await db.rpc('update_olympia_score',{
      match_id:score.id,new_score:score.score_summary,expected_updated_at:score.expected_updated_at,
    });
    if(error)return {ok:false,message:error.code==='40001'?'This fixture changed since you opened it. Reload before updating its score.':'Score was not saved. Reload and check your editing access.'};
    revalidatePath('/','layout');
    return {ok:true,message:outcome==='ongoing'?'Score updated on the website.':'Verified result published on the website.'};
  }catch{
    return {ok:false,message:'Score was not saved. Check your sign-in, both scores, and the result selection.'};
  }
}
