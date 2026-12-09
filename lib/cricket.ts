import {z} from 'zod';
const count=z.number().int().min(0);
export const cricketSnapshotSchema=z.object({
 total:count,wickets:count,legal:count,striker:z.string().nullable(),nonStriker:z.string().nullable(),overBowler:z.string(),
 batting:z.array(z.object({name:z.string(),runs:count,balls:count,fours:count,sixes:count,dismissal:z.string()}).strict()),
 bowling:z.array(z.object({name:z.string(),balls:count,runs:count,wickets:count,maidens:count}).strict()),
 extras:z.object({wide:count,'no-ball':count,bye:count,'leg-bye':count}).strict(),
 fall:z.array(z.object({score:z.string(),name:z.string(),over:z.string()}).strict()),
 yetToBat:z.array(z.string()).optional(),asOf:z.string(),
}).strict().refine(s=>s.batting.reduce((n,b)=>n+b.runs,0)+Object.values(s.extras).reduce((a,b)=>a+b,0)===s.total,'Batting and extras must match the total.').refine(s=>s.bowling.reduce((n,b)=>n+b.balls,0)===s.legal,'Bowling overs must match the innings.').refine(s=>s.fall.length===s.wickets,'Fall of wickets must match wickets.');
const name=z.string().trim().min(1).max(80);
export const ballSchema=z.object({striker:name,nonStriker:name,bowler:name,runs:z.number().int().min(0).max(6),extra:z.enum(['none','wide','no-ball','bye','leg-bye']),dismissal:z.enum(['none','bowled','caught','lbw','stumped','hit-wicket','run-out','retired-hurt']),outBatter:z.string().max(80).default('')}).strict();
export type Ball=z.infer<typeof ballSchema>;
export const cricketSchema=z.object({version:z.literal(1),verified:z.boolean().optional(),resultOverride:z.object({outcome:z.enum(['a','b','draw']),reason:z.string().trim().min(3).max(180)}).strict().optional(),declaredAt:z.string().datetime({offset:true}).optional(),overs:z.number().int().min(1).max(50),players:z.number().int().min(2).max(15),firstBat:z.enum(['a','b']),legacySummary:z.string().max(500).nullable(),innings:z.array(z.object({snapshot:cricketSnapshotSchema.optional(),strikeSwaps:z.array(z.object({after:count,striker:name,nonStriker:name}).strict()).max(1500).optional(),balls:z.array(ballSchema).max(1500)}).strict()).min(1).max(2)}).strict();
export type CricketState=z.infer<typeof cricketSchema>;
export const cricketCommand=z.discriminatedUnion('type',[
 z.object({type:z.literal('setup'),overs:z.number().int().min(1).max(50),players:z.number().int().min(2).max(15),firstBat:z.enum(['a','b'])}).strict(),
 z.object({type:z.literal('verify'),outcome:z.enum(['auto','a','b','draw']).optional(),reason:z.string().trim().max(180).optional()}).strict(),z.object({type:z.literal('ball'),ball:ballSchema}).strict(),z.object({type:z.literal('swap-strike'),striker:name,nonStriker:name}).strict(),z.object({type:z.literal('undo')}).strict(),z.object({type:z.literal('next')}).strict(),
]);
export type BattingRow={name:string;runs:number;balls:number;fours:number;sixes:number;dismissal:string};
export type BowlingRow={name:string;balls:number;runs:number;wickets:number;maidens:number};
export const oversLabel=(balls:number)=>Math.floor(balls/6)+'.'+balls%6;
export type InningsScore={total:number;wickets:number;legal:number;striker:string|null;nonStriker:string|null;overBowler:string;batting:BattingRow[];bowling:BowlingRow[];extras:Record<'wide'|'no-ball'|'bye'|'leg-bye',number>;fall:{score:string;name:string;over:string}[];target:number|null;ended:boolean};
export function inningsScore(state:CricketState,index:number):InningsScore{
 const snapshot=state.innings[index].snapshot;
 const batting:Record<string,BattingRow>=Object.create(null);const bowling:Record<string,BowlingRow>=Object.create(null);let total=0,wickets=0,legal=0;let striker:string|null=null,nonStriker:string|null=null;let overBowler='';const importedOver=snapshot&&snapshot.legal%6?Math.floor(snapshot.legal/6):null;const overRuns:Record<string,{runs:number;balls:number;name:string}>={};const extras={wide:0,'no-ball':0,bye:0,'leg-bye':0};const fall:{score:string;name:string;over:string}[]=[];
 if(snapshot){
  total=snapshot.total;wickets=snapshot.wickets;legal=snapshot.legal;striker=snapshot.striker;nonStriker=snapshot.nonStriker;overBowler=snapshot.overBowler;
  for(const p of snapshot.batting)batting[p.name]={...p};for(const p of snapshot.bowling)bowling[p.name]={...p};
  Object.assign(extras,snapshot.extras);fall.push(...snapshot.fall.map(f=>({...f})));
  // The imported partial over has no full delivery history. Never award it a maiden.
  if(legal%6)overRuns[String(Math.floor(legal/6))]={runs:0,balls:legal%6,name:overBowler};
 }
 const swaps=state.innings[index].strikeSwaps??[];let swapIndex=0;
 const swapAt=(position:number)=>{while(swaps[swapIndex]?.after===position){const change=swaps[swapIndex];if(change.striker===change.nonStriker)throw new Error('Choose two different batters.');if(striker&&change.nonStriker!==striker||nonStriker&&change.striker!==nonStriker)throw new Error('Swap the current batters.');if(batting[change.striker]?.dismissal||batting[change.nonStriker]?.dismissal)throw new Error('A dismissed batter cannot return.');striker=change.striker;nonStriker=change.nonStriker;swapIndex++;}};
 for(const [position,b] of state.innings[index].balls.entries()){
  swapAt(position);
  if(striker&&b.striker!==striker||nonStriker&&b.nonStriker!==nonStriker)throw new Error('Use the current batters.');
  if(b.striker===b.nonStriker)throw new Error('Choose two different batters.');
  if(batting[b.striker]?.dismissal||batting[b.nonStriker]?.dismissal)throw new Error('A dismissed batter cannot return.');
  if(legal>=state.overs*6||wickets>=state.players-1)throw new Error('This innings has ended.');
  if(legal%6!==0&&b.bowler!==overBowler)throw new Error('Finish this over with the same bowler.');
  const invalid=b.extra==='wide'||b.extra==='no-ball';
  if(b.extra==='wide'&&!['none','run-out','stumped','hit-wicket'].includes(b.dismissal)||b.extra==='no-ball'&&!['none','run-out'].includes(b.dismissal))throw new Error('This dismissal is not valid for that delivery.');
  if(b.dismissal!=='none'&&b.dismissal!=='run-out'&&b.dismissal!=='retired-hurt'&&b.runs!==0)throw new Error('Record a bowler wicket with zero runs.');
  const batterRuns=b.extra==='none'||b.extra==='no-ball'?b.runs:0;
  const added=b.runs+(invalid?1:0);const charge=b.extra==='bye'||b.extra==='leg-bye'?0:added;
  for(const n of [b.striker,b.nonStriker])batting[n]??={name:n,runs:0,balls:0,fours:0,sixes:0,dismissal:''};
  const batter=batting[b.striker];batter.runs+=batterRuns;if(!invalid)batter.balls++;if(batterRuns===4)batter.fours++;if(batterRuns===6)batter.sixes++;
  const bowler=bowling[b.bowler]??={name:b.bowler,balls:0,runs:0,wickets:0,maidens:0};bowler.runs+=charge;
  const over=overRuns[String(Math.floor(legal/6))]??={runs:0,balls:0,name:b.bowler};if(over.name!==b.bowler)throw new Error('Do not change the bowler during an over.');over.runs+=charge;
  if(b.extra!=='none')extras[b.extra]+=b.extra==='no-ball'?1:b.extra==='wide'?added:b.runs;
  total+=added;striker=b.striker;nonStriker=b.nonStriker;overBowler=b.bowler;
  if(b.runs%2===1)[striker,nonStriker]=[nonStriker,striker];
  if(b.dismissal!=='none'){
   const out=b.dismissal==='run-out'||b.dismissal==='retired-hurt'?(b.outBatter||b.striker):b.striker;if(![b.striker,b.nonStriker].includes(out))throw new Error('Choose the dismissed batter.');
   if(b.dismissal==='retired-hurt'){batting[out].dismissal='retired hurt';}else{batting[out].dismissal=b.dismissal==='run-out'?'run out':b.dismissal+' b '+b.bowler;wickets++;if(b.dismissal!=='run-out')bowler.wickets++;fall.push({score:total+'/'+wickets,name:out,over:oversLabel(legal+(invalid?0:1))});}
   if(striker===out)striker=null;else nonStriker=null;
  }
  if(!invalid){legal++;bowler.balls++;over.balls++;if(legal%6===0){if(over.runs===0&&Math.floor((legal-1)/6)!==importedOver)bowler.maidens++;[striker,nonStriker]=[nonStriker,striker];}}
 }
 swapAt(state.innings[index].balls.length);
 if(swapIndex!==swaps.length)throw new Error('Invalid strike-change history.');
 const target=index===1?inningsScore(state,0).total+1:null;
 return {total,wickets,legal,striker,nonStriker,overBowler,batting:Object.values(batting),bowling:Object.values(bowling),extras,fall,target,ended:legal>=state.overs*6||wickets>=state.players-1||(target!==null&&total>=target)};
}
export function applyCricket(current:CricketState|null,command:z.infer<typeof cricketCommand>,legacySummary:string|null=null):CricketState{
 if(command.type==='setup'){if(current)throw new Error('Scoring is already set up.');return {version:1,overs:command.overs,players:command.players,firstBat:command.firstBat,legacySummary,innings:[{balls:[]}]};}
 if(!current)throw new Error('Set up the innings first.');const next=structuredClone(current);const index=next.innings.length-1;const score=inningsScore(next,index);
 if(command.type==='verify'){if(index!==1||!score.ended)throw new Error('Finish the match before declaring a result.');delete next.resultOverride;if(command.outcome&&command.outcome!=='auto'){const reason=command.reason?.trim();if(!reason||reason.length<3)throw new Error('Enter the officials’ reason for correcting the calculated result.');next.resultOverride={outcome:command.outcome,reason};}next.verified=true;return cricketSchema.parse(next);}
 delete next.verified;delete next.declaredAt;delete next.resultOverride;
 if(command.type==='undo'){const innings=next.innings[index];if(innings.strikeSwaps?.at(-1)?.after===innings.balls.length){innings.strikeSwaps.pop();if(!innings.strikeSwaps.length)delete innings.strikeSwaps;}else if(next.innings[index].balls.length)next.innings[index].balls.pop();else if(index===1)next.innings.pop();else throw new Error('There is no ball to undo.');return next;}
 if(command.type==='next'){if(index!==0||!score.ended)throw new Error('Finish the first innings before starting the chase.');next.innings.push({balls:[]});return next;}
 if(score.ended)throw new Error('This innings has ended.');
 if(command.type==='swap-strike'){(next.innings[index].strikeSwaps??=[]).push({after:next.innings[index].balls.length,striker:command.striker,nonStriker:command.nonStriker});inningsScore(next,index);return cricketSchema.parse(next);}
 next.innings[index].balls.push(command.ball);inningsScore(next,index);return cricketSchema.parse(next);
}
export function cricketSummary(state:CricketState,a:string,b:string){const index=state.innings.length-1;const s=inningsScore(state,index);const batting=index===0?state.firstBat:state.firstBat==='a'?'b':'a';return `${batting==='a'?a:b}: ${s.total}/${s.wickets} (${oversLabel(s.legal)}/${state.overs} ov)${s.target?' · Target '+s.target:''}`;}
// Moments the public site celebrates: boundaries off the bat (including off a no-ball) and any dismissal.
export function celebrationKind(ball:Ball):'four'|'six'|'wicket'|null{if(ball.dismissal!=='none')return 'wicket';if(ball.extra==='none'||ball.extra==='no-ball'){if(ball.runs===6)return 'six';if(ball.runs===4)return 'four';}return null;}

// One result calculation shared by the editor, public scorecard and results lists.
export function cricketResult(state:CricketState){
 if(state.innings.length!==2)return null;
 const first=inningsScore(state,0),second=inningsScore(state,1);
 if(!second.ended)return null;
 const chasing=state.firstBat==='a'?'b':'a';
 const automatic=second.total===first.total?'draw':second.total>first.total?chasing:state.firstBat;
 const correction=state.verified?state.resultOverride:undefined;
 return {outcome:correction?.outcome??automatic,automatic,reason:correction?.reason??null,
  runs:Math.abs(first.total-second.total),wickets:state.players-1-second.wickets};
}
export function cricketMarginText(state:CricketState){
 const r=cricketResult(state);if(!r)return null;if(r.outcome==='draw')return 'Match tied';
 if(r.outcome!==r.automatic)return r.reason?`won · ${r.reason}`:'won';
 const chasing=state.firstBat==='a'?'b':'a';return r.outcome===chasing?`won by ${r.wickets} wicket${r.wickets===1?'':'s'}`:`won by ${r.runs} run${r.runs===1?'':'s'}`;
}
