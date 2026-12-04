// Explicit one-off migration using the existing production database connection.
import {readFileSync} from 'node:fs';
import pg from 'pg';
const cleanup=process.argv.includes('--clear-carrom-tests');
const migration=cleanup?'202612040008_clear_carrom_tests.sql':'202612040007_volleyball_fixtures.sql';
const connectionString=process.env.POSTGRES_URL;
if(!connectionString||connectionString==='[SENSITIVE]')throw Error('Production database connection is required');
const ca=readFileSync(new URL('../supabase/prod-ca-2021.crt',import.meta.url),'utf8');
const databaseUrl=new URL(connectionString);
for(const parameter of ['sslmode','sslcert','sslkey','sslrootcert'])databaseUrl.searchParams.delete(parameter);
const client=new pg.Client({connectionString:databaseUrl.toString(),ssl:{ca,rejectUnauthorized:true},connectionTimeoutMillis:30000});
try{
 await client.connect();
 await client.query(readFileSync(new URL('../supabase/migrations/'+migration,import.meta.url),'utf8'));
 const {rows:[state]}=await client.query(`select count(*) filter(where published and concat_ws(' ',stage,team_a,team_b) ~* '\\m(test|trial|practice)\\M')::int as trials, count(*) filter(where published and sport='volleyball' and category='Boys' and (starts_at at time zone 'Asia/Kolkata')::date='2026-12-05')::int as volleyball from public.olympia_matches`);
 if(state.trials!==0||state.volleyball!==7)throw Error('Fixture verification failed');
 if(cleanup){
 const {rows:[testState]}=await client.query("select count(*)::int as remaining from public.olympia_matches where published and id in ('ad1a97a8-3760-4103-b790-94092582265d','e89838e2-ecf7-406c-bcac-3980261f12b9','cd6580d7-1689-451f-8330-708deee60b36')");
 if(testState.remaining!==0)throw Error('Carrom cleanup verification failed');
 console.log('Olympia cleanup verified: completed G/H and T/F tests and upcoming C/D withdrawn.');
 }else console.log('Olympia update verified: no published trials; 7 volleyball fixtures published.');
}catch(error){console.error('Olympia migration failed:',error.code||error.name,error.message?.replace(/postgres(?:ql)?:\/\/\S+/g,'[connection hidden]'));process.exitCode=1;}finally{await client.end();}
