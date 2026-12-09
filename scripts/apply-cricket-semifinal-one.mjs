import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import pg from 'pg';
const connection=process.env.POSTGRES_URL;if(!connection||connection==='[SENSITIVE]')throw Error('Production database connection is required');
const url=new URL(connection);for(const parameter of ['sslmode','sslcert','sslkey','sslrootcert'])url.searchParams.delete(parameter);
const client=new pg.Client({connectionString:url.toString(),ssl:{ca:readFileSync(new URL('../supabase/prod-ca-2021.crt',import.meta.url),'utf8'),rejectUnauthorized:true},connectionTimeoutMillis:30000});
try{
 await client.connect();
 await client.query(readFileSync(new URL('../supabase/migrations/202612090001_cricket_semifinal_one.sql',import.meta.url),'utf8'));
 const expected=JSON.parse(readFileSync(new URL('./cricket-semifinal-one-lineups.json',import.meta.url),'utf8'));
 const {rows:[m]}=await client.query("select * from public.olympia_matches where id='dec09001-0000-4000-8000-000000000001'");
 assert.equal(m.team_a,'2022');assert.equal(m.team_b,'2024');assert.deepEqual(m.cricket_lineups,expected);assert.equal(m.starts_at.toISOString(),'2026-12-09T03:30:00.000Z');assert.equal(m.published,true);
 console.log('Verified 2022 vs 2024 Semi-final 1 at 9 AM IST on 9 December, 22 players, captains, vice-captain and both Shahid batch labels.');
}finally{await client.end();}
