begin;
-- Boys Cricket "Road to the Final" poster: Willingdon Cricket Ground, 7–10 December.
-- A/C feed Semi-final 1 and B/D feed Semi-final 2; semi-final and final pairings update as results are confirmed.
do $$
declare fixture record; venue_name text;
begin
 select venue into strict venue_name from public.olympia_events where id='b-cri' and category='Boys' and sport='cricket' and published and start_day=7 and end_day=10;
 for fixture in select * from (values
 ('dec07002-0000-4000-8000-000000000001'::uuid,'2024','2026','Team · Quarter-final · Match A · Mon 7 Dec · 9:00 AM IST','2026-12-07T09:00:00+05:30'),
 ('dec07002-0000-4000-8000-000000000002'::uuid,'2021','Teachers','Team · Quarter-final · Match B · Mon 7 Dec · 1:00 PM IST','2026-12-07T13:00:00+05:30'),
 ('dec07002-0000-4000-8000-000000000003'::uuid,'2022','2025','Team · Quarter-final · Match C · Tue 8 Dec · 9:00 AM IST','2026-12-08T09:00:00+05:30'),
 ('dec07002-0000-4000-8000-000000000004'::uuid,'2023','PG','Team · Quarter-final · Match D · Tue 8 Dec · 1:00 PM IST','2026-12-08T13:00:00+05:30'),
 ('dec07002-0000-4000-8000-000000000005'::uuid,'Winner of A','Winner of C','Team · Semi-final · SF1 · Wed 9 Dec · 9:00 AM IST','2026-12-09T09:00:00+05:30'),
 ('dec07002-0000-4000-8000-000000000006'::uuid,'Winner of B','Winner of D','Team · Semi-final · SF2 · Wed 9 Dec · 1:00 PM IST','2026-12-09T13:00:00+05:30'),
 ('dec07002-0000-4000-8000-000000000007'::uuid,'Winner of SF1','Winner of SF2','Team · Final · Thu 10 Dec · 10:00 AM IST','2026-12-10T10:00:00+05:30')
 ) as f(id,team_a,team_b,stage,starts_at) loop
  if exists(select 1 from public.olympia_matches m where m.published and m.category='Boys' and m.sport='cricket' and m.id<>fixture.id
   and ((lower(btrim(m.team_a))=lower(fixture.team_a) and lower(btrim(m.team_b))=lower(fixture.team_b))
    or (lower(btrim(m.team_b))=lower(fixture.team_a) and lower(btrim(m.team_a))=lower(fixture.team_b)))) then
   raise exception 'Cricket pairing already exists; review before importing fixtures';
  end if;
  insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,score_summary,match_status,published)
  values(fixture.id,'b-cri','cricket','Boys',fixture.team_a,fixture.team_b,fixture.stage,fixture.starts_at::timestamptz,venue_name,null,'upcoming',true)
  on conflict(id) do nothing;
 end loop;
end $$;
commit;
