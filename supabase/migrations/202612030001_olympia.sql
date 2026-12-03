begin;
create table if not exists public.olympia_admins (
 clerk_user_id text primary key check (clerk_user_id like 'user_%'),
 active boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.olympia_admins enable row level security;
create policy organiser_can_read_own_membership on public.olympia_admins for select to authenticated using (clerk_user_id=(select auth.jwt()->>'sub'));
revoke all on public.olympia_admins from anon,authenticated;
grant select on public.olympia_admins to authenticated;
create or replace function public.is_olympia_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.olympia_admins where clerk_user_id=(select auth.jwt()->>'sub') and active);
$$;
revoke all on function public.is_olympia_admin() from public,anon;
grant execute on function public.is_olympia_admin() to authenticated;
create table if not exists public.olympia_sports (slug text primary key,name text not null);
create table if not exists public.olympia_events (
 id text primary key,
 sport text not null references public.olympia_sports(slug),
 category text not null check(category in ('Boys','Girls')),
 start_day smallint not null check(start_day between 5 and 13),
 end_day smallint not null check(end_day between 5 and 13 and end_day>=start_day),
 label text check(length(label)<=160),venue text check(length(venue)<=180),time_label text check(length(time_label)<=100),
 event_status text not null default 'scheduled' check(event_status in ('scheduled','live','completed','cancelled')),
 published boolean not null default false,updated_at timestamptz not null default now()
);
create table if not exists public.olympia_announcements (
 id uuid primary key default gen_random_uuid(),title text not null check(length(title) between 1 and 160),
 body text not null check(length(body) between 1 and 5000),pinned boolean not null default false,
 published boolean not null default false,published_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.olympia_matches (
 id uuid primary key default gen_random_uuid(),sport text not null references public.olympia_sports(slug),
 category text not null check(category in ('Boys','Girls')),team_a text not null check(length(team_a) between 1 and 120),team_b text not null check(length(team_b) between 1 and 120),
 stage text check(length(stage)<=120),starts_at timestamptz,venue text check(length(venue)<=180),
 score_summary text check(length(score_summary)<=500),match_status text not null default 'upcoming' check(match_status in ('upcoming','live','completed')),
 published boolean not null default false,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.olympia_results (
 id uuid primary key default gen_random_uuid(),sport text not null references public.olympia_sports(slug),category text not null check(category in ('Boys','Girls')),
 title text not null check(length(title) between 1 and 160),winner text not null check(length(winner) between 1 and 160),runner_up text check(length(runner_up)<=160),
 summary text check(length(summary)<=2000),published boolean not null default false,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.olympia_gallery (
 id uuid primary key default gen_random_uuid(),caption text not null check(length(caption) between 1 and 300),
 sport text references public.olympia_sports(slug),category text check(category in ('Boys','Girls')),event_day smallint check(event_day between 5 and 13),
 image_path text not null check(length(image_path)<=300),published boolean not null default false,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.olympia_audit_logs (
 id bigint generated always as identity primary key,actor text,table_name text not null,record_id text not null,
 operation text not null,previous_record jsonb,new_record jsonb,created_at timestamptz not null default now()
);
alter table public.olympia_audit_logs enable row level security;
revoke all on public.olympia_audit_logs from anon,authenticated;
grant select on public.olympia_audit_logs to authenticated;
create policy organisers_read_audit on public.olympia_audit_logs for select to authenticated using ((select public.is_olympia_admin()));
create or replace function public.olympia_audit_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' then new.updated_at=now(); end if;
 insert into public.olympia_audit_logs(actor,table_name,record_id,operation,previous_record,new_record)
 values(auth.jwt()->>'sub',tg_table_name,new.id::text,tg_op,case when tg_op='UPDATE' then to_jsonb(old) else null end,to_jsonb(new));
 return new;
end; $$;
revoke all on function public.olympia_audit_change() from public,anon,authenticated;
alter table public.olympia_sports enable row level security;
revoke all on public.olympia_sports from anon,authenticated;
grant select on public.olympia_sports to anon,authenticated;
create policy sports_are_public on public.olympia_sports for select to anon,authenticated using(true);
do $$ declare tbl text; begin
 foreach tbl in array array['olympia_events','olympia_announcements','olympia_matches','olympia_results','olympia_gallery'] loop
  execute format('alter table public.%I enable row level security',tbl);
  execute format('revoke all on public.%I from anon,authenticated',tbl);
  execute format('grant select on public.%I to anon,authenticated',tbl);
  execute format('grant insert,update on public.%I to authenticated',tbl);
  execute format('create policy public_published_read on public.%I for select to anon using(published)',tbl);
  execute format('create policy authenticated_read on public.%I for select to authenticated using(published or (select public.is_olympia_admin()))',tbl);
  execute format('create policy organiser_insert on public.%I for insert to authenticated with check((select public.is_olympia_admin()))',tbl);
  execute format('create policy organiser_update on public.%I for update to authenticated using((select public.is_olympia_admin())) with check((select public.is_olympia_admin()))',tbl);
  execute format('create trigger audit_changes before insert or update on public.%I for each row execute function public.olympia_audit_change()',tbl);
 end loop;
end $$;
create index if not exists olympia_events_published on public.olympia_events(published,start_day);
create index if not exists olympia_announcements_published on public.olympia_announcements(published,pinned,published_at);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('olympia-gallery','olympia-gallery',false,6291456,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
create policy published_olympia_photo_read on storage.objects for select to anon using(bucket_id='olympia-gallery' and exists(select 1 from public.olympia_gallery where image_path=name and published));
create policy organiser_olympia_photo_read on storage.objects for select to authenticated using(bucket_id='olympia-gallery' and ((select public.is_olympia_admin()) or exists(select 1 from public.olympia_gallery where image_path=name and published)));
create policy organiser_olympia_photo_upload on storage.objects for insert to authenticated with check(bucket_id='olympia-gallery' and (select public.is_olympia_admin()));
commit;
