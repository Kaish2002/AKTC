-- Reset only the final's leftover test scoring; preserve its official fixture.
begin;
do $$
declare fixture public.olympia_matches%rowtype;
begin
 select * into strict fixture from public.olympia_matches
 where id='06a97232-1ce0-4543-bd6f-9f7ed3ac2b25' for update;
 if fixture.sport<>'volleyball' or fixture.category<>'Boys'
    or fixture.team_a<>'Winner of SF1' or fixture.team_b<>'Winner of SF2'
    or fixture.starts_at<>'2026-12-05T10:10:00Z'::timestamptz
    or fixture.match_status<>'upcoming' then
  raise exception 'Final fixture changed; review before resetting';
 end if;
 -- Idempotent reruns are safe; refuse to clear any newer scoring update.
 if fixture.score_summary is not null and fixture.updated_at<>'2026-12-04T16:34:43.537988Z'::timestamptz then
  raise exception 'Final score changed; review before resetting';
 end if;
 update public.olympia_matches set match_status='upcoming',score_summary=null,cricket_state=null
 where id=fixture.id;
 update public.olympia_results set published=false where fixture_id=fixture.id and published;
end $$;
commit;
