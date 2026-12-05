begin;
insert into public.olympia_announcements(id,title,body,pinned,published) values
('dec05002-0000-4000-8000-000000000005','Match D result · PG beat 2021, 2–0','Boys’ Volleyball · 5 December 2026
PG defeated the 2021 batch in straight sets: 15–10, 15–11.
PG advanced to Semifinal 1 against the 2023 batch.
Good game, 2021 batch. Respect to the captain.',false,true),
('dec05002-0000-4000-8000-000000000006','Semifinal 1 result · 2023 beat PG, 2–0','Boys’ Volleyball · 5 December 2026
2023 defeated PG in straight sets: 16–14, 15–11.
Next up: The Final at 3:40 PM IST against the 2024 batch.
Good game, PG. Respect to the captain.',false,true)
on conflict(id) do nothing;
commit;
