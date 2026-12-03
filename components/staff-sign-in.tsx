'use client';
import {useState,type FormEvent} from 'react';
import {useSignIn,useUser} from '@clerk/nextjs';
import Link from 'next/link';
import {useRouter} from 'next/navigation';

export function StaffSignIn(){
  const {signIn,fetchStatus}=useSignIn();
  const {isSignedIn}=useUser();
  const router=useRouter();
  const [message,setMessage]=useState('');
  const [pending,setPending]=useState(false);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!signIn||pending)return;
    const form=new FormData(event.currentTarget);
    const identifier=String(form.get('username')||'').trim().toLowerCase();
    if(!/^[a-z0-9_-]{4,64}$/.test(identifier)){setMessage('Enter your assigned username.');return;}
    setPending(true);setMessage('');
    try{
      const {error}=await signIn.password({identifier,password:String(form.get('password')||'')});
      if(error){setMessage('Unable to sign in. Check your assigned username and password.');return;}
      if(signIn.status!=='complete'){setMessage('This account needs additional verification. Contact the organiser.');return;}
      const result=await signIn.finalize({navigate:()=>{router.push('/admin');router.refresh();}});
      if(result.error)setMessage('Sign-in could not finish. Please try again.');
    }catch{setMessage('Sign-in is temporarily unavailable. Please try again.');}
    finally{setPending(false);}
  }
  if(isSignedIn)return <Link href="/admin" className="button">Open your dashboard</Link>;
  return <form onSubmit={submit} className="admin-form staff-sign-in">
    <label className="full-field">Username<input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={4} maxLength={64}/></label>
    <label className="full-field">Password<input name="password" type="password" autoComplete="current-password" required/></label>
    <div className="full-field"><button className="button" type="submit" disabled={!signIn||pending||fetchStatus==='fetching'}>{pending?'Signing in…':'Sign in'}</button><p role="alert">{message}</p></div>
  </form>;
}
