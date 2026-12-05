begin;
do $$
declare venue_name text; fixture record;
begin
 select venue into strict venue_name from public.olympia_events where id='g-chess' and published and category='Girls' and start_day=5;
 for fixture in select * from (values
  ('dec05005-0000-4000-8000-000000000001'::uuid,'Rahila','Fairy'),
  ('dec05005-0000-4000-8000-000000000002'::uuid,'Adeeba','Atiya'),
  ('dec05005-0000-4000-8000-000000000003'::uuid,'Sadia','Mantasha'),
  ('dec05005-0000-4000-8000-000000000004'::uuid,'Namra','Maria')
 ) as pair(id,winner,runner_up) loop
  if exists(select 1 from public.olympia_matches where published and sport='chess' and category='Girls' and id<>fixture.id
   and ((lower(btrim(team_a))=lower(fixture.winner) and lower(btrim(team_b))=lower(fixture.runner_up))
    or (lower(btrim(team_b))=lower(fixture.winner) and lower(btrim(team_a))=lower(fixture.runner_up)))) then
   raise exception 'Chess pairing already exists; reload before recording result';
  end if;
  insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,score_summary,match_status,published)
  values(fixture.id,'g-chess','chess','Girls',fixture.winner,fixture.runner_up,'Singles · League / early rounds · Round 1',null,venue_name,
   'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome','a','note','Round 1 result','verified',true,'declaredAt',now())::text,'live',true)
  on conflict(id) do nothing;
 end loop;
end $$;
commit;
