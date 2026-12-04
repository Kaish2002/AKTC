'use client';
import {useActionState} from 'react';
import {changeLiveStatus} from '@/app/admin/live-actions';
import {LiveSignal} from './live-coverage';
export function LiveControls({id,status,updatedAt}:{id:string;status:string;updatedAt:string}){const [state,action,pending]=useActionState(changeLiveStatus,{ok:false,message:''});return <form action={action} className="live-editor-controls"><input type="hidden" name="id" value={id}/><input type="hidden" name="expected_updated_at" value={updatedAt}/><input type="hidden" name="status" value={status==='live'?'upcoming':'live'}/>{status==='live'?<LiveSignal/>:<span>Waiting to start</span>}<button className="button" disabled={pending}>{pending?'Saving…':status==='live'?'Pause / return to Upcoming':'Start live'}</button><p role="status">{state.message}</p></form>;}
