begin;
insert into public.olympia_announcements(id,title,body,pinned,published) values
('dec05002-0000-4000-8000-000000000004','Semifinal 2 result · 2024 beat 2022, 2–1','Boys’ Volleyball · 5 December 2026
2024 came back to defeat 2022 and reach the final.
Set scores (2024–2022): 11–15, 15–1, 15–6.
Next up: The Final at 3:40 PM IST against the winner of Semifinal 1.
Good game, 2022 batch. Respect to the captain.',false,true)
on conflict(id) do nothing;
commit;
