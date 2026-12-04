begin;
alter table public.olympia_matches add column if not exists event_id text references public.olympia_events(id);
alter table public.olympia_results add column if not exists fixture_id uuid references public.olympia_matches(id);
-- Associate existing fixtures only where the published sport/category event is unambiguous.
update public.olympia_matches m set event_id=e.id from public.olympia_events e
where m.event_id is null and e.published and e.sport=m.sport and e.category=m.category
 and (select count(*) from public.olympia_events x where x.published and x.sport=m.sport and x.category=m.category)=1;
create or replace function public.create_olympia_fixture(request_id uuid,event_id text,team_a_name text,team_b_name text,match_stage text,confirmed_start timestamptz,confirmed_venue text)
returns uuid language plpgsql security definer set search_path='' as $$
declare e public.olympia_events%rowtype; local_day date;
begin
 if not (public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Approved editor required' using errcode='42501';end if;
 select * into e from public.olympia_events where id=event_id and published and event_status<>'cancelled';
 if not found or request_id is null or team_a_name is null or team_b_name is null or length(btrim(team_a_name)) not between 1 and 120 or length(btrim(team_b_name)) not between 1 and 120 or lower(btrim(team_a_name))=lower(btrim(team_b_name)) or length(match_stage)>120 or length(confirmed_venue)>180 then raise exception 'Invalid fixture' using errcode='22023';end if;
 if confirmed_start is not null then
  local_day:=(confirmed_start at time zone 'Asia/Kolkata')::date;
  if local_day<make_date(2026,12,e.start_day) or local_day>make_date(2026,12,e.end_day) then raise exception 'Date outside event window' using errcode='22023';end if;
 end if;
 insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,match_status,published)
 values(request_id,e.id,e.sport,e.category,btrim(team_a_name),btrim(team_b_name),nullif(btrim(match_stage),''),confirmed_start,coalesce(nullif(btrim(confirmed_venue),''),e.venue),'upcoming',true);
 return request_id;
