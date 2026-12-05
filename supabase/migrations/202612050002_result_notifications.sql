begin;
-- Publish only the two supplied notification posters; do not alter match scoring.
insert into public.olympia_announcements(id,title,body,pinned,published) values
('dec05002-0000-4000-8000-000000000001','Match A result · 2023 win 2–0 against Teachers','Boys’ Volleyball · 5 December 2026
2023 defeated Teachers in straight sets: 15–6, 15–12.
Next up: Semifinal 1 at 2:00 PM IST against the winner of Match D.
Good game, Teachers. Respect to the captain.',false,true),
('dec05002-0000-4000-8000-000000000002','Match B result · 2022 win 2–0 against 2025','Boys’ Volleyball · 5 December 2026
2022 defeated 2025 in straight sets: 15–5, 15–6.
Next up: Semifinal 2 at 2:50 PM IST against the winner of Match C.
Good game, 2025 batch. Respect to the team.',false,true)
on conflict(id) do nothing;
commit;
