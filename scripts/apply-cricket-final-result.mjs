import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import pg from 'pg';
const expected=JSON.parse(readFileSync(new URL('./cricket-2024-final-chase.json',import.meta.url),'utf8'));
const connection=process.env.POSTGRES_URL;if(!connection||connection==='[SENSITIVE]')throw Error('Production database connection is required');
const url=new URL(connection);for(const parameter of ['sslmode','sslcert','sslkey','sslrootcert'])url.searchParams.delete(parameter);
const client=new pg.Client({connectionString:url.toString(),ssl:{ca:readFileSync(new URL('../supabase/prod-ca-2021.crt',import.meta.url),'utf8'),rejectUnauthorized:true},connectionTimeoutMillis:30000});
try{
 await client.connect();
 await client.query(readFileSync(new URL('../supabase/migrations/202612070013_cricket_final_result.sql',import.meta.url),'utf8'));
 const {rows:[m]}=await client.query("select cricket_state,score_summary from public.olympia_matches where id='73bc09a1-975c-4107-91c5-ab6f35634ba0'");
 assert.equal(m.cricket_state.overs,16);assert.equal(m.cricket_state.firstBat,'b');assert.deepEqual(m.cricket_state.innings[1].snapshot,expected);
 assert.equal(m.cricket_state.innings[0].snapshot.total,94);assert.equal(m.cricket_state.innings[0].snapshot.legal,96);assert.equal(m.cricket_state.verified,true);console.log('Verified second innings: 2024 95/0 in 8 overs; 2024 won by 10 wickets.');
}finally{await client.end();}
