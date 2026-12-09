'use client';
import {ResultVerification} from './result-verification';
import {useMemo,useRef,useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {scoreCricket,stopCricketTakeover} from '@/app/admin/cricket-actions';
import {applyCricket,cricketCommand,cricketResult,inningsScore,oversLabel,type Ball,type CricketState} from '@/lib/cricket';
import type {CricketLineups} from '@/lib/cricket-lineups';
import type {z} from 'zod';
import {CricketScorecard} from './cricket-scorecard';

type SheetKind='none'|'wide'|'noball'|'bye'|'legbye'|'customRuns'|'wicket'|'runout'|'overComplete'|'picker';
type PickerRole='striker'|'nonStriker'|'bowler';

export function CricketEditor({fixture,purpose='full'}:{purpose?:'score'|'result'|'full';fixture:{id:string;team_a:string;team_b:string;stage?:string|null;score_summary:string|null;updated_at:string;cricket_state?:CricketState|null;cricket_lineups?:CricketLineups|null}}){
 const [outcome,setOutcome]=useState<'auto'|'a'|'b'|'draw'>(fixture.cricket_state?.resultOverride?.outcome??'auto');
 const [reason,setReason]=useState(fixture.cricket_state?.resultOverride?.reason??'');
 const saving=useRef(false);
 const feedback=useRef<HTMLParagraphElement>(null);
 const [failed,setFailed]=useState(false);
 const [incomingVersion,setIncomingVersion]=useState(fixture.updated_at);
 const [reverified,setReverified]=useState(false);
 const [state,setState]=useState(fixture.cricket_state??null);
 const [version,setVersion]=useState(fixture.updated_at);
 const [message,setMessage]=useState('');
 const [pending,start]=useTransition();
 const [sheet,setSheet]=useState<SheetKind>('none');
 const [pickerRole,setPickerRole]=useState<PickerRole>('striker');
 const [forcedExtra,setForcedExtra]=useState<Ball['extra']>('none');
 const [dismissalChoice,setDismissalChoice]=useState<'run-out'|'retired-hurt'>('run-out');
 const [runOutBatter,setRunOutBatter]=useState('');
 const [manualName,setManualName]=useState('');
 const [strikerDraft,setStrikerDraft]=useState('');
 const [nonStrikerDraft,setNonStrikerDraft]=useState('');
 const [bowlerDraft,setBowlerDraft]=useState('');
 const [showFullCard,setShowFullCard]=useState(false);
 const router=useRouter();

 if(incomingVersion!==fixture.updated_at){
  setIncomingVersion(fixture.updated_at);
  setOutcome(fixture.cricket_state?.resultOverride?.outcome??'auto');
  setReason(fixture.cricket_state?.resultOverride?.reason??'');
  setState(fixture.cricket_state??null);
  setVersion(fixture.updated_at);
  setReverified(false);
 }

 const innIdx=state?state.innings.length-1:0;
 const score=state?inningsScore(state,innIdx):null;
 const result=state?cricketResult(state):null;
 const autoWinner=result?.automatic==='a'?fixture.team_a:result?.automatic==='b'?fixture.team_b:'Tie';
 const lastBall=state?.innings.at(-1)?.balls.at(-1);
 const bowlerLocked=Boolean(score&&(score.legal%6!==0||lastBall&&(lastBall.extra==='wide'||lastBall.extra==='no-ball')));

 const activeStriker=score?.striker||strikerDraft;
 const activeNonStriker=score?.nonStriker||nonStrikerDraft;
 const activeBowler=(bowlerLocked?score?.overBowler:bowlerDraft||score?.overBowler)||'';

 const battingSide=state?(innIdx===0?state.firstBat:state.firstBat==='a'?'b':'a'):'a';
 const bowlingSide=battingSide==='a'?'b':'a';
 const batTeam=battingSide==='a'?fixture.team_a:fixture.team_b;
 const bowlTeam=bowlingSide==='a'?fixture.team_a:fixture.team_b;

 const battingSquad=useMemo(()=>{
  const base=fixture.cricket_lineups?.[battingSide]?.map(m=>m.name)??[];
  const seen=new Set(base);
  for(const r of score?.batting??[])if(!seen.has(r.name)){seen.add(r.name);base.push(r.name);}
  return base;
 },[fixture.cricket_lineups,battingSide,score?.batting]);

 const bowlingSquad=useMemo(()=>{
  const base=fixture.cricket_lineups?.[bowlingSide]?.map(m=>m.name)??[];
  const seen=new Set(base);
  for(const r of score?.bowling??[])if(!seen.has(r.name)){seen.add(r.name);base.push(r.name);}
  return base;
 },[fixture.cricket_lineups,bowlingSide,score?.bowling]);

 function report(msg:string,error:boolean){
  setMessage(msg);setFailed(error);
  if(error)requestAnimationFrame(()=>feedback.current?.focus());
 }

 function save(command:z.infer<typeof cricketCommand>,onSuccess?:(nextState:CricketState)=>void){
  if(saving.current||pending)return;
  const parsed=cricketCommand.safeParse(command);
  if(!parsed.success){report('Check the player names and delivery values. Each player needs a name.',true);return;}
  try{applyCricket(state,parsed.data,fixture.score_summary);}catch(error){report(error instanceof Error?error.message:'Check this delivery.',true);return;}
  saving.current=true;setMessage('Saving…');setFailed(false);
  start(async()=>{
   try{
    const res=await scoreCricket({id:fixture.id,expected:version,command:parsed.data,reverified});
    report(res.message,!res.ok);
    if(res.ok&&res.state&&res.updatedAt){
     setState(res.state);setVersion(res.updatedAt);setReverified(false);
     if(onSuccess)onSuccess(res.state);
     router.refresh();
    }
   }catch{report('Could not confirm this save. Reload the scorecard and check the last delivery before trying again.',true);}
   finally{saving.current=false;}
  });
 }

 function recordBall(runs:number,extra:Ball['extra']='none',dismissal:Ball['dismissal']='none',outBatter=''){
  if(!activeStriker||!activeNonStriker){
   setPickerRole(!activeStriker?'striker':'nonStriker');setSheet('picker');return;
  }
  if(!activeBowler){
   setPickerRole('bowler');setSheet('picker');return;
  }
  setSheet('none');
  save({type:'ball',ball:{striker:activeStriker,nonStriker:activeNonStriker,bowler:activeBowler,runs,extra,dismissal,outBatter}},next=>{
   const ns=inningsScore(next,next.innings.length-1);
   if(ns.striker)setStrikerDraft(ns.striker);else setStrikerDraft('');
   if(ns.nonStriker)setNonStrikerDraft(ns.nonStriker);else setNonStrikerDraft('');
   if(!ns.ended&&dismissal!=='none'){
    setPickerRole(!ns.striker?'striker':'nonStriker');setSheet('picker');
   }else if(!ns.ended&&extra!=='wide'&&extra!=='no-ball'&&ns.legal>0&&ns.legal%6===0){
    setSheet('overComplete');
   }
  });
 }

 function openPicker(role:PickerRole){
  if(role==='bowler'&&bowlerLocked){
   report('Finish the current over before changing the bowler.',true);return;
  }
  setPickerRole(role);setManualName('');setSheet('picker');
 }

 function pickPlayer(name:string){
  const clean=name.trim();
  if(!clean)return;
  if(pickerRole==='striker')setStrikerDraft(clean);
  else if(pickerRole==='nonStriker')setNonStrikerDraft(clean);
  else setBowlerDraft(clean);
  setSheet('none');
 }

 function swapStrike(){
  if(pending||saving.current||!activeStriker||!activeNonStriker)return;
  save({type:'swap-strike',striker:activeNonStriker,nonStriker:activeStriker},()=>{setStrikerDraft(activeNonStriker);setNonStrikerDraft(activeStriker);});
 }
 const canUndo=Boolean(state&&(state.innings.length>1||state.innings[0].balls.length||state.innings[0].strikeSwaps?.length));
 const saveFeedback=<p ref={feedback} tabIndex={-1} role={failed?'alert':'status'} className={'cricket-save-message '+(failed?'save-error':'save-success')}>{message}</p>;

 if(!state){
  return <div className="cricket-editor">
   {purpose==='result'?<p className="notice">Finish the scorecard in Start Live before declaring the result.</p>:<>
    <p>Set up ball-by-ball scoring. Existing text is preserved as a legacy note; it is not converted into invented player statistics.</p>
    {fixture.score_summary&&<blockquote>{fixture.score_summary}</blockquote>}
    <form className="admin-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);save({type:'setup',overs:Number(f.get('overs')),players:Number(f.get('players')),firstBat:f.get('firstBat') as 'a'|'b'});}}>
     <label>Overs per side<input name="overs" type="number" min={1} max={50} defaultValue={fixture.stage?.includes('2 overs')?2:16} required/></label>
     <label>Players per side<input name="players" type="number" min={2} max={15} defaultValue={11} required/></label>
     <label>Batting first<select name="firstBat"><option value="a">{fixture.team_a}</option><option value="b">{fixture.team_b}</option></select></label>
     <button className="button" disabled={pending}>Start scorecard</button>
    </form>
   </>}
   {saveFeedback}
  </div>;
 }

 const curOverIndex=Math.floor(score!.legal/6);
 const curBalls=state.innings[innIdx].balls;
 const legalInCurOver=score!.legal%6;
 const overStartIdx=Math.max(0,curBalls.length-legalInCurOver-(lastBall&&(lastBall.extra==='wide'||lastBall.extra==='no-ball')?1:0));
 const recentOverBalls=curBalls.slice(Math.max(0,curBalls.length-6));
 const sRow=score!.batting.find(r=>r.name===activeStriker);
 const nsRow=score!.batting.find(r=>r.name===activeNonStriker);
 const bRow=score!.bowling.find(r=>r.name===activeBowler);
 const crr=score!.legal?(score!.total*6/score!.legal).toFixed(2):'0.00';
 const remaining=Math.max(0,state.overs*6-score!.legal);
 const needed=score!.target===null?null:Math.max(0,score!.target-score!.total);

 return <div className="cricket-editor">
  {purpose!=='result'&&!score!.ended&&<div className="ch-scorer-shell">
   <div className="ch-scorer-hero">
    <div className="ch-scorer-top">
     <strong>{batTeam}</strong>
     <span className={'ch-sync-pill '+(pending?'is-saving':'')}>{pending?'Saving…':'Synced'}</span>
    </div>
    <div className="ch-scorer-score">
     <b>{score!.total}/{score!.wickets}</b>
     <span>({oversLabel(score!.legal)}/{state.overs})</span>
    </div>
    <div className="ch-scorer-meta">
     {score!.target!==null?<span>Target {score!.target} · Need {needed} from {remaining} balls</span>:<span>CRR: {crr}</span>}
    </div>
   </div>

   <div className="ch-crease-grid">
    <button type="button" className="ch-batter-btn is-striker" onClick={()=>openPicker('striker')}>
     <span className="ch-batter-name">★ {activeStriker||'Select Striker'}</span>
     <span className="ch-batter-stat">{sRow?`${sRow.runs}(${sRow.balls})`:'0(0)'} <u>Replace</u></span>
    </button>
    <button type="button" className="ch-batter-btn" onClick={()=>openPicker('nonStriker')}>
     <span className="ch-batter-name">{activeNonStriker||'Select Non-Striker'}</span>
     <span className="ch-batter-stat">{nsRow?`${nsRow.runs}(${nsRow.balls})`:'0(0)'} <u>Replace</u></span>
    </button>
   </div>

   <button type="button" className="button outline" disabled={pending||!activeStriker||!activeNonStriker} onClick={swapStrike}>Swap strike</button>

   <div className="ch-bowler-bar">
    <button type="button" className="ch-bowler-pick" onClick={()=>openPicker('bowler')} disabled={bowlerLocked}>
     <span className="ch-ball-dot" aria-hidden="true"/>
     <strong>{activeBowler||'Select Bowler'}</strong>
     {!bowlerLocked&&<span className="ch-change-tag">Change</span>}
    </button>
    <span className="ch-bowler-figs">{bRow?`${oversLabel(bRow.balls)}-${bRow.maidens}-${bRow.runs}-${bRow.wickets}`:'0.0-0-0-0'}</span>
   </div>

   <div className="ch-timeline" aria-label="Recent deliveries">
    <span className="ch-ov-tag">Ov {curOverIndex+1}</span>
    {recentOverBalls.map((b,i)=><span key={overStartIdx+i} className={'ch-ball '+(b.dismissal==='retired-hurt'?'is-retired':b.dismissal!=='none'?'is-wicket':(b.extra==='none'||b.extra==='no-ball')&&b.runs===6?'is-six':(b.extra==='none'||b.extra==='no-ball')&&b.runs===4?'is-four':b.extra!=='none'?'is-extra':b.runs===0?'is-dot':'')}>{b.dismissal==='retired-hurt'?'RH':b.dismissal!=='none'?'W':b.extra==='wide'?'Wd'+(b.runs?`+${b.runs}`:''):b.extra==='no-ball'?'Nb'+(b.runs?`+${b.runs}`:''):b.extra==='bye'?b.runs+'b':b.extra==='leg-bye'?b.runs+'lb':b.runs}</span>)}
   </div>

   <div className="ch-keypad" role="group" aria-label="Cricket scoring keypad">
    <button type="button" disabled={pending} onClick={()=>recordBall(0)}>0</button>
    <button type="button" disabled={pending} onClick={()=>recordBall(1)}>1</button>
    <button type="button" disabled={pending} onClick={()=>recordBall(2)}>2</button>
    <button type="button" className="is-undo" disabled={pending||!canUndo} onClick={()=>save({type:'undo'})}>UNDO</button>

    <button type="button" disabled={pending} onClick={()=>recordBall(3)}>3</button>
    <button type="button" disabled={pending} onClick={()=>recordBall(4)}>4<small>Four</small></button>
    <button type="button" disabled={pending} onClick={()=>recordBall(6)}>6<small>Six</small></button>
    <button type="button" disabled={pending} onClick={()=>setSheet('customRuns')}>5, 7</button>

    <button type="button" disabled={pending} onClick={()=>{setForcedExtra('wide');setSheet('wide');}}>WD</button>
    <button type="button" disabled={pending} onClick={()=>{setForcedExtra('no-ball');setSheet('noball');}}>NB</button>
    <button type="button" disabled={pending} onClick={()=>{setForcedExtra('bye');setSheet('bye');}}>BYE</button>
    <div className="ch-split-key">
     <button type="button" className="is-out" disabled={pending} onClick={()=>{setForcedExtra('none');setSheet('wicket');}}>OUT</button>
     <button type="button" disabled={pending} onClick={()=>{setForcedExtra('leg-bye');setSheet('legbye');}}>LB</button>
    </div>
   </div>

   <div className="ch-feedback-bar">{saveFeedback}</div>

   {sheet!=='none'&&<div className="ch-sheet-backdrop" role="dialog" aria-modal="true" onClick={()=>setSheet('none')}>
    <div className="ch-sheet" onClick={e=>e.stopPropagation()}>
     <div className="ch-sheet-head">
      <strong>{sheet==='wide'?'Wide Ball (+1)':sheet==='noball'?'No-Ball (+1)':sheet==='bye'?'Byes':sheet==='legbye'?'Leg Byes':sheet==='customRuns'?'More Runs':sheet==='wicket'?'Select Dismissal':sheet==='runout'? (dismissalChoice==='retired-hurt'?'Retired Hurt':'Run Out'):sheet==='overComplete'?'Over Complete':`Select ${pickerRole==='bowler'?'Bowler':pickerRole==='striker'?'Striker':'Non-Striker'}`}</strong>
      <button type="button" onClick={()=>setSheet('none')} aria-label="Close">✕</button>
     </div>

     {sheet==='wide'&&<div className="ch-sheet-grid">
      {[0,1,2,3,4].map(r=><button key={r} type="button" onClick={()=>recordBall(r,'wide')}>WD{r?` + ${r}`:''}</button>)}
      <button type="button" className="is-danger" onClick={()=>{setForcedExtra('wide');setSheet('wicket');}}>WD + OUT</button>
     </div>}

     {sheet==='noball'&&<div className="ch-sheet-grid">
      {[0,1,2,3,4,6].map(r=><button key={r} type="button" onClick={()=>recordBall(r,'no-ball')}>NB{r?` + ${r}`:''}</button>)}
      <button type="button" className="is-danger" onClick={()=>{setForcedExtra('no-ball');setSheet('wicket');}}>NB + Run Out</button>
     </div>}

     {(sheet==='bye'||sheet==='legbye')&&<div className="ch-sheet-grid">
      {[1,2,3,4].map(r=><button key={r} type="button" onClick={()=>recordBall(r,sheet==='bye'?'bye':'leg-bye')}>{r}</button>)}
      <button type="button" className="is-danger" onClick={()=>{setForcedExtra(sheet==='bye'?'bye':'leg-bye');setSheet('wicket');}}>+ Run Out</button>
     </div>}

     {sheet==='customRuns'&&<div className="ch-sheet-grid">
      {[5,7].map(r=><button key={r} type="button" onClick={()=>recordBall(r,'none')}>{r} runs</button>)}
     </div>}

     {sheet==='wicket'&&<div className="ch-sheet-grid">
      {(forcedExtra==='wide'?[['stumped','Stumped'],['run-out','Run Out'],['hit-wicket','Hit Wicket']]:forcedExtra==='no-ball'||forcedExtra==='bye'||forcedExtra==='leg-bye'?[['run-out','Run Out']]:[['bowled','Bowled'],['caught','Caught'],['lbw','LBW'],['stumped','Stumped'],['hit-wicket','Hit Wicket'],['run-out','Run Out'],['retired-hurt','Retired Hurt']]).map(([val,label])=><button key={val} type="button" className={val==='retired-hurt'?'':'is-danger'} onClick={()=>{
       if(val==='run-out'||val==='retired-hurt'){setDismissalChoice(val as 'run-out'|'retired-hurt');setRunOutBatter(activeStriker);setSheet('runout');}
       else recordBall(0,forcedExtra,val as Ball['dismissal']);
      }}>{label}</button>)}
     </div>}

     {sheet==='runout'&&<div className="ch-sheet-stack">
      <div className="ch-sheet-grid">
       {[activeStriker,activeNonStriker].filter(Boolean).map(n=><button key={n} type="button" className={runOutBatter===n?'is-selected':''} onClick={()=>setRunOutBatter(n)}>{n}</button>)}
      </div>
      {dismissalChoice==='retired-hurt'?<button type="button" className="is-primary" onClick={()=>recordBall(0,forcedExtra,'retired-hurt',runOutBatter||activeStriker)}>Confirm Retired Hurt</button>:<div className="ch-sheet-grid">
       {[0,1,2,3].map(r=><button key={r} type="button" className="is-danger" onClick={()=>recordBall(r,forcedExtra,'run-out',runOutBatter||activeStriker)}>{r} run{r===1?'':'s'} + Out</button>)}
      </div>}
     </div>}

     {sheet==='overComplete'&&<div className="ch-sheet-stack">
      <p>End of over {curOverIndex} · Score: <strong>{score!.total}/{score!.wickets}</strong></p>
      <button type="button" className="is-primary" onClick={()=>{setPickerRole('bowler');setSheet('picker');}}>Start next over · Select bowler</button>
      <button type="button" onClick={()=>setSheet('none')}>Continue this over</button>
     </div>}

     {sheet==='picker'&&<div className="ch-sheet-stack">
      {!fixture.cricket_lineups?.[pickerRole==='bowler'?bowlingSide:battingSide]?.length&&<form className="ch-add-player" onSubmit={e=>{e.preventDefault();pickPlayer(manualName);}}>
       <input value={manualName} onChange={e=>setManualName(e.target.value)} maxLength={80} placeholder="Type or add player name"/>
       <button type="submit" className="is-primary">Use</button>
      </form>}
      <label>{pickerRole==='bowler'?bowlTeam+' · Bowler':batTeam+' · '+(pickerRole==='striker'?'Striker':'Non-striker')}
      <select aria-label={pickerRole==='bowler'?bowlTeam+' bowler':batTeam+' '+pickerRole} value="" disabled={pending} onChange={e=>pickPlayer(e.target.value)}>
       <option value="">Choose a player</option>
       {(pickerRole==='bowler'?bowlingSquad:battingSquad).map(n=>{
        const out=pickerRole!=='bowler'&&Boolean(score?.batting.find(b=>b.name===n)?.dismissal);
        const other=pickerRole==='striker'?activeNonStriker:pickerRole==='nonStriker'?activeStriker:'';
        const disabled=out||n===other;
        const opposite=fixture.cricket_lineups?.[pickerRole==='bowler'?battingSide:bowlingSide]??[];const shared=opposite.some(p=>p.name.toLowerCase()===n.toLowerCase());
        return <option key={n} value={n} disabled={disabled}>{n}{shared?' ('+(pickerRole==='bowler'?bowlTeam:batTeam)+')':''}{out?' (Out)':n===other?' (Other end)':''}</option>;
       })}
      </select></label>
     </div>}
    </div>
   </div>}
  </div>}

  {(purpose==='result'||score!.ended)&&saveFeedback}

  {purpose!=='result'&&<div className="notice-actions">
   {score!.ended&&state.innings.length===1&&<button className="button" disabled={pending} onClick={()=>save({type:'next'})}>Start second innings</button>}
   <button type="button" className="button outline" onClick={()=>setShowFullCard(v=>!v)}>{showFullCard?'Hide full scorecard':'View full scorecard'}</button>
   <button className="button outline" disabled={pending||!canUndo} onClick={()=>{if(window.confirm('Undo the last delivery, strike change or innings start?'))save({type:'undo'});}}>Undo last action</button>
  </div>}

  {(showFullCard||purpose==='result'||score!.ended)&&<CricketScorecard editor state={state} teamA={fixture.team_a} teamB={fixture.team_b}/>}

  {purpose!=='score'&&state.innings.length===2&&score!.ended&&<section className="cricket-result-confirmation admin-form">
   <p className="notice full-field">Automatic result: <strong>{autoWinner}{result?.automatic==='draw'?'':' wins'}</strong> · calculated from both completed innings.</p>
   <label>Result to declare<select value={outcome} disabled={pending} onChange={e=>{setOutcome(e.target.value as typeof outcome);setReverified(false);}}>
    <option value="auto">Automatic: {autoWinner}</option>
    <option value="a">{fixture.team_a} wins · officials’ correction</option>
    <option value="b">{fixture.team_b} wins · officials’ correction</option>
    <option value="draw">Tie · officials’ correction</option>
   </select></label>
   {outcome!=='auto'&&<label>Reason for correction<input value={reason} maxLength={180} minLength={3} required disabled={pending} onChange={e=>{setReason(e.target.value);setReverified(false);}} placeholder="Confirmed decision from match officials"/></label>}
   <ResultVerification checked={reverified} onChange={setReverified} disabled={pending}/>
   <button className="button" disabled={pending||!reverified} onClick={()=>save({type:'verify',outcome,reason})}>{state.verified?'Reconfirm verified result':'Declare verified result'}</button>
   {state.verified&&!state.hideTakeover&&<button type="button" className="button outline" disabled={pending} onClick={()=>{start(async()=>{const res=await stopCricketTakeover(fixture.id,version);report(res.message,!res.ok);if(res.ok&&res.state&&res.updatedAt){setState(res.state);setVersion(res.updatedAt);router.refresh();}});}}>Stop Victory Takeover (Return site to normal)</button>}
  </section>}

  <details><summary>Previous score text</summary><p>{state.legacySummary||'No previous text score.'}</p></details>
 </div>;
}
