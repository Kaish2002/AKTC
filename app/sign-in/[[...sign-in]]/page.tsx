import {SignIn} from '@clerk/nextjs';
import {isClerkConfigured} from '@/lib/config';
export const metadata={title:'Organiser Sign In',robots:{index:false,follow:false}};
export default function Page(){return <div className="container page auth-page"><div className="page-heading"><span className="eyebrow">THE ORGANISERS’ ARENA</span><h1>SIGN IN.</h1><p>Organiser access for Olympia 2026. Visitors can explore the website without signing in.</p></div>{isClerkConfigured()?<SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" forceRedirectUrl="/admin"/>:<div className="notice"><h2>Sign-in setup pending</h2><p>Organiser login will be available when the authentication connection is configured.</p></div>}</div>;}
