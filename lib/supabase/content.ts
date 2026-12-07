import {cricketLineupsSchema} from '@/lib/cricket-lineups';
import 'server-only';
import {cache} from 'react';
import {z} from 'zod';
import {cricketSchema} from '@/lib/cricket';
import {events as localEvents} from '@/lib/data';
import type {PublicContent} from '@/lib/content-types';
import {databaseClient} from './server';
import {withCricHeroes} from '@/lib/cricheroes';
const category=z.enum(['Boys','Girls']);
const eventRow=z.object({id:z.string(),sport:z.string(),category,start_day:z.number().int().min(5).max(13),end_day:z.number().int().min(5).max(13),label:z.string().nullable(),venue:z.string().nullable(),time_label:z.string().nullable(),event_status:z.enum(['scheduled','live','completed','cancelled'])});
const noticeRow=z.object({id:z.string(),title:z.string(),body:z.string(),pinned:z.boolean(),published_at:z.string()});
const matchRow=z.object({id:z.string(),sport:z.string(),category,team_a:z.string(),team_b:z.string(),stage:z.string().nullable(),starts_at:z.string().nullable(),venue:z.string().nullable(),score_summary:z.string().nullable(),match_status:z.enum(['upcoming','live','completed']),published:z.boolean(),updated_at:z.string().optional(),cricket_lineups:z.unknown().transform(value=>{const parsed=cricketLineupsSchema.safeParse(value);return parsed.success?parsed.data:null;}),cricket_state:z.unknown().transform(value=>{const parsed=cricketSchema.safeParse(value);return parsed.success?parsed.data:null;})});
const resultRow=z.object({id:z.string(),sport:z.string(),category,title:z.string(),winner:z.string(),runner_up:z.string().nullable(),summary:z.string().nullable(),published:z.boolean()});
const galleryRow=z.object({id:z.string(),caption:z.string(),sport:z.string().nullable(),category:category.nullable(),image_path:z.string(),event_day:z.number().nullable(),published:z.boolean()});
export const getPublicContent=cache(async():Promise<PublicContent>=>{
  const fallback:PublicContent={events:localEvents,announcements:[],matches:[],results:[],gallery:[],source:'local'};
  const db=databaseClient();if(!db)return fallback;
  try{
    const responses=await Promise.all([
      db.from('olympia_events').select('id,sport,category,start_day,end_day,label,venue,time_label,event_status').eq('published',true).order('start_day').order('id'),
      db.from('olympia_announcements').select('id,title,body,pinned,published_at').eq('published',true).order('pinned',{ascending:false}).order('published_at',{ascending:false}),
      db.from('olympia_matches').select('*').eq('published',true).order('starts_at'),
      db.from('olympia_results').select('*').eq('published',true).order('created_at',{ascending:false}),
      db.from('olympia_gallery').select('*').eq('published',true).order('created_at',{ascending:false}),
    ]);
    if(responses.some(r=>r.error))throw new Error('Database content query failed');
    return {events:z.array(eventRow).parse(responses[0].data).map(e=>({id:e.id,sport:e.sport,category:e.category,start:e.start_day,end:e.end_day,label:e.label??undefined,venue:e.venue??undefined,time:e.time_label??undefined,status:e.event_status})),announcements:z.array(noticeRow).parse(responses[1].data),matches:await withCricHeroes(z.array(matchRow).parse(responses[2].data)),results:z.array(resultRow).parse(responses[3].data),gallery:z.array(galleryRow).parse(responses[4].data),source:'database'};
  }catch{console.error('Olympia database unavailable; serving the confirmed local schedule.');return {...fallback,source:'fallback'};}
});
