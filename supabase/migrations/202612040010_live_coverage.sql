begin;
-- Editors can explicitly start/pause coverage, without changing fixture details.
create or replace function public.set_olympia_match_live(match_id uuid,new_status text,expected_updated_at timestamptz)
returns void language plpgsql security definer set search_path='' as $$
declare m public.olympia_matches%rowtype; score jsonb;
begin
 if not (public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Approved editor required' using errcode='42501';end if;
 if new_status is null or new_status not in ('live','upcoming') then raise exception 'Invalid coverage status' using errcode='22023';end if;
 select * into m from public.olympia_matches where id=match_id and published for update;
 if not found or m.updated_at is distinct from expected_updated_at then raise exception 'Match changed; reload' using errcode='40001';end if;
 if m.score_summary like 'OLYMPIA_SCORE:%' then
  begin score:=substring(m.score_summary from 15)::jsonb;exception when others then score:=null;end;
 end if;
 if coalesce((score->>'verified')::boolean,false) or coalesce((m.cricket_state->>'verified')::boolean,false) then raise exception 'Verified result already declared' using errcode='22023';end if;
 update public.olympia_matches set match_status=new_status where id=match_id;
end;$$;
revoke all on function public.set_olympia_match_live(uuid,text,timestamptz) from public,anon;
grant execute on function public.set_olympia_match_live(uuid,text,timestamptz) to authenticated;
-- Clearly labelled demos, separate from the official bracket and champion awards.
insert into public.olympia_matches(id,sport,category,team_a,team_b,stage,starts_at,venue,match_status,published,score_summary) values
('dec04010-0000-4000-8000-000000000001','volleyball','Boys','Demo Green','Demo Gold','TEST ONLY · Team · Live demonstration',now(),'Online demo · no physical match','live',true,'OLYMPIA_SCORE:{"v":1,"a":null,"b":null,"sets":[[12,9]],"outcome":"ongoing","note":"TEST ONLY"}'),
('dec04010-0000-4000-8000-000000000002','carrom','Girls','Demo Winner','Demo Runner-up','TEST ONLY · Winner announcement',now(),'Online demo · no physical match','live',true,'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome','a','note','TEST ONLY','verified',true,'declaredAt',to_char(now() at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))::text),
('dec04010-0000-4000-8000-000000000003','carrom','Girls','Demo Completed','Demo Opponent','TEST ONLY · Completed demonstration',now()-interval '10 minutes','Online demo · no physical match','completed',true,'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome','a','note','TEST ONLY','verified',true,'declaredAt',to_char((now()-interval '6 minutes') at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))::text),
('dec04010-0000-4000-8000-000000000004','badminton','Boys','Demo Next A','Demo Next B','TEST ONLY · Upcoming demonstration',(((now() at time zone 'Asia/Kolkata')::date+1)+time '10:00') at time zone 'Asia/Kolkata','Online demo · no physical match','upcoming',true,null)
on conflict(id) do nothing;
commit;
