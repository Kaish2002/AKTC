begin;
-- Boys Table Tennis was played on Day 02 (Sun 6 Dec); record the full knockout from the official results poster.
update public.olympia_events set start_day=6,end_day=6,event_status='completed'
where id='b-tt' and category='Boys' and sport='table-tennis' and published;
do $$
declare fixture record; venue_name text;
-- Import already-completed matches without putting historical results back into Live.
completed_at timestamptz:=statement_timestamp()-interval '10 minutes';
begin
 select venue into strict venue_name from public.olympia_events where id='b-tt' and category='Boys' and published and start_day=6 and end_day=6;
 for fixture in select * from (values
 ('dec06003-0000-4000-8000-000000000001'::uuid,'Abdullah Salim (Batch 2024)','Mohd Bilal (Batch 2021)','Singles · Quarter-final','QF 1 completed. Abdullah Salim advances to Semi-final 1.',1),
 ('dec06003-0000-4000-8000-000000000002'::uuid,'Sawood Alam (PG)','Fahad Khan (Batch 2022)','Singles · Quarter-final','QF 2 completed. Sawood Alam advances to Semi-final 2.',2),
 ('dec06003-0000-4000-8000-000000000003'::uuid,'Sahil Ansari (Batch 2026)','Haris (Batch 2022)','Singles · Quarter-final','QF 3 completed. Sahil Ansari advances to Semi-final 1.',3),
 ('dec06003-0000-4000-8000-000000000004'::uuid,'Saad Faridi (Batch 2024)','Abdul Raquib Ansari (PG)','Singles · Quarter-final','QF 4 completed. Saad Faridi advances to Semi-final 2.',4),
 ('dec06003-0000-4000-8000-000000000005'::uuid,'Sahil Ansari (Batch 2026)','Abdullah Salim (Batch 2024)','Singles · Semi-final','Semi-final 1 completed. Sahil Ansari advances to the Final.',5),
 ('dec06003-0000-4000-8000-000000000006'::uuid,'Saad Faridi (Batch 2024)','Sawood Alam (PG)','Singles · Semi-final','Semi-final 2 completed. Saad Faridi advances to the Final.',6),
 ('dec06003-0000-4000-8000-000000000007'::uuid,'Sahil Ansari (Batch 2026)','Saad Faridi (Batch 2024)','Singles · Final','Final completed. Sahil Ansari (Batch 2026) is Champion; Saad Faridi (Batch 2024) is Runner-up.',7)
 ) as pair(id,team_a,team_b,stage,note,display_order) loop
  if exists(select 1 from public.olympia_matches m where m.published and m.category='Boys' and m.sport='table-tennis' and m.id<>fixture.id
   and ((lower(btrim(m.team_a))=lower(fixture.team_a) and lower(btrim(m.team_b))=lower(fixture.team_b))
    or (lower(btrim(m.team_b))=lower(fixture.team_a) and lower(btrim(m.team_a))=lower(fixture.team_b)))) then
   raise exception 'Table Tennis pairing already exists; review before importing results';
  end if;
  insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,score_summary,match_status,published)
  values(fixture.id,'b-tt','table-tennis','Boys',fixture.team_a,fixture.team_b,fixture.stage,null,venue_name,
   'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome','a','note',fixture.note,'verified',true,'declaredAt',completed_at+fixture.display_order*interval '1 second')::text,'completed',true)
  on conflict(id) do nothing;
 end loop;
end $$;
commit;
