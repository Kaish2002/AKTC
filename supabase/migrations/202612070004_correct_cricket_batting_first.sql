begin;
do $$
declare m public.olympia_matches%rowtype;
begin
 select * into strict m from public.olympia_matches where id='73bc09a1-975c-4107-91c5-ab6f35634ba0' and published and sport='cricket' and team_a='2024' and team_b='2026' for update;
 if m.cricket_state is null or jsonb_array_length(m.cricket_state->'innings')<>1 or coalesce((m.cricket_state->>'verified')::boolean,false) then raise exception 'Expected an unfinished first innings; review before correcting batting team';end if;
 if m.cricket_state->>'firstBat'='a' then
  if m.score_summary not like '2024:%' then raise exception 'Score summary does not match the first innings; review before correcting';end if;
  update public.olympia_matches set cricket_state=jsonb_set(m.cricket_state,'{firstBat}','"b"'::jsonb),score_summary=regexp_replace(m.score_summary,'^2024:','2026:') where id=m.id;
 elsif m.cricket_state->>'firstBat'<>'b' then raise exception 'Unexpected batting team';end if;
end $$;
commit;
