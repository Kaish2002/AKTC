begin;
alter table public.olympia_matches add column cricket_state jsonb;
alter table public.olympia_matches add constraint cricket_state_shape check(cricket_state is null or (sport='cricket' and jsonb_typeof(cricket_state)='object' and cricket_state->>'version'='1' and jsonb_typeof(cricket_state->'innings')='array' and jsonb_array_length(cricket_state->'innings') between 1 and 2 and octet_length(cricket_state::text)<=2000000));
create function public.update_olympia_cricket(match_id uuid,new_state jsonb,new_summary text,expected_updated_at timestamptz) returns timestamptz language plpgsql security definer set search_path='' as $$
declare saved timestamptz;
begin
 if not(public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Score editing access required' using errcode='42501';end if;
 if new_state is null or length(new_summary)>500 then raise exception 'Invalid cricket score' using errcode='22023';end if;
 update public.olympia_matches set cricket_state=new_state,score_summary=new_summary
 where id=match_id and published and sport='cricket' and updated_at=expected_updated_at returning updated_at into saved;
 if not found then raise exception 'Match changed or unavailable' using errcode='40001';end if;
 return saved;
end;$$;
revoke all on function public.update_olympia_cricket(uuid,jsonb,text,timestamptz) from public,anon;
grant execute on function public.update_olympia_cricket(uuid,jsonb,text,timestamptz) to authenticated;
create or replace function public.update_olympia_score(match_id uuid,new_score text,expected_updated_at timestamptz) returns void language plpgsql security definer set search_path='' as $$
begin
 if not(public.is_olympia_editor() or public.is_olympia_admin()) then raise exception 'Approved score editing access required' using errcode='42501';end if;
 if length(new_score)>500 then raise exception 'Score exceeds 500 characters' using errcode='22001';end if;
 update public.olympia_matches set score_summary=nullif(btrim(new_score),'') where id=match_id and published and cricket_state is null and updated_at=expected_updated_at;
 if not found then raise exception 'Fixture changed or uses structured scoring; reload' using errcode='40001';end if;
end;$$;
commit;
