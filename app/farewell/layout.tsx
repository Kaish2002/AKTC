import type {Metadata} from 'next';
import Link from 'next/link';
import './farewell.css';

// Preview-only routes for the post-event homepage concepts. Kept out of search engines.
export const metadata:Metadata={title:'After Olympia · concept previews',robots:{index:false,follow:false}};

const concepts=[['ceremony','1 · Closing ceremony'],['wrapped','2 · Olympia Wrapped'],['memories','3 · Memory wall'],['arcade','4 · See you in 2027']] as const;

export default function FarewellLayout({children}:{children:React.ReactNode}){
 return <><nav className="fw-switch" aria-label="Concept previews"><span>PREVIEW</span>{concepts.map(([slug,label])=><Link key={slug} href={`/farewell/${slug}`}>{label}</Link>)}</nav>{children}</>;
}
