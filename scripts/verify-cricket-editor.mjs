import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
function compile(path,imports){const out={};new Function('require','exports',ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText)(name=>imports[name]??require(name),out);return out;}
const cricket=compile('lib/cricket.ts',{});
let hooks=[],cursor=0,tasks=[],calls=0,refreshes=0,transport;
const react={useState(initial){const i=cursor++;if(!(i in hooks))hooks[i]=typeof initial==='function'?initial():initial;return [hooks[i],value=>{hooks[i]=typeof value==='function'?value(hooks[i]):value;}];},useRef(initial){const i=cursor++;return hooks[i]??=( {current:initial});},useTransition(){return [false,fn=>tasks.push(fn())];}};
const {CricketEditor}=compile('components/cricket-editor.tsx',{'react':react,'next/navigation':{useRouter:()=>({refresh(){refreshes++;}})},'@/lib/cricket':cricket,'@/app/admin/cricket-actions':{scoreCricket:async input=>{calls++;return transport(input);}},'./cricket-scorecard':{CricketScorecard:()=>null},'./result-verification':{ResultVerification:()=>null}});
const originalFormData=globalThis.FormData;const originalRaf=globalThis.requestAnimationFrame;
globalThis.FormData=class{constructor(values){this.values=values;}get(name){return this.values[name]??null;}};
globalThis.requestAnimationFrame=fn=>fn();
const fixture={id:'81f27c02-25a0-43e7-9503-2f996ef46ca0',team_a:'A',team_b:'B',score_summary:null,updated_at:'2026-12-07T00:00:00.000001Z',cricket_state:cricket.applyCricket(null,{type:'setup',overs:2,players:3,firstBat:'a'})};
function render(props=fixture,purpose='score'){cursor=0;return CricketEditor({fixture:props,purpose});}
function nodes(root){if(Array.isArray(root))return root.flatMap(nodes);if(!root||typeof root!=='object')return [];return [root,...nodes(root.props?.children)];}
function form(tree){return nodes(tree).find(n=>n.type==='form'&&n.props.className.includes('cricket-controls'));}
function message(tree){return nodes(tree).find(n=>n.type==='p'&&n.props.className?.includes('cricket-save-message'));}
function submit(tree,values){form(tree).props.onSubmit({preventDefault(){},currentTarget:values});}
const values={striker:'Batter A',nonStriker:'Batter B',bowler:'Bowler',extra:'none',dismissal:'none'};
try{
 let tree=render();submit(tree,{...values,nonStriker:'Batter A'});tree=render();assert.equal(calls,0);assert.equal(message(tree).props.role,'alert');assert.match(message(tree).props.children,/different batters/);assert.ok(nodes(form(tree)).includes(message(tree)),'Feedback must sit with delivery controls');
 submit(tree,{...values,striker:'   '});assert.equal(calls,0);assert.match(message(render()).props.children,/player names/);
 transport=async()=>{throw new Error('Network disconnected');};submit(render(),values);await Promise.all(tasks);tasks=[];assert.equal(calls,1);assert.match(message(render()).props.children,/check the last delivery/);
 let finish;transport=input=>new Promise(resolve=>{finish=()=>resolve({ok:true,message:'Score saved.',state:cricket.applyCricket(fixture.cricket_state,input.command),updatedAt:'2026-12-07T00:00:00.000002Z'});});
 tree=render();submit(tree,values);submit(tree,values);assert.equal(calls,2,'Rapid double-click must issue one action');finish();await Promise.all(tasks);tasks=[];tree=render();assert.equal(message(tree).props.children,'Score saved.');assert.equal(refreshes,1);
 // Server refresh updates the snapshot without erasing confirmation.
 const updated={...fixture,updated_at:'2026-12-07T00:00:00.000002Z',cricket_state:cricket.applyCricket(fixture.cricket_state,{type:'ball',ball:{...values,runs:0,outBatter:''}})};render(updated);tree=render(updated);assert.equal(message(tree).props.children,'Score saved.');
 transport=async()=>({ok:false,message:'Match changed. Reload before scoring.'});submit(tree,values);await Promise.all(tasks);tasks=[];assert.match(message(render(updated)).props.children,/Reload before scoring/);assert.equal(refreshes,1);
 // Declare Results defaults to the automatic result and exposes reasoned corrections.
 hooks=[];let finished=cricket.applyCricket(null,{type:'setup',overs:1,players:3,firstBat:'a'});
 const delivery=runs=>{const s=cricket.inningsScore(finished,finished.innings.length-1);return {type:'ball',ball:{...values,striker:s.striker||'Batter A',nonStriker:s.nonStriker||'Batter B',runs,outBatter:''}};};
 for(let i=0;i<6;i++)finished=cricket.applyCricket(finished,delivery(i===0?4:0));
 finished=cricket.applyCricket(finished,{type:'next'});finished=cricket.applyCricket(finished,delivery(6));
 const completedFixture={...fixture,cricket_state:finished};tree=render(completedFixture,'result');
 let selector=nodes(tree).find(n=>n.type==='select');assert.equal(selector.props.value,'auto');assert.equal(nodes(selector).filter(n=>n.type==='option').length,4);
 selector.props.onChange({target:{value:'a'}});tree=render(completedFixture,'result');
 const correction=nodes(tree).find(n=>n.type==='input'&&n.props.placeholder==='Confirmed decision from match officials');assert.ok(correction);correction.props.onChange({target:{value:'Confirmed by officials'}});
 let verifiedCommand;transport=async input=>{verifiedCommand=input.command;return {ok:true,message:'Score saved.',state:cricket.applyCricket(finished,input.command),updatedAt:'2026-12-07T00:00:00.000003Z'};};
 tree=render(completedFixture,'result');nodes(tree).find(n=>typeof n.type==='function'&&n.props.onChange&&'checked' in n.props).props.onChange(true);tree=render(completedFixture,'result');
 nodes(tree).find(n=>n.type==='button'&&n.props.children==='Declare verified result').props.onClick();await Promise.all(tasks);tasks=[];
 assert.deepEqual(verifiedCommand,{type:'verify',outcome:'a',reason:'Confirmed by officials'});
 console.log('Passed Declare Results controls: automatic default, both team choices, tie, correction reason and submitted decision.');
 console.log('Passed cricket editor interactions: inline duplicate/blank-name errors, network recovery, rapid double-submit protection, save confirmation across refresh and rejected conflicts.');
}finally{globalThis.FormData=originalFormData;globalThis.requestAnimationFrame=originalRaf;}
