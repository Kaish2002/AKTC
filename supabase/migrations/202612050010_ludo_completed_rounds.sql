begin;
do $$
declare fixture record; venue_name text;
-- Historical completed rounds: the five-minute Live window has already elapsed.
completed_at timestamptz:=statement_timestamp()-interval '6 minutes';
begin
 select venue into strict venue_name from public.olympia_events where id='g-ludo' and published and category='Girls';
 for fixture in select * from (values
 ('dec05010-0000-4000-8000-000000000001'::uuid,'Zainab (Batch 2022)','Arshi (Batch 2025)','Singles · Quarter-final','a','Zainab advanced to the semifinal against Fatima.',1),
 ('dec05010-0000-4000-8000-000000000002'::uuid,'Samreen (Batch 2026)','Falak (Batch 2025)','Singles · Quarter-final','a','Samreen advanced directly to the final.',2),
 ('dec05010-0000-4000-8000-000000000003'::uuid,'Aqeeba (Batch 2023)','Fatima (Batch 2022)','Singles · Quarter-final','b','Fatima advanced to the semifinal against Zainab.',3),
 ('dec05010-0000-4000-8000-000000000004'::uuid,'Zainab (Batch 2022)','Fatima (Batch 2022)','Singles · Semi-final','a','Zainab advanced to the final against Samreen.',4),
 ('dec05010-0000-4000-8000-000000000005'::uuid,'Samreen (Batch 2026)','Zainab (Batch 2022)','Singles · Final','b','Champion: Zainab (Batch 2022). Runner-up: Samreen (Batch 2026). Samreen advanced directly from the quarterfinal.',5)
 ) as pair(id,team_a,team_b,stage,outcome,note,round_order) loop
  if exists(select 1 from public.olympia_matches where published and sport='ludo' and category='Girls' and id<>fixture.id
   and ((lower(btrim(team_a))=lower(fixture.team_a) and lower(btrim(team_b))=lower(fixture.team_b))
    or (lower(btrim(team_b))=lower(fixture.team_a) and lower(btrim(team_a))=lower(fixture.team_b)))) then
   raise exception 'Ludo pairing already exists; review before importing results';
  end if;
  insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,score_summary,match_status,published)
  values(fixture.id,'g-ludo','ludo','Girls',fixture.team_a,fixture.team_b,fixture.stage,null,venue_name,
   'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome',fixture.outcome,'note',fixture.note,'verified',true,'declaredAt',completed_at+fixture.round_order*interval '1 second')::text,'completed',true)
  on conflict(id) do nothing;
 end loop;
end $$;
commit;
