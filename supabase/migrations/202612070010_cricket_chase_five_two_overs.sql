begin;
do $$
declare m public.olympia_matches%rowtype;
begin
 select * into strict m from public.olympia_matches where id='73bc09a1-975c-4107-91c5-ab6f35634ba0' and published and sport='cricket' and team_a='2024' and team_b='2026' for update;
 if m.cricket_state->'innings'->1->'snapshot'->>'asOf'='7 December 2026, 11:38 AM IST · second innings · 5.2 overs' then return;end if;
 if m.cricket_state is null or jsonb_array_length(m.cricket_state->'innings')<>2 or jsonb_array_length(m.cricket_state->'innings'->1->'balls')<>0 or m.cricket_state->'innings'->1->'snapshot'->>'asOf' is distinct from '7 December 2026, 11:29 AM IST · second innings · 4 overs' or m.cricket_state->'innings'->0->'snapshot'->>'total'<>'94' or coalesce((m.cricket_state->>'verified')::boolean,false) then raise exception 'Scorecard changed; review before importing updated chase';end if;
 update public.olympia_matches set cricket_state=jsonb_set(m.cricket_state,'{innings,1,snapshot}','{"total": 60, "wickets": 0, "legal": 32, "striker": null, "nonStriker": null, "overBowler": "Adil Misbahi", "batting": [{"name": "Saad Anjum", "runs": 13, "balls": 16, "fours": 0, "sixes": 0, "dismissal": ""}, {"name": "Abdul Qadir", "runs": 30, "balls": 17, "fours": 5, "sixes": 0, "dismissal": ""}], "bowling": [{"name": "Sharif Afzal", "balls": 12, "runs": 25, "wickets": 0, "maidens": 0}, {"name": "Mohd Sajid", "balls": 6, "runs": 6, "wickets": 0, "maidens": 0}, {"name": "Adil Misbahi", "balls": 8, "runs": 16, "wickets": 0, "maidens": 0}, {"name": "Suhail Ahmad", "balls": 6, "runs": 12, "wickets": 0, "maidens": 0}], "extras": {"wide": 15, "no-ball": 1, "bye": 1, "leg-bye": 0}, "fall": [], "yetToBat": ["Absar (2k24)", "Abu Shad (c)", "Mohd Shariq", "Minhazul Haque (wk)", "Uzair", "Zeeshan", "Haidar Ali", "Shokat", "Md Aazam"], "asOf": "7 December 2026, 11:38 AM IST \u00b7 second innings \u00b7 5.2 overs"}'::jsonb),score_summary='2024: 60/0 (5.2/16 ov) · Target 95' where id=m.id;
end $$;
commit;
