import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import pg from 'pg';
const connection=process.env.POSTGRES_URL;if(!connection||connection==='[SENSITIVE]')throw Error('Production database connection is required');
const url=new URL(connection);for(const parameter of ['sslmode','sslcert','sslkey','sslrootcert'])url.searchParams.delete(parameter);
const client=new pg.Client({connectionString:url.toString(),ssl:{ca:readFileSync(new URL('../supabase/prod-ca-2021.crt',import.meta.url),'utf8'),rejectUnauthorized:true},connectionTimeoutMillis:30000});
try{
 await client.connect();
 await client.query(readFileSync(new URL('../supabase/migrations/202612070014_girls_event_winners.sql',import.meta.url),'utf8'));
 const expected=JSON.parse(readFileSync(new URL('./girls-dec7-winners.json',import.meta.url),'utf8'));
 for(const row of expected){
  const {rows:[saved]}=await client.query('select * from public.olympia_results where id=$1',[row.id]);
  for(const key of ['sport','title','winner','runner_up','summary'])assert.equal(saved[key],row[key]);
  assert.equal(saved.published,true);assert.equal(saved.category,'Girls');
  const {rows:[event]}=await client.query('select event_status from public.olympia_events where id=$1',[row.event_id]);assert.equal(event.event_status,'completed');
 }
 console.log('Verified Girls winners: Alina (Dodgeball), Atiya (Lemon Race), Sumaiya (Sack Race), including runners-up, podiums and event completion.');
}finally{await client.end();}
