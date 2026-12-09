begin;
do $$
declare m public.olympia_matches%rowtype; lineup jsonb:='{"a": [{"name": "Mohd. Wahid", "role": "captain"}, {"name": "Mohd. Arif", "role": "player"}, {"name": "Fahad Khan", "role": "player"}, {"name": "Mohd. Aman", "role": "player"}, {"name": "Md. Qamar", "role": "player"}, {"name": "Khan Nasrullah", "role": "player"}, {"name": "Gauhar", "role": "vice-captain"}, {"name": "Aamir Aazam", "role": "player"}, {"name": "Hassan", "role": "player"}, {"name": "Naseem", "role": "player"}, {"name": "Mohd. Shahid 22", "role": "player"}], "b": [{"name": "Abdul Qadir", "role": "player"}, {"name": "Abu Saad", "role": "captain"}, {"name": "Absar Aalam", "role": "player"}, {"name": "Abu Shad", "role": "player"}, {"name": "Mohd. Shahid 24", "role": "player"}, {"name": "Mohd. Zishan", "role": "player"}, {"name": "Sohail Ahmad", "role": "player"}, {"name": "Mohd. Aazam", "role": "player"}, {"name": "Mohd. Shariq", "role": "player"}, {"name": "Shaukat Ali", "role": "player"}, {"name": "Mohd. Hanzala", "role": "player"}]}'::jsonb;
begin
 perform 1 from public.olympia_events where id='b-cri' and sport='cricket' and category='Boys' and published for update;
 if not found then raise exception 'Cricket event unavailable';end if;
 if exists(select 1 from public.olympia_matches where published and sport='cricket' and category='Boys' and id<>'dec09001-0000-4000-8000-000000000001' and ((team_a='2022' and team_b='2024') or(team_a='2024' and team_b='2022'))) then raise exception 'Semifinal pairing already exists; review before adding duplicate';end if;
 select * into m from public.olympia_matches where id='dec09001-0000-4000-8000-000000000001' for update;
 if found then
  if m.team_a<>'2022' or m.team_b<>'2024' or m.cricket_lineups is distinct from lineup then raise exception 'Semifinal changed; review before overwriting';end if;
 else
  insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,match_status,published,cricket_lineups)
  values('dec09001-0000-4000-8000-000000000001','b-cri','cricket','Boys','2022','2024','Team · Semi-final · SF1','2026-12-09T09:00:00+05:30','Willingdon Cricket Ground','upcoming',true,lineup);
 end if;
end $$;
commit;
