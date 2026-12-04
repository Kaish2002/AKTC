begin;
-- Explicit, labelled tests may run today without changing official event dates.
create or replace function public.create_olympia_fixture_v2(request_id uuid,event_id text,team_a_name text,team_b_name text,match_stage text,confirmed_start timestamptz,confirmed_venue text,practice_mode boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare e public.olympia_events%rowtype; test_stage text;
begin
 if not (public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Approved editor required' using errcode='42501';end if;
 if practice_mode is not true then return public.create_olympia_fixture(request_id,event_id,team_a_name,team_b_name,match_stage,confirmed_start,confirmed_venue);end if;
 select * into e from public.olympia_events where id=event_id and published and event_status<>'cancelled';
 if not found or request_id is null or team_a_name is null or team_b_name is null or length(btrim(team_a_name)) not between 1 and 120 or length(btrim(team_b_name)) not between 1 and 120 or lower(btrim(team_a_name))=lower(btrim(team_b_name)) or length(match_stage)>120 or length(confirmed_venue)>180 or confirmed_start is null or (confirmed_start at time zone 'Asia/Kolkata')::date<>(now() at time zone 'Asia/Kolkata')::date then raise exception 'Test fixtures must use today in India and valid participants' using errcode='22023';end if;
 test_stage:='TEST ONLY · '||left(coalesce(nullif(btrim(match_stage),''),'Practice fixture'),108);
 insert into public.olympia_matches(id,sport,category,team_a,team_b,stage,starts_at,venue,match_status,published)
 values(request_id,e.sport,e.category,btrim(team_a_name),btrim(team_b_name),test_stage,confirmed_start,coalesce(nullif(btrim(confirmed_venue),''),'Online demo · no physical match'),'live',true);
 return request_id;
end;$$;
revoke all on function public.create_olympia_fixture_v2(uuid,text,text,text,text,timestamptz,text,boolean) from public,anon;
grant execute on function public.create_olympia_fixture_v2(uuid,text,text,text,text,timestamptz,text,boolean) to authenticated;
-- Correct the two fixtures the user explicitly identified as today's tests.
update public.olympia_matches set starts_at=(((now() at time zone 'Asia/Kolkata')::date+(starts_at at time zone 'Asia/Kolkata')::time) at time zone 'Asia/Kolkata'),stage='TEST ONLY · '||left(coalesce(stage,'Carrom practice'),108),match_status='live'
where id in ('db8fefd0-ce77-4e4a-bfcc-4ec69ee00ba7','d772aa69-0235-4406-bc4b-cbda6dbbcb09') and sport='carrom' and category='Girls' and coalesce(stage,'') not like 'TEST ONLY%';
commit;
