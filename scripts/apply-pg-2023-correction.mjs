import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import pg from 'pg';
const expected=JSON.parse(readFileSync(new URL('./pg-2023-corrected-innings.json',import.meta.url),'utf8'));
const connection=process.env.POSTGRES_URL;if(!connection||connection==='[SENSITIVE]')throw Error('Production database connection is required');
const url=new URL(connection);for(const parameter of ['sslmode','sslcert','sslkey','sslrootcert'])url.searchParams.delete(parameter);
const client=new pg.Client({connectionString:url.toString(),ssl:{ca:readFileSync(new URL('../supabase/prod-ca-2021.crt',import.meta.url),'utf8'),rejectUnauthorized:true},connectionTimeoutMillis:30000});
try{
 await client.connect();
 await client.query(readFileSync(new URL('../supabase/migrations/202612080001_correct_pg_2023_scorecard.sql',import.meta.url),'utf8'));
 const {rows:[m]}=await client.query("select cricket_state,score_summary from public.olympia_matches where id='2eb8d857-6d64-46c3-8ce1-8a0dd2340b66'");
 assert.equal(m.cricket_state.overs,16);assert.equal(m.cricket_state.firstBat,'a');assert.deepEqual(m.cricket_state.innings,expected);assert.equal(m.cricket_state.verified,true);
 assert.equal(m.cricket_state.declaredAt,'2026-12-08T10:52:06.363Z');
 console.log('Verified corrected PG 109/9 in 16 overs, 2023 110/4 in 12.4 overs, every batting/bowling/extras/FOW figure and preserved result declaration.');
}finally{await client.end();}
