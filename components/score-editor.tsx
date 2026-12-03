'use client';
import {useActionState,useState} from 'react';
import {saveScore} from '@/app/admin/score-actions';
import {readSportScore,scoreMode} from '@/lib/sport-score';
export type ScoreFixture={id:string;sport:string;category:string;team_a:string;team_b:string;score_summary:string|null;updated_at:string};
export function ScoreEditor({fixture}:{fixture:ScoreFixture}){
 const [state,action,pending]=useActionState(saveScore,{ok:false,message:''});const saved=readSportScore(fixture.score_summary);const mode=scoreMode(fixture.sport);const [sets,setSets]=useState(saved?.sets.length||1);
 return <form action={action} className="admin-form sport-score-form"><input type="hidden" name="id" value={fixture.id}/><input type="hidden" name="expected_updated_at" value={fixture.updated_at}/>
 <p className="full-field muted">{mode==='sets'?'Enter points for each set or game. Select the confirmed result when the match ends.':mode==='points'?'Update both teams’ scores, then select the confirmed result.':'Select the winner when the event ends. The opponent will be shown as loser.'}</p>
 {mode==='points'&&[fixture.team_a,fixture.team_b].map((name,i)=><label key={i}>{name} · {fixture.sport==='football'?'Goals':'Points'}<input required type="number" inputMode="numeric" min={0} max={999} name={i===0?'a':'b'} defaultValue={(i===0?saved?.a:saved?.b)??0}/></label>)}
 {mode==='sets'&&<fieldset className="full-field score-sets"><legend>Set / game scores</legend><input type="hidden" name="sets" value={sets}/>{Array.from({length:sets},(_,i)=><div className="score-set-row" key={i}><strong>Set {i+1}</strong>{[fixture.team_a,fixture.team_b].map((name,j)=><label key={j}>{name}<input required type="number" inputMode="numeric" min={0} max={999} name={'set'+i+j} defaultValue={saved?.sets[i]?.[j]??0}/></label>)}</div>)}<div className="score-set-actions"><button type="button" className="button outline" disabled={sets>=7||pending} onClick={()=>setSets(sets+1)}>Add set</button><button type="button" className="button outline" disabled={sets<=1||pending} onClick={()=>setSets(sets-1)}>Remove last set</button></div></fieldset>}
 <label className="full-field">Result<select name="outcome" defaultValue={saved?.outcome||'ongoing'}><option value="ongoing">In progress / no result yet</option><option value="a">Winner: {fixture.team_a}</option><option value="b">Winner: {fixture.team_b}</option><option value="draw">Draw / tie</option></select></label>
 <label className="full-field">Score note (optional)<textarea name="note" maxLength={180} defaultValue={saved?.note||''} placeholder="Round, period, timing or result details"/></label>
 {!saved&&fixture.score_summary&&<details className="full-field"><summary>Previous score note</summary><p>{fixture.score_summary}</p></details>}
 <div className="full-field admin-form-actions"><button className="button" disabled={pending} type="submit">{pending?'Updating…':'Update score & result'}</button><p role="status" className={state.ok?'save-success':'save-error'}>{state.message}</p></div></form>;
}
