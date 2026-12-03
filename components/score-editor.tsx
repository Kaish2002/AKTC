'use client';
import {useActionState} from 'react';
import {saveScore} from '@/app/admin/score-actions';
export type ScoreFixture={id:string;sport:string;category:string;team_a:string;team_b:string;score_summary:string|null;updated_at:string};
export function ScoreEditor({fixture}:{fixture:ScoreFixture}){
  const [state,action,pending]=useActionState(saveScore,{ok:false,message:''});
  return <form action={action} className="admin-form">
    <input type="hidden" name="id" value={fixture.id}/>
    <input type="hidden" name="expected_updated_at" value={fixture.updated_at}/>
    <label className="full-field">Official score<textarea name="score_summary" aria-label={'Score for '+fixture.team_a+' vs '+fixture.team_b} maxLength={500} defaultValue={fixture.score_summary||''}/></label>
    <div className="full-field admin-form-actions"><button className="button" disabled={pending} type="submit">{pending?'Updating…':'Update score'}</button><p role="status" className={state.ok?'save-success':'save-error'}>{state.message}</p></div>
  </form>;
}
