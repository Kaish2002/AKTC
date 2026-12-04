begin;
-- Editors may publish a fixture only through this bounded creation function.
-- Existing table write policies, account access and score RPCs are unchanged.
create or replace function public.create_olympia_fixture(request_id uuid,event_id text,team_a_name text,team_b_name text,match_stage text,confirmed_start timestamptz,confirmed_venue text)
returns uuid language plpgsql security definer set search_path='' as $$
declare event_row public.olympia_events%rowtype; local_day date;
begin
 if not (public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Approved editor required' using errcode='42501';end if;
 select * into event_row from public.olympia_events e where e.id=event_id and e.published and e.event_status<>'cancelled';
 if not found or request_id is null or team_a_name is null or team_b_name is null or length(btrim(team_a_name)) not between 1 and 120 or length(btrim(team_b_name)) not between 1 and 120 or lower(btrim(team_a_name))=lower(btrim(team_b_name)) or length(match_stage)>120 or length(confirmed_venue)>180 then raise exception 'Invalid fixture' using errcode='22023';end if;
 if confirmed_start is not null then
  local_day:=(confirmed_start at time zone 'Asia/Kolkata')::date;
  if local_day<make_date(2026,12,event_row.start_day) or local_day>make_date(2026,12,event_row.end_day) then raise exception 'Date outside event window' using errcode='22023';end if;
 end if;
 insert into public.olympia_matches(id,sport,category,team_a,team_b,stage,starts_at,venue,match_status,published)
 values(request_id,event_row.sport,event_row.category,btrim(team_a_name),btrim(team_b_name),nullif(btrim(match_stage),''),confirmed_start,coalesce(nullif(btrim(confirmed_venue),''),event_row.venue),'upcoming',true);
 return request_id;
end;
$$;
revoke all on function public.create_olympia_fixture(uuid,text,text,text,text,timestamptz,text) from public,anon;
grant execute on function public.create_olympia_fixture(uuid,text,text,text,text,timestamptz,text) to authenticated;
commit;
