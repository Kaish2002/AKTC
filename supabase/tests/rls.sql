-- Run after migration + seed in the SQL Editor. Always rolls back probe data.
begin;
insert into public.olympia_events(id,sport,category,start_day,end_day,published)
values('rls-probe-private','cricket','Boys',7,10,false);
set local role anon;
do $$ begin
 if exists(select 1 from public.olympia_events where id='rls-probe-private') then raise exception 'FAIL: draft readable anonymously';end if;
 begin
  insert into public.olympia_events(id,sport,category,start_day,end_day,published) values('rls-probe-anon','cricket','Boys',7,10,false);
  raise exception 'FAIL: anonymous insert permitted';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"user_unapproved_policy_probe","role":"authenticated"}',true);
do $$ declare changed int; begin
 if public.is_olympia_admin() then raise exception 'FAIL: unapproved account is admin';end if;
 if exists(select 1 from public.olympia_events where id='rls-probe-private') then raise exception 'FAIL: unapproved user reads drafts';end if;
 begin
  insert into public.olympia_events(id,sport,category,start_day,end_day,published) values('rls-probe-user','cricket','Boys',7,10,false);
  raise exception 'FAIL: unapproved user can insert';
 exception when insufficient_privilege then null;
 end;
 update public.olympia_events set published=true where id='rls-probe-private';
 get diagnostics changed=row_count;
 if changed<>0 then raise exception 'FAIL: unapproved user can update';end if;
 begin
  insert into public.olympia_admins(clerk_user_id) values('user_unapproved_policy_probe');
  raise exception 'FAIL: user can grant own admin membership';
 exception when insufficient_privilege then null;
 end;
end $$;
rollback;
