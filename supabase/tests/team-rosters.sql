begin;
do $$
declare editor text; team_id uuid; saved public.olympia_teams%rowtype;
begin
 if has_function_privilege('anon','public.save_olympia_team(uuid,text,text,jsonb,timestamptz)','execute') then raise exception 'Anonymous roster write allowed';end if;
 if has_table_privilege('authenticated','public.olympia_teams','update') or has_table_privilege('authenticated','public.olympia_teams','insert') then raise exception 'Direct roster write allowed';end if;
 if not public.valid_olympia_members('[]') or public.valid_olympia_members('{}') or public.valid_olympia_members('[{"name":"A","role":"captain"},{"name":"B","role":"captain"}]') or public.valid_olympia_members('[{"name":"A","role":"player"},{"name":" a ","role":"player"}]') or public.valid_olympia_members('[{"name":"A"}]') then raise exception 'Invalid member validation';end if;
 perform set_config('request.jwt.claims','{"sub":"user_unapproved_roster","role":"authenticated"}',true);
 begin perform public.save_olympia_team(null,'Roster probe','Boys','[]',null);raise exception 'Unauthorized save succeeded';exception when insufficient_privilege then null;end;
 select clerk_user_id into editor from public.olympia_editors where active order by slot limit 1;
 if editor is null then raise exception 'Active editor required';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',editor,'role','authenticated')::text,true);
 team_id:=public.save_olympia_team(null,'Roster probe','Girls','[{"name":"Probe Captain","role":"captain"}]',null);
 select * into saved from public.olympia_teams where id=team_id;
 if saved.category<>'Girls' or jsonb_array_length(saved.members)<>1 then raise exception 'Creation failed';end if;
 begin perform public.save_olympia_team(team_id,'Probe','Girls','[]','2000-01-01');raise exception 'Stale save succeeded';exception when serialization_failure then null;end;
 begin perform public.save_olympia_team(null,' roster PROBE ','Girls','[]',null);raise exception 'Duplicate team allowed';exception when unique_violation then null;end;
 begin perform public.save_olympia_team(team_id,'Probe','Girls','[{"name":"X","role":"coach"}]',saved.updated_at);raise exception 'Invalid role accepted';exception when invalid_parameter_value then null;end;
 perform public.save_olympia_team(team_id,'Updated probe','Girls','[{"name":"New Captain","role":"captain"},{"name":"Deputy","role":"vice-captain"}]',saved.updated_at);
 select * into saved from public.olympia_teams where id=team_id;
 if saved.name<>'Updated probe' or jsonb_array_length(saved.members)<>2 or saved.members->0->>'name'<>'New Captain' then raise exception 'Edit failed';end if;
 perform public.save_olympia_team(team_id,saved.name,'Girls','[]',saved.updated_at);
 if exists(select 1 from public.olympia_teams where id=team_id and members<>'[]') then raise exception 'Member removal failed';end if;
end $$;
rollback;
