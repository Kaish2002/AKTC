begin;
do $$
declare fixture record; venue_name text; event_key text;
-- Import already-completed matches without putting historical results back into Live.
completed_at timestamptz:=statement_timestamp()-interval '6 minutes';
begin
 for fixture in select * from (values
 ('dec06002-0000-4000-8000-000000000001'::uuid,'chess','Altaf (Batch 2023)','Muntazim (Batch 2025)','a',1),
 ('dec06002-0000-4000-8000-000000000002'::uuid,'chess','Saad Farid (Batch 2024)','Faisal Ghazi (Batch 2025)','a',2),
 ('dec06002-0000-4000-8000-000000000003'::uuid,'chess','Tanweer (Batch 2022)','Owais (Batch 2021)','a',3),
 ('dec06002-0000-4000-8000-000000000004'::uuid,'chess','Abid (Batch 2026)','Gauhar (Batch 2022)','b',4),
 ('dec06002-0000-4000-8000-000000000005'::uuid,'chess','Ayaan (Batch 2023)','Afzal Bhai (PG)','a',5),
 ('dec06002-0000-4000-8000-000000000006'::uuid,'carrom','Rayyan (Ammi)','Md. Arif','a',6),
 ('dec06002-0000-4000-8000-000000000007'::uuid,'carrom','Raqib (PG)','Akmal (Batch 2022)','a',7),
 ('dec06002-0000-4000-8000-000000000008'::uuid,'carrom','Qadir (Batch 2024)','Shaukat (Batch 2025)','a',8),
 ('dec06002-0000-4000-8000-000000000009'::uuid,'carrom','Shahid (Batch 2022)','Mohd. Shahid (Batch 2024)','a',9),
 ('dec06002-0000-4000-8000-000000000010'::uuid,'carrom','Mohd. Anas (Batch 2026)','Nasim (Batch 2022)','b',10),
 ('dec06002-0000-4000-8000-000000000011'::uuid,'carrom','Dilshad (PG)','Nadeem (PG)','a',11),
 ('dec06002-0000-4000-8000-000000000012'::uuid,'carrom','Huzaifa (PG)','Sahil (Batch 2026)','b',12),
 ('dec06002-0000-4000-8000-000000000013'::uuid,'carrom','Syed Ayaan Ali (Batch 2023)','Altaf','b',13),
 ('dec06002-0000-4000-8000-000000000014'::uuid,'carrom','Faizan','Aamir (Batch 2026)','a',14),
 ('dec06002-0000-4000-8000-000000000015'::uuid,'carrom','Mohd. Irshad (Batch 2026)','Maaz Bhai (PG)','a',15)
 ) as pair(id,sport,team_a,team_b,outcome,display_order) loop
  event_key:='b-'||fixture.sport;
  select venue into strict venue_name from public.olympia_events where id=event_key and category='Boys' and published and start_day=6 and end_day=6;
  if exists(select 1 from public.olympia_matches m where m.published and m.category='Boys' and m.sport=fixture.sport and m.id<>fixture.id
   and ((lower(btrim(m.team_a))=lower(fixture.team_a) and lower(btrim(m.team_b))=lower(fixture.team_b))
    or (lower(btrim(m.team_b))=lower(fixture.team_a) and lower(btrim(m.team_a))=lower(fixture.team_b)))) then
   raise exception 'Round 1 pairing already exists; review before importing results';
  end if;
  insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,score_summary,match_status,published)
  values(fixture.id,event_key,fixture.sport,'Boys',fixture.team_a,fixture.team_b,'Singles · League / early rounds · Round 1',null,venue_name,
   'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome',fixture.outcome,'note','Round 1 completed. Winner advances to Round 2; pairing to be confirmed.','verified',true,'declaredAt',completed_at+fixture.display_order*interval '1 second')::text,'completed',true)
  on conflict(id) do nothing;
 end loop;
end $$;
commit;
