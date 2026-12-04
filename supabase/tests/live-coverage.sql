begin;
do $$
declare editor text; m public.olympia_matches%rowtype; changed public.olympia_matches%rowtype; version timestamptz;
begin
 if has_function_privilege('anon','public.set_olympia_match_live(uuid,text,timestamptz)','execute') then raise exception 'Anonymous access must be denied';end if;
 select clerk_user_id into editor from public.olympia_editors where active order by slot limit 1;
 if editor is null then raise exception 'An active editor is required for coverage probes';end if;
 select * into m from public.olympia_matches where id='dec04010-0000-4000-8000-000000000001';
 perform set_config('request.jwt.claims',jsonb_build_object('sub','user_coverage_unknown','role','authenticated')::text,true);
 begin perform public.set_olympia_match_live(m.id,'upcoming',m.updated_at);raise exception 'Unapproved access succeeded';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',editor,'role','authenticated')::text,true);
 begin perform public.set_olympia_match_live(m.id,'completed',m.updated_at);raise exception 'Invalid status succeeded';exception when invalid_parameter_value then null;end;
 perform public.set_olympia_match_live(m.id,'upcoming',m.updated_at);
 select * into changed from public.olympia_matches where id=m.id;
 if changed.match_status<>'upcoming' or (to_jsonb(changed)-'match_status'-'updated_at') is distinct from (to_jsonb(m)-'match_status'-'updated_at') then raise exception 'Coverage RPC changed other fixture fields';end if;
 begin perform public.set_olympia_match_live(m.id,'live',m.updated_at);raise exception 'Stale write succeeded';exception when serialization_failure then null;end;
 perform public.set_olympia_match_live(m.id,'live',changed.updated_at);
 select updated_at into version from public.olympia_matches where id='dec04010-0000-4000-8000-000000000002';
 begin perform public.set_olympia_match_live('dec04010-0000-4000-8000-000000000002','upcoming',version);raise exception 'Verified result coverage changed';exception when invalid_parameter_value then null;end;
end $$;
rollback;
