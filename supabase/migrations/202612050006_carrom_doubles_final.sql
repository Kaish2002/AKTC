begin;
do $$
declare m public.olympia_matches%rowtype; score jsonb;
begin
 if (now() at time zone 'Asia/Kolkata')::date<>'2026-12-05'::date then raise exception 'Review final date before starting Live';end if;
 select * into strict m from public.olympia_matches where id='dec05004-0000-4000-8000-000000000002' for update;
 if not m.published or m.sport<>'carrom' or m.category<>'Girls' or m.team_a<>'Falak & Asma' or m.team_b<>'Mantasha & Atiya' then
  raise exception 'Carrom pairing changed; review before declaring result';
 end if;
 score:=substring(m.score_summary from 15)::jsonb;
 -- Keep an already-recorded identical declaration unchanged on a rerun.
 if not (coalesce((score->>'verified')::boolean,false) and score->>'outcome'='b') then
  if m.updated_at<>'2026-12-05T07:11:04.785621Z'::timestamptz then raise exception 'Carrom score changed; reload before updating';end if;
  update public.olympia_matches set score_summary='OLYMPIA_SCORE:'||(score||jsonb_build_object('outcome','b','verified',true,'declaredAt',now(),'note','Second round result'))::text
  where id=m.id;
 end if;
 if exists(select 1 from public.olympia_matches where published and sport='carrom' and category='Girls'
  and id<>'dec05006-0000-4000-8000-000000000001'
  and ((team_a='Amina & Saniya' and team_b='Mantasha & Atiya') or (team_b='Amina & Saniya' and team_a='Mantasha & Atiya'))) then
  raise exception 'Final pairing already exists; reload before adding';
 end if;
 insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,score_summary,match_status,published)
 values('dec05006-0000-4000-8000-000000000001','g-carrom','carrom','Girls','Amina & Saniya','Mantasha & Atiya','Doubles · Final',now(),m.venue,
  'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome','ongoing','note','Doubles final')::text,'live',true)
 on conflict(id) do nothing;
end $$;
commit;
