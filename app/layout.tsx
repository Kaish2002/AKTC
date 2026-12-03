import type {Metadata} from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {InstagramIcon} from '@/components/instagram-icon';
import {instagram} from '@/lib/socials';
import {Header} from '@/components/ui';
import {ClerkProvider} from '@clerk/nextjs';
import {isClerkConfigured} from '@/lib/config';
import {getPublicContent} from '@/lib/supabase/content';
import {EventProvider} from '@/components/event-provider';
import './globals.css';
export const metadata:Metadata={metadataBase:process.env.NEXT_PUBLIC_SITE_URL?new URL(process.env.NEXT_PUBLIC_SITE_URL):undefined,title:{default:'OLYMPIA 2026 · AKTC Sports Week',template:'%s · OLYMPIA 2026'},description:'One campus. One spirit. One arena. AKTC Sports Week, Aligarh Muslim University. 5–13 December 2026. Organised by Batch of 2022.',openGraph:{title:'OLYMPIA 2026 · Enter the Arena',description:'AKTC Sports Week · 5–13 December 2026',images:['/opengraph-image']}};
export const dynamic='force-dynamic';
export default async function Layout({children}:{children:React.ReactNode}){const content=await getPublicContent();const page= <html lang="en" data-scroll-behavior="smooth"><body><a className="skip-link" href="#main">Skip to content</a><EventProvider value={content}><Header/><main id="main">{children}</main></EventProvider><footer><div className="footer-top"><div><Link href="/" className="footer-logo">OLYMPIA<span>2026</span></Link><p>One campus. One spirit. One arena.</p><a className="instagram-link" href={instagram.url} target="_blank" rel="noopener noreferrer" aria-label="Follow @olympia.aktc on Instagram (opens in a new tab)"><InstagramIcon size={19} aria-hidden="true"/>{instagram.handle}</a></div><div><Image className="footer-institution-logo" src="/aktc-official-logo-transparent.png" alt="Ajmal Khan Tibbiya College official logo" width={1280} height={1280} sizes="84px"/><span className="eyebrow">THE INSTITUTION</span><p>Ajmal Khan Tibbiya College<br/>Aligarh Muslim University<br/>Aligarh, India</p></div><div><span className="eyebrow">STAY IN THE GAME</span><Link href="/admin">Organiser login</Link><Link href="/fees">Entry fees</Link><Link href="/announcements">Announcements</Link><Link href="/about">About Olympia</Link><Link href="/champions">Champions</Link><Link href="/schedule">Official schedule</Link></div></div><div className="footer-bottom"><span>ORGANISED BY BATCH OF 2022 · AKTC</span><span>05—13 DECEMBER 2026 · BUILT FOR THE SPIRIT OF SPORT</span><span>Developed and managed by CODIXLY</span></div></footer></body></html>;return isClerkConfigured()?<ClerkProvider>{page}</ClerkProvider>:page;}
