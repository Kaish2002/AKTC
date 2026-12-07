begin;
do $$
declare m public.olympia_matches%rowtype;
begin
 select * into strict m from public.olympia_matches where id='73bc09a1-975c-4107-91c5-ab6f35634ba0' and published and sport='cricket' and team_a='2024' and team_b='2026' for update;
 if m.cricket_state->'innings'->1->'snapshot'->>'asOf'='7 December 2026, 11:20 AM IST · second innings · 2 overs' then return;end if;
 if m.cricket_state is null or jsonb_array_length(m.cricket_state->'innings')<>1 or jsonb_array_length(m.cricket_state->'innings'->0->'balls')<>0 or m.cricket_state->>'firstBat'<>'b' or (m.cricket_state->>'overs')::int<>16 or m.cricket_state->'innings'->0->'snapshot'->>'total'<>'94' or m.cricket_state->'innings'->0->'snapshot'->>'legal'<>'96' or coalesce((m.cricket_state->>'verified')::boolean,false) then raise exception 'Scorecard changed; review before importing second innings';end if;
 update public.olympia_matches set cricket_state=jsonb_set(m.cricket_state,'{innings}',(m.cricket_state->'innings') || jsonb_build_array(jsonb_build_object('snapshot','{"total": 18, "wickets": 0, "legal": 12, "striker": null, "nonStriker": null, "overBowler": "Mohd Sajid", "batting": [{"name": "Saad Anjum", "runs": 4, "balls": 7, "fours": 0, "sixes": 0, "dismissal": ""}, {"name": "Abdul Qadir", "runs": 7, "balls": 5, "fours": 1, "sixes": 0, "dismissal": ""}], "bowling": [{"name": "Sharif Afzal", "balls": 6, "runs": 12, "wickets": 0, "maidens": 0}, {"name": "Mohd Sajid", "balls": 6, "runs": 6, "wickets": 0, "maidens": 0}], "extras": {"wide": 7, "no-ball": 0, "bye": 0, "leg-bye": 0}, "fall": [], "yetToBat": ["Absar (2k24)", "Abu Shad (c)", "Mohd Shariq", "Minhazul Haque (wk)", "Uzair", "Zeeshan", "Haidar Ali", "Shokat", "Md Aazam"], "asOf": "7 December 2026, 11:20 AM IST \u00b7 second innings \u00b7 2 overs"}'::jsonb,'balls','[]'::jsonb))),score_summary='2024: 18/0 (2.0/16 ov) · Target 95',status='live' where id=m.id;
end $$;
commit;
