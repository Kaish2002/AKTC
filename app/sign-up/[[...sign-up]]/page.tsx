import {SignUp} from '@clerk/nextjs';
import {isClerkConfigured} from '@/lib/config';
export const metadata={title:'Organiser Account',robots:{index:false,follow:false}};
export default function Page(){return <div className="container page auth-page"><div className="page-heading"><span className="eyebrow">OLYMPIA 2026</span><h1>YOUR ACCOUNT.</h1><p>Creating an account does not grant editing access. Organiser approval is required.</p></div>{isClerkConfigured()?<SignUp routing="path" path="/sign-up" signInUrl="/sign-in" forceRedirectUrl="/admin"/>:<p>Account setup is not available yet.</p>}</div>;}
