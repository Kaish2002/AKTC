begin;
do $$
declare venue_name text;
begin
 if (now() at time zone 'Asia/Kolkata')::date<>'2026-12-05'::date then
  raise exception 'Review carrom update date before starting live';
 end if;
 select venue into strict venue_name from public.olympia_events where id='g-carrom' and published and category='Girls' and start_day=5;
 -- Refuse a duplicate if another editor creates either pairing before this runs.
 if exists(select 1 from public.olympia_matches where published and sport='carrom' and category='Girls'
  and id not in ('dec05004-0000-4000-8000-000000000001','dec05004-0000-4000-8000-000000000002')
  and ((lower(team_a) like '%amina%' and lower(team_b) like '%zainab%')
    or (lower(team_b) like '%amina%' and lower(team_a) like '%zainab%')
    or (lower(team_a) like '%falak%' and lower(team_b) like '%mantasha%')
    or (lower(team_b) like '%falak%' and lower(team_a) like '%mantasha%'))) then
  raise exception 'Carrom pairing already exists; reload before updating';
 end if;
 insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,score_summary,match_status,published) values
 ('dec05004-0000-4000-8000-000000000001','g-carrom','carrom','Girls','Amina & Saniya','Zainab & Aqueeba','Doubles · League / early rounds',null,venue_name,
  'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome','a','note','','verified',true,'declaredAt',now())::text,'live',true),
 ('dec05004-0000-4000-8000-000000000002','g-carrom','carrom','Girls','Falak & Asma','Mantasha & Atiya','Doubles · League / early rounds · Second round',now(),venue_name,
  'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome','ongoing','note','Second round · Doubles')::text,'live',true)
 on conflict(id) do nothing;
end $$;
commit;
