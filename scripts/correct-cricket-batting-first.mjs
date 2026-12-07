import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import pg from 'pg';
const connection=process.env.POSTGRES_URL;if(!connection||connection==='[SENSITIVE]')throw Error('Production database connection is required');
const url=new URL(connection);for(const parameter of ['sslmode','sslcert','sslkey','sslrootcert'])url.searchParams.delete(parameter);
const client=new pg.Client({connectionString:url.toString(),ssl:{ca:readFileSync(new URL('../supabase/prod-ca-2021.crt',import.meta.url),'utf8'),rejectUnauthorized:true},connectionTimeoutMillis:30000});
try{
 await client.connect();
 const before=(await client.query("select cricket_state from public.olympia_matches where id='73bc09a1-975c-4107-91c5-ab6f35634ba0'")).rows[0]?.cricket_state;
 await client.query(readFileSync(new URL('../supabase/migrations/202612070004_correct_cricket_batting_first.sql',import.meta.url),'utf8'));
 const {rows:[match]}=await client.query("select cricket_state,score_summary from public.olympia_matches where id='73bc09a1-975c-4107-91c5-ab6f35634ba0'");
 assert.equal(match.cricket_state.firstBat,'b');assert.match(match.score_summary,/^2026:/);
 // Concurrent legitimate scoring may append deliveries; every previously saved ball must survive.
 for(let i=0;i<before.innings.length;i++)assert.deepEqual(match.cricket_state.innings[i].balls.slice(0,before.innings[i].balls.length),before.innings[i].balls);
 console.log('Verified: 2026 batting first, 2024 bowling; previously recorded deliveries preserved.');
}finally{await client.end();}
