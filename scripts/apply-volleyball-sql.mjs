// Explicit one-off migration using the existing production database connection.
import {readFileSync} from 'node:fs';
import pg from 'pg';
const connectionString=process.env.POSTGRES_URL;
if(!connectionString||connectionString==='[SENSITIVE]')throw Error('Production database connection is required');
const certificate=await fetch('https://supabase.com/prod-ca-2021.crt',{signal:AbortSignal.timeout(30000)});
if(!certificate.ok)throw Error('Could not load Supabase database CA certificate');
const ca=await certificate.text();
const databaseUrl=new URL(connectionString);
for(const parameter of ['sslmode','sslcert','sslkey','sslrootcert'])databaseUrl.searchParams.delete(parameter);
const client=new pg.Client({connectionString:databaseUrl.toString(),ssl:{ca,rejectUnauthorized:true},connectionTimeoutMillis:30000});
try{
 await client.connect();
 await client.query(readFileSync(new URL('../supabase/migrations/202612040007_volleyball_fixtures.sql',import.meta.url),'utf8'));
 const {rows:[state]}=await client.query(`select count(*) filter(where published and concat_ws(' ',stage,team_a,team_b) ~* '\\m(test|trial|practice)\\M')::int as trials, count(*) filter(where published and sport='volleyball' and category='Boys' and (starts_at at time zone 'Asia/Kolkata')::date='2026-12-05')::int as volleyball from public.olympia_matches`);
 if(state.trials!==0||state.volleyball!==7)throw Error('Fixture verification failed');
 console.log('Olympia update verified: no published trials; 7 volleyball fixtures published.');
}catch(error){console.error('Olympia migration failed:',error.code||error.name,error.message?.replace(/postgres(?:ql)?:\/\/\S+/g,'[connection hidden]'));process.exitCode=1;}finally{await client.end();}