end;$$;
-- The old practice-mode RPC is no longer an editor entry point.
revoke all on function public.create_olympia_fixture_v2(uuid,text,text,text,text,timestamptz,text,boolean) from public,anon,authenticated;
create or replace function public.edit_olympia_fixture(match_id uuid,event_id text,team_a_name text,team_b_name text,match_stage text,confirmed_start timestamptz,confirmed_venue text,expected_updated_at timestamptz,allow_score_reset boolean)
returns void language plpgsql security definer set search_path='' as $$
declare e public.olympia_events%rowtype; m public.olympia_matches%rowtype; local_day date; sport_changed boolean;
begin
 if not (public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Approved editor required' using errcode='42501';end if;
 select * into m from public.olympia_matches where id=match_id and published for update;
 if not found or m.updated_at is distinct from expected_updated_at then raise exception 'Match changed; reload' using errcode='40001';end if;
 select * into e from public.olympia_events where id=event_id and published and event_status<>'cancelled';
 if not found or team_a_name is null or team_b_name is null or length(btrim(team_a_name)) not between 1 and 120 or length(btrim(team_b_name)) not between 1 and 120 or lower(btrim(team_a_name))=lower(btrim(team_b_name)) or length(match_stage)>120 or length(confirmed_venue)>180 then raise exception 'Invalid fixture' using errcode='22023';end if;
 if confirmed_start is not null then
  local_day:=(confirmed_start at time zone 'Asia/Kolkata')::date;
  if local_day<make_date(2026,12,e.start_day) or local_day>make_date(2026,12,e.end_day) then raise exception 'Date outside event window' using errcode='22023';end if;
 end if;
 sport_changed:=m.sport<>e.sport;
 if sport_changed and (m.score_summary is not null or m.cricket_state is not null) and allow_score_reset is not true then raise exception 'Confirm scoring reset when changing sport' using errcode='22023';end if;
 update public.olympia_matches set event_id=e.id,sport=e.sport,category=e.category,team_a=btrim(team_a_name),team_b=btrim(team_b_name),stage=nullif(btrim(match_stage),''),starts_at=confirmed_start,venue=coalesce(nullif(btrim(confirmed_venue),''),e.venue),
 score_summary=case when sport_changed then null else m.score_summary end,
 cricket_state=case when sport_changed then null else m.cricket_state end,
 match_status=case when sport_changed or local_day is distinct from (now() at time zone 'Asia/Kolkata')::date then 'upcoming' else m.match_status end
 where id=match_id;
 if sport_changed then update public.olympia_results set published=false where fixture_id=match_id;
 else update public.olympia_results set category=e.category,winner=case when winner=m.team_a then btrim(team_a_name) when winner=m.team_b then btrim(team_b_name) else winner end,runner_up=case when runner_up=m.team_a then btrim(team_a_name) when runner_up=m.team_b then btrim(team_b_name) else runner_up end where fixture_id=match_id;end if;
end;$$;
create or replace function public.manage_olympia_fixture(match_id uuid,operation text,expected_updated_at timestamptz)
returns void language plpgsql security definer set search_path='' as $$
declare m public.olympia_matches%rowtype; score jsonb; today date;
begin
 if not (public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Approved editor required' using errcode='42501';end if;
 if operation is null or operation not in ('undo_result','remove') then raise exception 'Invalid operation' using errcode='22023';end if;
 select * into m from public.olympia_matches where id=match_id and published for update;
 if not found or m.updated_at is distinct from expected_updated_at then raise exception 'Match changed; reload' using errcode='40001';end if;
 if operation='remove' then
  update public.olympia_matches set published=false where id=match_id;
 else
  if m.score_summary like 'OLYMPIA_SCORE:%' then score:=substring(m.score_summary from 15)::jsonb;end if;
  if not (coalesce((score->>'verified')::boolean,false) or coalesce((m.cricket_state->>'verified')::boolean,false)) then raise exception 'No verified result to undo' using errcode='22023';end if;
  today:=(now() at time zone 'Asia/Kolkata')::date;
  update public.olympia_matches set
   score_summary=case when m.cricket_state is not null then m.score_summary else 'OLYMPIA_SCORE:'||((score-'verified'-'declaredAt')||'{"outcome":"ongoing"}'::jsonb)::text end,
   cricket_state=case when m.cricket_state is not null then m.cricket_state-'verified'-'declaredAt' else null end,
   match_status=case when (m.starts_at at time zone 'Asia/Kolkata')::date=today and m.match_status='live' then 'live' else 'upcoming' end
  where id=match_id;
 end if;
 -- Curated entries explicitly linked to this fixture follow its withdrawal.
 update public.olympia_results set published=false where fixture_id=match_id;
end;$$;
create or replace function public.set_olympia_match_live(match_id uuid,new_status text,expected_updated_at timestamptz)
returns void language plpgsql security definer set search_path='' as $$
declare m public.olympia_matches%rowtype; score jsonb; today date; allowed_today boolean;
begin
 if not (public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Approved editor required' using errcode='42501';end if;
 if new_status is null or new_status not in ('live','upcoming') then raise exception 'Invalid coverage status' using errcode='22023';end if;
 select * into m from public.olympia_matches where id=match_id and published for update;
 if not found or m.updated_at is distinct from expected_updated_at then raise exception 'Match changed; reload' using errcode='40001';end if;
 if m.score_summary like 'OLYMPIA_SCORE:%' then score:=substring(m.score_summary from 15)::jsonb;end if;
 if coalesce((score->>'verified')::boolean,false) or coalesce((m.cricket_state->>'verified')::boolean,false) then raise exception 'Undo the verified result first' using errcode='22023';end if;
 today:=(now() at time zone 'Asia/Kolkata')::date;
 if new_status='live' then
  if m.starts_at is not null then allowed_today:=(m.starts_at at time zone 'Asia/Kolkata')::date=today;
  else select exists(select 1 from public.olympia_events e where e.published and e.event_status<>'cancelled' and (e.id=m.event_id or (m.event_id is null and e.sport=m.sport and e.category=m.category)) and today between make_date(2026,12,e.start_day) and make_date(2026,12,e.end_day)) into allowed_today;end if;
  if allowed_today is not true then raise exception 'Only today fixtures can start live' using errcode='22023';end if;
 end if;
 update public.olympia_matches set match_status=new_status where id=match_id;
end;$$;
revoke all on function public.edit_olympia_fixture(uuid,text,text,text,text,timestamptz,text,timestamptz,boolean) from public,anon;
revoke all on function public.manage_olympia_fixture(uuid,text,timestamptz) from public,anon;
grant execute on function public.edit_olympia_fixture(uuid,text,text,text,text,timestamptz,text,timestamptz,boolean) to authenticated;
grant execute on function public.manage_olympia_fixture(uuid,text,timestamptz) to authenticated;
commit;
