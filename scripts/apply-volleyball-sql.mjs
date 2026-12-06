// Explicit one-off migration using the existing production database connection.
import {readFileSync} from 'node:fs';
import pg from 'pg';
const dayThreeSchedule=process.argv.includes('--day-three-schedule');
const tanveerBatch=process.argv.includes('--tanveer-batch');
const dayTwoFinals=process.argv.includes('--day-two-finals');
const cricketFixtures=process.argv.includes('--cricket-fixtures');
const girlsRacesToday=process.argv.includes('--girls-races-today');
const boysTableTennis=process.argv.includes('--boys-table-tennis');
const boysRoundOne=process.argv.includes('--boys-indoor-round-one');
const girlsDecember6=process.argv.includes('--girls-december-six');
const ludoCompleted=process.argv.includes('--ludo-completed');
const championshipNotices=process.argv.includes('--championship-notices');
const matchDSf1Notices=process.argv.includes('--match-d-sf1-notices');
const sf2Notice=process.argv.includes('--sf2-notice');
const carromFinal=process.argv.includes('--carrom-final');
const chessRound1=process.argv.includes('--chess-round-one');
const carromDoubles=process.argv.includes('--carrom-doubles');
const matchCNotice=process.argv.includes('--match-c-notice');
const resultNotices=process.argv.includes('--result-notices');
const rosters=process.argv.includes('--team-rosters');
const resetFinal=process.argv.includes('--reset-final');
const editorDesk=process.argv.includes('--editor-desk');
const girlsVenue=process.argv.includes('--girls-venue');
const removeDemos=process.argv.includes('--remove-demos');
const coverage=process.argv.includes('--live-coverage');
const revised=process.argv.includes('--revised-volleyball');
const cleanup=process.argv.includes('--clear-carrom-tests');
const migration=dayThreeSchedule?'202612070002_cricket_start_time.sql':tanveerBatch?'202612060005_tanveer_batch_correction.sql':dayTwoFinals?'202612060004_chess_ludo_finals.sql':boysTableTennis?'202612060003_boys_table_tennis_results.sql':boysRoundOne?'202612060002_boys_chess_carrom_round_one.sql':girlsDecember6?'202612060001_girls_schedule.sql':ludoCompleted?'202612050010_ludo_completed_rounds.sql':championshipNotices?'202612050009_championship_notifications.sql':matchDSf1Notices?'202612050008_match_d_semifinal_one_notifications.sql':sf2Notice?'202612050007_semifinal_two_notification.sql':carromFinal?'202612050006_carrom_doubles_final.sql':chessRound1?'202612050005_chess_round_one.sql':carromDoubles?'202612050004_carrom_doubles.sql':matchCNotice?'202612050003_match_c_notification.sql':resultNotices?'202612050002_result_notifications.sql':rosters?'202612050001_team_rosters.sql':resetFinal?'202612040014_reset_volleyball_final.sql':editorDesk?'202612040013_editor_desk.sql':girlsVenue?'202612040012_girls_indoor_venue.sql':removeDemos?'202612040011_remove_demos.sql':coverage?'202612040010_live_coverage.sql':revised?'202612040009_revised_volleyball_bracket.sql':cleanup?'202612040008_clear_carrom_tests.sql':'202612040007_volleyball_fixtures.sql';
const connectionString=process.env.POSTGRES_URL;
if(!connectionString||connectionString==='[SENSITIVE]')throw Error('Production database connection is required');
const ca=readFileSync(new URL('../supabase/prod-ca-2021.crt',import.meta.url),'utf8');
const databaseUrl=new URL(connectionString);
for(const parameter of ['sslmode','sslcert','sslkey','sslrootcert'])databaseUrl.searchParams.delete(parameter);
const client=new pg.Client({connectionString:databaseUrl.toString(),ssl:{ca,rejectUnauthorized:true},connectionTimeoutMillis:30000});
try{
 await client.connect();
 if(dayTwoFinals)await client.query(readFileSync(new URL('../supabase/migrations/202612060003_boys_table_tennis_results.sql',import.meta.url),'utf8'));
 if(dayThreeSchedule)await client.query(readFileSync(new URL('../supabase/migrations/202612070001_girls_races_today.sql',import.meta.url),'utf8'));
 await client.query(readFileSync(new URL('../supabase/migrations/'+migration,import.meta.url),'utf8'));
 const {rows:[state]}=await client.query(`select count(*) filter(where published and id not in ('dec04010-0000-4000-8000-000000000001','dec04010-0000-4000-8000-000000000002','dec04010-0000-4000-8000-000000000003','dec04010-0000-4000-8000-000000000004') and concat_ws(' ',stage,team_a,team_b) ~* '\\m(test|trial|practice)\\M')::int as trials, count(*) filter(where published and sport='volleyball' and category='Boys' and coalesce(stage,'') not like 'TEST ONLY%' and (starts_at at time zone 'Asia/Kolkata')::date='2026-12-05')::int as volleyball from public.olympia_matches`);
 if(!dayThreeSchedule&&!tanveerBatch&&!dayTwoFinals&&!boysTableTennis&&!boysRoundOne&&!girlsDecember6&&!ludoCompleted&&!championshipNotices&&!matchDSf1Notices&&!sf2Notice&&!carromFinal&&!chessRound1&&!carromDoubles&&!matchCNotice&&!resultNotices&&!rosters&&!editorDesk&&!resetFinal&&(state.trials!==0||state.volleyball!==7))throw Error('Fixture verification failed');
 if(dayThreeSchedule){
 const {rows}=await client.query("select id,start_day,end_day,time_label from public.olympia_events where published and id in ('b-cri','g-dod','g-relay-race','g-sack-race','g-lemon-race')");
 if(rows.length!==5||rows.find(r=>r.id==='b-cri')?.time_label!=='9:00 AM'||rows.filter(r=>r.id!=='b-cri'&&r.start_day===7&&r.end_day===7).length!==4)throw Error('Day 3 schedule verification failed');
 console.log('Day 3 schedule verified: Cricket at 9:00 AM; Dodgeball, Relay, Sack and Lemon races on 7 December.');
 }else if(tanveerBatch){
 const {rows:[counts]}=await client.query("select count(*) filter(where team_a='Tanveer (Batch 2021)' or team_b='Tanveer (Batch 2021)')::int as old_batch,count(*) filter(where team_a='Tanveer (Batch 2022)' or team_b='Tanveer (Batch 2022)')::int as corrected from public.olympia_matches where published and sport='chess' and category='Boys'");
 if(counts.old_batch!==0||counts.corrected!==3)throw Error('Tanveer batch correction verification failed');
 console.log('Tanveer verified as Batch 2022 in all three Chess matches, including the final runner-up.');
 }else if(dayTwoFinals){
 const expected=JSON.parse(readFileSync(new URL('./chess-ludo-finals-results.json',import.meta.url),'utf8'));
 const {rows}=await client.query("select id,sport,category,team_a,team_b,stage,score_summary,match_status from public.olympia_matches where published and (id::text like 'dec06004-%' or (sport='chess' and category='Boys' and id::text like 'dec06002-%')) order by id");
 if(rows.length!==expected.length)throw Error('Chess/Ludo finals results missing');
 for(const want of expected){const row=rows.find(r=>r.id===want.id);if(!row)throw Error('Expected tournament match missing');const score=JSON.parse(row.score_summary.slice('OLYMPIA_SCORE:'.length));if(row.sport!==want.sport||row.category!=='Boys'||row.team_a!==want.a||row.team_b!==want.b||row.stage!==want.stage||score.outcome!==want.outcome||!score.verified||Date.parse(score.declaredAt)>Date.now()-300000||row.match_status!=='completed')throw Error('Chess/Ludo result or batch verification failed');}
 const {rows:[tt]}=await client.query("select count(*)::int as count from public.olympia_matches where published and sport='table-tennis' and category='Boys' and id::text like 'dec06003-%'");if(tt.count!==7)throw Error('Table Tennis results missing');
 console.log('Day 2 results verified: Chess champion Saad Faridi (2024), Ludo champion Shahid (2022), Table Tennis champion Sahil Ansari (2026). Chess bye and Ludo withdrawal recorded.');
 }else if(cricketFixtures){
 const {rows}=await client.query("select team_a,team_b,stage,starts_at,venue,match_status,event_id from public.olympia_matches where published and sport='cricket' and category='Boys' and id::text like 'dec07002-%' order by id");
 const expected=[['2024','2026','2026-12-07T09:00:00+05:30'],['2021','Teachers','2026-12-07T13:00:00+05:30'],['2022','2025','2026-12-08T09:00:00+05:30'],['2023','PG','2026-12-08T13:00:00+05:30'],['Winner of A','Winner of C','2026-12-09T09:00:00+05:30'],['Winner of B','Winner of D','2026-12-09T13:00:00+05:30'],['Winner of SF1','Winner of SF2','2026-12-10T10:00:00+05:30']];
 if(rows.length!==7)throw Error('Cricket fixtures missing');
 for(let i=0;i<7;i++){const r=rows[i],[a,b,t]=expected[i];if(r.team_a!==a||r.team_b!==b||Date.parse(r.starts_at)!==Date.parse(t)||r.venue!=='Willingdon Cricket Ground'||r.event_id!=='b-cri'||r.match_status!=='upcoming')throw Error('Cricket fixture verification failed');}
 console.log('Seven Boys Cricket fixtures verified: Match A–D, SF1 (Win A vs Win C), SF2 (Win B vs Win D) and Final on 10 Dec at Willingdon Cricket Ground.');
 }else if(girlsRacesToday){
 const {rows:[races]}=await client.query("select count(*)::int as count from public.olympia_events where id in ('g-relay-race','g-sack-race','g-lemon-race') and category='Girls' and published and start_day=7 and end_day=7");
 if(races.count!==3)throw Error('Girls races day verification failed');
 console.log('Girls Relay Race, Sack Race and Lemon Race verified for today, 7 December, at IG Hall Ground.');
 }else if(boysTableTennis){
 const {rows}=await client.query("select id,team_a,team_b,stage,score_summary,match_status,event_id from public.olympia_matches where published and sport='table-tennis' and category='Boys' and id::text like 'dec06003-%' order by id");
 const expected=[['Abdullah Salim (Batch 2024)','Mohd Bilal (Batch 2021)','Singles · Quarter-final'],['Sawood Alam (PG)','Fahad Khan (Batch 2022)','Singles · Quarter-final'],['Sahil Ansari (Batch 2026)','Haris (Batch 2022)','Singles · Quarter-final'],['Saad Faridi (Batch 2024)','Abdul Raquib Ansari (PG)','Singles · Quarter-final'],['Sahil Ansari (Batch 2026)','Abdullah Salim (Batch 2024)','Singles · Semi-final'],['Saad Faridi (Batch 2024)','Sawood Alam (PG)','Singles · Semi-final'],['Sahil Ansari (Batch 2026)','Saad Faridi (Batch 2024)','Singles · Final']];
 if(rows.length!==7)throw Error('Boys Table Tennis results missing');
 for(let i=0;i<rows.length;i++){const row=rows[i],score=JSON.parse(row.score_summary.slice('OLYMPIA_SCORE:'.length)),[a,b,stage]=expected[i];if(row.team_a!==a||row.team_b!==b||row.stage!==stage||row.event_id!=='b-tt'||score.outcome!=='a'||!score.verified||Date.parse(score.declaredAt)>Date.now()-300000||row.match_status!=='completed')throw Error('Boys Table Tennis result verification failed');}
 const {rows:[event]}=await client.query("select count(*)::int as count from public.olympia_events where id='b-tt' and published and start_day=6 and end_day=6");
 if(event.count!==1)throw Error('Boys Table Tennis event day verification failed');
 console.log('Boys Table Tennis verified: 4 quarterfinals, 2 semifinals, Final — Sahil Ansari (2026) champion over Saad Faridi (2024).');
 }else if(boysRoundOne){
 const expected=JSON.parse(readFileSync(new URL('./boys-round-one-results.json',import.meta.url),'utf8'));
 const {rows}=await client.query("select id,event_id,sport,category,team_a,team_b,stage,score_summary,match_status,venue from public.olympia_matches where published and id::text like 'dec06002-%' order by id");
 if(rows.length!==15)throw Error('Boys Round 1 results missing');
 for(let i=0;i<rows.length;i++){const row=rows[i],want=expected[i],score=JSON.parse(row.score_summary.slice('OLYMPIA_SCORE:'.length));if(row.id!==want.id||row.sport!==want.sport||row.team_a!==want.a||row.team_b!==want.b||row.event_id!=='b-'+want.sport||row.category!=='Boys'||row.stage!=='Singles · League / early rounds · Round 1'||score.outcome!==want.outcome||!score.verified||Date.parse(score.declaredAt)>Date.now()-300000||row.match_status!=='completed'||!score.note.includes('advances to Round 2')||row.venue!=='S.S. Hall Common Room')throw Error('Boys Round 1 pairing, result or advancement verification failed');}
 console.log('Five Chess and ten Carrom Singles Round 1 results verified; all winners advance to Round 2; pairings unassigned.');
 }else if(girlsDecember6){
 const {rows:[schedule]}=await client.query("select count(*) filter(where category='Girls' and sport='table-tennis' and published)::int as removed, count(*) filter(where id='g-kho' and category='Girls' and start_day=6 and end_day=6 and published and time_label='10:00 AM onwards' and venue='IG Hall Ground')::int as timed, count(*) filter(where id='b-tt' and category='Boys' and sport='table-tennis' and published)::int as boys from public.olympia_events");
 if(schedule.removed!==0||schedule.timed!==1||schedule.boys!==1)throw Error('Girls December 6 schedule verification failed');
 console.log('Girls Table Tennis withdrawn; today’s Kho Kho starts 10:00 AM onwards at IG Hall Ground; boys Table Tennis preserved.');
 }else if(ludoCompleted){
 const {rows}=await client.query("select id,team_a,team_b,stage,score_summary,match_status,venue from public.olympia_matches where published and sport='ludo' and category='Girls' and id::text like 'dec05010-%' order by id");
 const expected=[['Zainab (Batch 2022)','Arshi (Batch 2025)','Singles · Quarter-final','a'],['Samreen (Batch 2026)','Falak (Batch 2025)','Singles · Quarter-final','a'],['Aqeeba (Batch 2023)','Fatima (Batch 2022)','Singles · Quarter-final','b'],['Zainab (Batch 2022)','Fatima (Batch 2022)','Singles · Semi-final','a'],['Samreen (Batch 2026)','Zainab (Batch 2022)','Singles · Final','b']];
 if(rows.length!==5)throw Error('Ludo completed rounds missing');
 for(let i=0;i<rows.length;i++){const row=rows[i],score=JSON.parse(row.score_summary.slice('OLYMPIA_SCORE:'.length)),[a,b,stage,outcome]=expected[i];if(row.team_a!==a||row.team_b!==b||row.stage!==stage||score.outcome!==outcome||!score.verified||Date.parse(score.declaredAt)>Date.now()-300000||row.match_status!=='completed'||row.venue!=='COLLEGE ROOM NO 26')throw Error('Ludo completed result verification failed');}
 if(!JSON.parse(rows[1].score_summary.slice('OLYMPIA_SCORE:'.length)).note.includes('directly to the final'))throw Error('Samreen direct final advance missing');
 console.log('Five completed Ludo results verified: three quarterfinals, Zainab over Fatima semifinal, Zainab over Samreen final; batches and direct advance recorded.');
 }else if(championshipNotices){
 const {rows:[notices]}=await client.query("select count(*)::int as count from public.olympia_announcements where published and id in ('dec05002-0000-4000-8000-000000000007','dec05002-0000-4000-8000-000000000008','dec05002-0000-4000-8000-000000000009','dec05002-0000-4000-8000-000000000010')");
 if(notices.count!==4)throw Error('Championship notification verification failed');
 console.log('Four championship/result notification posters published; match data unchanged.');
 }else if(matchDSf1Notices){
 const {rows:[notices]}=await client.query("select count(*)::int as count from public.olympia_announcements where published and id in ('dec05002-0000-4000-8000-000000000005','dec05002-0000-4000-8000-000000000006')");
 if(notices.count!==2)throw Error('Match D and Semifinal 1 notification verification failed');
 console.log('Match D and Semifinal 1 notifications published; match data unchanged.');
 }else if(sf2Notice){
 const {rows:[notice]}=await client.query("select count(*)::int as count from public.olympia_announcements where published and id='dec05002-0000-4000-8000-000000000004'");
 if(notice.count!==1)throw Error('Semifinal 2 notification verification failed');
 console.log('Semifinal 2 victory notification published; match data unchanged.');
 }else if(carromFinal){
 const {rows}=await client.query("select id,team_a,team_b,stage,match_status,score_summary from public.olympia_matches where published and id in ('dec05004-0000-4000-8000-000000000002','dec05006-0000-4000-8000-000000000001') order by id");
 if(rows.length!==2)throw Error('Carrom final fixtures missing');
 const result=JSON.parse(rows[0].score_summary.slice('OLYMPIA_SCORE:'.length));
 if(result.outcome!=='b'||result.verified!==true||rows[1].match_status!=='live'||rows[1].stage!=='Doubles · Final'||rows[1].team_a!=='Amina & Saniya'||rows[1].team_b!=='Mantasha & Atiya')throw Error('Carrom final verification failed');
 console.log('Mantasha & Atiya result verified; Amina & Saniya vs Mantasha & Atiya Doubles Final is Live.');
 }else if(chessRound1){
 const {rows}=await client.query("select team_a,team_b,stage,score_summary,venue from public.olympia_matches where published and id in ('dec05005-0000-4000-8000-000000000001','dec05005-0000-4000-8000-000000000002','dec05005-0000-4000-8000-000000000003','dec05005-0000-4000-8000-000000000004') order by id");
 const expected=[['Rahila','Fairy'],['Adeeba','Atiya'],['Sadia','Mantasha'],['Namra','Maria']];
 if(rows.length!==4)throw Error('Chess results missing');
 for(let i=0;i<rows.length;i++){const r=rows[i],score=JSON.parse(r.score_summary.slice('OLYMPIA_SCORE:'.length));if(r.team_a!==expected[i][0]||r.team_b!==expected[i][1]||score.outcome!=='a'||score.verified!==true||!r.stage.includes('Round 1')||r.venue!=='COLLEGE ROOM NO 26')throw Error('Chess Round 1 verification failed');}
 console.log('Four verified Chess Singles Round 1 results published: Rahila, Adeeba, Sadia and Namra winners.');
 }else if(carromDoubles){
 const {rows}=await client.query("select id,match_status,score_summary from public.olympia_matches where published and id in ('dec05004-0000-4000-8000-000000000001','dec05004-0000-4000-8000-000000000002') order by id");
 const result=JSON.parse(rows[0]?.score_summary?.slice('OLYMPIA_SCORE:'.length)||'{}');
 if(rows.length!==2||result.outcome!=='a'||result.verified!==true||rows[1].match_status!=='live')throw Error('Carrom doubles verification failed');
 console.log('Carrom doubles verified: Amina & Saniya winner; Falak & Asma vs Mantasha & Atiya live in second round.');
 }else if(matchCNotice){
 const {rows:[notice]}=await client.query("select count(*)::int as count from public.olympia_announcements where published and id='dec05002-0000-4000-8000-000000000003'");
 if(notice.count!==1)throw Error('Match C notification verification failed');
 console.log('Match C result notification published; match data unchanged.');
 }else if(resultNotices){
 const {rows:[notices]}=await client.query("select count(*)::int as count from public.olympia_announcements where published and id in ('dec05002-0000-4000-8000-000000000001','dec05002-0000-4000-8000-000000000002')");
 if(notices.count!==2)throw Error('Result notification verification failed');
 console.log('Both result notifications published; match data unchanged.');
 }else if(rosters){
 await client.query(readFileSync(new URL('../supabase/tests/team-rosters.sql',import.meta.url),'utf8'));
 const {rows:[check]}=await client.query("select (select count(*)::int from public.olympia_teams where name in ('2023','2026') and category='Boys' and jsonb_array_length(members)=8) as squads,(select count(*)::int from public.olympia_events where id in ('g-chess','g-carrom','g-ludo') and time_label='10:30 AM onwards' and venue='COLLEGE ROOM NO 26') as events");
 if(check.squads!==2||check.events!==3)throw Error('Roster or girls schedule verification failed');
 console.log('Two eight-member squads and girls 10:30 AM onwards verified; roster authorization, validation, concurrency and edits passed rollback probes.');
 }else if(resetFinal){
 const {rows:[fixture]}=await client.query("select match_status,score_summary,cricket_state,published from public.olympia_matches where id='06a97232-1ce0-4543-bd6f-9f7ed3ac2b25'");
 if(!fixture?.published||fixture.match_status!=='upcoming'||fixture.score_summary!==null||fixture.cricket_state!==null)throw Error('Final reset verification failed');
 console.log('Volleyball final verified Upcoming with no leftover score.');
 }else if(editorDesk){
 await client.query(readFileSync(new URL('../supabase/tests/editor-desk.sql',import.meta.url),'utf8'));
 console.log('Editor desk installed: official creation, full fixture editing, today-only live, result undo and removal passed rollback database probes.');
 }else if(girlsVenue){
 const {rows:[venues]}=await client.query("select count(*)::int as count from public.olympia_events where id in ('g-chess','g-carrom','g-ludo') and category='Girls' and start_day=5 and venue='COLLEGE ROOM NO 26'");
 if(venues.count!==3)throw Error('Girls venue verification failed');
 console.log('Girls Chess, Carrom and Ludo venue verified: COLLEGE ROOM NO 26.');
 }else if(removeDemos){
 const {rows:[demo]}=await client.query("select count(*)::int as count from public.olympia_matches where published and concat_ws(' ',stage,team_a,team_b) ~* '\\m(test|trial|practice|demo|demonstration)\\M'");
 if(demo.count!==0)throw Error('Published demos remain');
 console.log('All demo fixtures withdrawn; seven official volleyball fixtures preserved.');
 }else if(coverage){
 const {rows:[demo]}=await client.query("select count(*)::int as count from public.olympia_matches where published and id in ('dec04010-0000-4000-8000-000000000001','dec04010-0000-4000-8000-000000000002','dec04010-0000-4000-8000-000000000003','dec04010-0000-4000-8000-000000000004')");
 if(demo.count!==4)throw Error('Coverage demos missing');
 await client.query(readFileSync(new URL('../supabase/tests/live-coverage.sql',import.meta.url),'utf8'));
 console.log('Coverage controls installed; four labelled demos published; editor permissions, stale writes and result protection passed rollback probes.');
 }else if(revised){
 const {rows}=await client.query("select team_a,team_b,starts_at from public.olympia_matches where published and sport='volleyball' and category='Boys' and coalesce(stage,'') not like 'TEST ONLY%' and (starts_at at time zone 'Asia/Kolkata')::date='2026-12-05' order by starts_at");
 const expected=[['2023','Teachers','10:30'],['2022','2025','11:20'],['2024','2026','12:10'],['2021','PG','13:00'],['Winner of A','Winner of D','14:00'],['Winner of B','Winner of C','14:50'],['Winner of SF1','Winner of SF2','15:40']];
 for(let i=0;i<expected.length;i++){const [a,b,time]=expected[i];if(rows[i]?.team_a!==a||rows[i]?.team_b!==b||Date.parse(rows[i].starts_at)!==Date.parse('2026-12-05T'+time+':00+05:30'))throw Error('Revised bracket verification failed');}
 console.log('Revised poster verified: A/D and B/C semifinals, seven fixtures only.');
 }else if(cleanup){
 const {rows:[testState]}=await client.query("select count(*)::int as remaining from public.olympia_matches where published and id in ('ad1a97a8-3760-4103-b790-94092582265d','e89838e2-ecf7-406c-bcac-3980261f12b9','cd6580d7-1689-451f-8330-708deee60b36')");
 if(testState.remaining!==0)throw Error('Carrom cleanup verification failed');
 console.log('Olympia cleanup verified: completed G/H and T/F tests and upcoming C/D withdrawn.');
 }else console.log('Olympia update verified: no published trials; 7 volleyball fixtures published.');
}catch(error){console.error('Olympia migration failed:',error.code||error.name,error.message?.replace(/postgres(?:ql)?:\/\/\S+/g,'[connection hidden]'));process.exitCode=1;}finally{await client.end();}
