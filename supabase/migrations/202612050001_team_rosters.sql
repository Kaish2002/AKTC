begin;
create or replace function public.valid_olympia_members(members jsonb) returns boolean
language plpgsql immutable set search_path='' as $$
begin
 if members is null or jsonb_typeof(members)<>'array' then return false;end if;
 if jsonb_array_length(members)>24 then return false;end if;
 if exists(select 1 from jsonb_array_elements(members) p where jsonb_typeof(p)<>'object'
  or jsonb_typeof(p->'name') is distinct from 'string' or length(btrim(p->>'name')) not between 1 and 100
  or jsonb_typeof(p->'role') is distinct from 'string' or p->>'role' not in ('player','captain','vice-captain')
  or p-'name'-'role'<>'{}'::jsonb) then return false;end if;
 if (select count(*)<>count(distinct lower(btrim(p->>'name'))) from jsonb_array_elements(members) p) then return false;end if;
 if (select count(*) from jsonb_array_elements(members) p where p->>'role'='captain')>1
  or (select count(*) from jsonb_array_elements(members) p where p->>'role'='vice-captain')>1 then return false;end if;
 return true;
end $$;
create table if not exists public.olympia_teams(
 id uuid primary key default gen_random_uuid(),sport text not null default 'volleyball' check(sport='volleyball'),
 category text not null check(category in ('Boys','Girls')),name text not null check(length(btrim(name)) between 1 and 120),
 members jsonb not null default '[]'::jsonb check(public.valid_olympia_members(members)),
 updated_at timestamptz not null default now()
);
create unique index if not exists olympia_teams_identity on public.olympia_teams(sport,category,lower(btrim(name)));
alter table public.olympia_teams enable row level security;
revoke all on public.olympia_teams from anon,authenticated;
grant select on public.olympia_teams to anon,authenticated;
drop policy if exists public_team_read on public.olympia_teams;
create policy public_team_read on public.olympia_teams for select to anon,authenticated using(true);
drop trigger if exists audit_changes on public.olympia_teams;
create trigger audit_changes before insert or update on public.olympia_teams for each row execute function public.olympia_audit_change();
create or replace function public.save_olympia_team(team_id uuid,team_name text,team_category text,team_members jsonb,expected_updated_at timestamptz)
returns uuid language plpgsql security definer set search_path='' as $$
declare current_team public.olympia_teams%rowtype; saved_id uuid;
begin
 if not (public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Approved editor required' using errcode='42501';end if;
 if team_name is null or length(btrim(team_name)) not between 1 and 120 or team_category is null or team_category not in ('Boys','Girls') or not public.valid_olympia_members(team_members) then raise exception 'Invalid team or members' using errcode='22023';end if;
 if team_id is null then
  insert into public.olympia_teams(name,category,members) values(btrim(team_name),team_category,team_members) returning id into saved_id;
 else
  select * into current_team from public.olympia_teams where id=team_id for update;
  if not found or current_team.updated_at is distinct from expected_updated_at then raise exception 'Team changed; reload' using errcode='40001';end if;
  update public.olympia_teams set name=btrim(team_name),category=team_category,members=team_members where id=team_id returning id into saved_id;
 end if;
 return saved_id;
end $$;
revoke all on function public.save_olympia_team(uuid,text,text,jsonb,timestamptz) from public,anon;
grant execute on function public.save_olympia_team(uuid,text,text,jsonb,timestamptz) to authenticated;
-- Insert the supplied squads once; reruns never overwrite editor changes.
insert into public.olympia_teams(name,category,members) values
('2023','Boys','[{"name":"Altaf Khan","role":"captain"},{"name":"Matloob Alam","role":"player"},{"name":"Tausif","role":"player"},{"name":"Abdullah Faisal","role":"player"},{"name":"Mohd Zahid","role":"vice-captain"},{"name":"Zahid Imdad","role":"player"},{"name":"Rayyan Ahmad","role":"player"},{"name":"Mohd Yasir","role":"player"}]'),
('2026','Boys','[{"name":"Mohammad Tauheed","role":"captain"},{"name":"Aabid Rashid","role":"vice-captain"},{"name":"Mohd Aman","role":"player"},{"name":"Fauzan Hamid","role":"player"},{"name":"Sahil Ansari","role":"player"},{"name":"Sharif Afzal","role":"player"},{"name":"Andur Raheem","role":"player"},{"name":"Mohd Saad","role":"player"}]')
on conflict do nothing;
insert into public.olympia_teams(name,category) select name,'Boys' from unnest(array['2021','2022','2024','2025','Teachers','PG']) name on conflict do nothing;
update public.olympia_events set time_label='10:30 AM onwards'
where id in ('g-chess','g-carrom','g-ludo') and category='Girls' and start_day=5 and end_day=5;
notify pgrst,'reload schema';
commit;
