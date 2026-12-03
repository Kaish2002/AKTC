-- Owner-run permission probes. All probe data and membership changes roll back.
begin;
insert into public.olympia_editors(slot,clerk_user_id)
values(5,'user_score_editor_probe')
on conflict(slot) do update set clerk_user_id=excluded.clerk_user_id,active=true;
insert into public.olympia_matches(id,sport,category,team_a,team_b,published)
values('b95f4da0-1819-49b8-95c7-c9c22dc5c201','cricket','Boys','Probe A','Probe B',true),
('b95f4da0-1819-49b8-95c7-c9c22dc5c202','cricket','Boys','Draft A','Draft B',false);
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"user_score_editor_probe","role":"authenticated"}',true);
do $$ declare version timestamptz; changed integer; begin
 if not public.is_olympia_editor() or public.is_olympia_admin() then raise exception 'FAIL: editor role';end if;
 if exists(select 1 from public.olympia_matches where id='b95f4da0-1819-49b8-95c7-c9c22dc5c202') then raise exception 'FAIL: editor reads drafts';end if;
 select updated_at into version from public.olympia_matches where id='b95f4da0-1819-49b8-95c7-c9c22dc5c201';
 perform public.update_olympia_score('b95f4da0-1819-49b8-95c7-c9c22dc5c201','125/3 (16 overs)',version);
 if not exists(select 1 from public.olympia_matches where id='b95f4da0-1819-49b8-95c7-c9c22dc5c201' and score_summary='125/3 (16 overs)' and team_a='Probe A' and published) then raise exception 'FAIL: score update';end if;
 begin
  perform public.update_olympia_score('b95f4da0-1819-49b8-95c7-c9c22dc5c201','stale overwrite',version-interval '1 second');
  raise exception 'FAIL: stale overwrite permitted';
 exception when serialization_failure then null;end;
 begin
  perform public.update_olympia_score('b95f4da0-1819-49b8-95c7-c9c22dc5c202','draft score',version);
  raise exception 'FAIL: editor updates draft';
 exception when serialization_failure then null;end;
 update public.olympia_matches set team_a='Tampered',published=false where id='b95f4da0-1819-49b8-95c7-c9c22dc5c201';
 get diagnostics changed=row_count;
 if changed<>0 then raise exception 'FAIL: editor changes fixture';end if;
 begin
  insert into public.olympia_matches(sport,category,team_a,team_b) values('cricket','Boys','New A','New B');
  raise exception 'FAIL: editor creates fixture';
 exception when insufficient_privilege then null;end;
 begin
  insert into public.olympia_admins(clerk_user_id) values('user_score_editor_probe');
  raise exception 'FAIL: editor promotes self';
 exception when insufficient_privilege then null;end;
 begin
  update public.olympia_editors set active=true;
  raise exception 'FAIL: editor manages memberships';
 exception when insufficient_privilege then null;end;
end $$;
reset role;
update public.olympia_editors set active=false where slot=5;
set local role authenticated;
do $$ begin
 begin
  perform public.update_olympia_score('b95f4da0-1819-49b8-95c7-c9c22dc5c201','revoked',now());
  raise exception 'FAIL: inactive editor writes';
 exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claims','{"sub":"user_unapproved_probe","role":"authenticated"}',true);
do $$ begin
 begin
  perform public.update_olympia_score('b95f4da0-1819-49b8-95c7-c9c22dc5c201','unapproved',now());
  raise exception 'FAIL: unapproved user writes';
 exception when insufficient_privilege then null;end;
end $$;
rollback;
