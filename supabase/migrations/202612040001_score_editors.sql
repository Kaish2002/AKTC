begin;
-- Membership is managed only by the database owner. There are at most five editor slots.
create table public.olympia_editors (
 slot smallint primary key check(slot between 1 and 5),
 clerk_user_id text unique not null check(clerk_user_id like 'user_%'),
 display_name text generated always as ('Editor ' || slot::text) stored,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.olympia_editors enable row level security;
revoke all on public.olympia_editors from anon,authenticated;
grant select on public.olympia_editors to authenticated;
create policy editor_read_own_membership on public.olympia_editors for select to authenticated
 using(clerk_user_id=(select auth.jwt()->>'sub'));

create function public.is_olympia_editor() returns boolean
 language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.olympia_editors where clerk_user_id=(select auth.jwt()->>'sub') and active);
$$;
revoke all on function public.is_olympia_editor() from public,anon;
grant execute on function public.is_olympia_editor() to authenticated;

-- Existing table UPDATE policies remain admin-only. Editors have no direct write policy.
-- This narrow RPC can change only score_summary on an already published fixture.
create function public.update_olympia_score(match_id uuid,new_score text,expected_updated_at timestamptz)
 returns void language plpgsql security definer set search_path='' as $$
begin
 if not (public.is_olympia_editor() or public.is_olympia_admin()) then
  raise exception 'Approved score editing access required' using errcode='42501';
 end if;
 if length(new_score)>500 then
  raise exception 'Score exceeds 500 characters' using errcode='22001';
 end if;
 update public.olympia_matches
 set score_summary=nullif(btrim(new_score),'')
 where id=match_id and published and updated_at=expected_updated_at;
 if not found then
  raise exception 'Fixture unavailable or changed; reload before updating' using errcode='40001';
 end if;
end;
$$;
revoke all on function public.update_olympia_score(uuid,text,timestamptz) from public,anon;
grant execute on function public.update_olympia_score(uuid,text,timestamptz) to authenticated;
commit;
