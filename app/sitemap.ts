import type {MetadataRoute} from 'next';
import {sports} from '@/lib/data';
export default function sitemap():MetadataRoute.Sitemap {const base=process.env.NEXT_PUBLIC_SITE_URL;if(!base)return [];return ['','/sports','/fees','/schedule','/match-centre','/results','/champions','/gallery','/team','/about','/announcements',...sports.map(s=>'/sports/'+s.slug)].map(path=>({url:base+path}));}
