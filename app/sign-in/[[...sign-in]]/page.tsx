import {StaffSignIn} from '@/components/staff-sign-in';
import {isClerkConfigured} from '@/lib/config';
export const metadata={title:'Organiser Sign In',robots:{index:false,follow:false}};
export default function Page(){return <div className="container page auth-page"><div className="page-heading"><span className="eyebrow">THE ORGANISERS’ ARENA</span><h1>STAFF SIGN IN.</h1><p>Use the username and password provided by the organiser. Account registration is closed.</p></div>{isClerkConfigured()?<StaffSignIn/>:<div className="notice"><h2>Sign-in setup pending</h2><p>Organiser login will be available when the authentication connection is configured.</p></div>}</div>;}
