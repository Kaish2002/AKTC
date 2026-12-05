begin;
-- Add the supplied Match C poster notification without changing match records.
insert into public.olympia_announcements(id,title,body,pinned,published) values
('dec05002-0000-4000-8000-000000000003','Match C result · 2024 win 2–0 against 2026','Boys’ Volleyball · 5 December 2026
2024 defeated 2026 in straight sets: 15–8, 15–11.
Next up: Semifinal 2 at 2:50 PM IST against the 2022 batch.
Good game, 2026 batch. Respect to the team.',false,true)
on conflict(id) do nothing;
commit;
