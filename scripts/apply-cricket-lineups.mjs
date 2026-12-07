import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import pg from 'pg';
const expected=JSON.parse(readFileSync(new URL('./cricket-match-one-lineups.json',import.meta.url),'utf8'));
const connection=process.env.POSTGRES_URL;if(!connection||connection==='[SENSITIVE]')throw Error('Production database connection is required');
const url=new URL(connection);for(const parameter of ['sslmode','sslcert','sslkey','sslrootcert'])url.searchParams.delete(parameter);
const client=new pg.Client({connectionString:url.toString(),ssl:{ca:readFileSync(new URL('../supabase/prod-ca-2021.crt',import.meta.url),'utf8'),rejectUnauthorized:true},connectionTimeoutMillis:30000});
try{
 await client.connect();
 await client.query(readFileSync(new URL('../supabase/migrations/202612070003_cricket_match_one_lineups.sql',import.meta.url),'utf8'));
 const {rows}=await client.query("select id,cricket_lineups from public.olympia_matches where published and sport='cricket' and category='Boys' and team_a='2024' and team_b='2026' and starts_at='2026-12-07T09:00:00+05:30'::timestamptz");
 assert.equal(rows.length,1);assert.deepEqual(rows[0].cricket_lineups,expected);
 for(const side of ['a','b']){const members=rows[0].cricket_lineups[side];assert.equal(new Set(members.map(m=>m.name.toLowerCase().replace(/\s+/g,' '))).size,members.length);assert.equal(members.filter(m=>m.role!=='bench').length,11);assert.equal(members.filter(m=>m.role==='captain').length,1);assert.equal(members.filter(m=>m.role==='vice-captain').length,1);}
 console.log('Verified one 9 AM fixture: 2024 and 2026 Playing XI, captain, vice-captain and bench; no duplicate members.');
}finally{await client.end();}
