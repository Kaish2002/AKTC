begin;
insert into public.olympia_announcements(id,title,body,pinned,published) values
('dec05002-0000-4000-8000-000000000007','Volleyball champions · Team 2023','Boys’ Volleyball · 5 December 2026
Team 2023 beat the 2024 batch in the final, 2–0 in sets: 17–15, 15–10.
Unbeaten all day · Champions of Olympia 2026.',false,true),
('dec05002-0000-4000-8000-000000000008','Carrom Doubles champions · Mantasha & Atiya','Girls’ Carrom · 5 December 2026
Mantasha & Atiya defeated Amina & Saniya in the doubles final.
Venue: College Room No. 26.',false,true),
('dec05002-0000-4000-8000-000000000009','Carrom Singles result · Mantasha beat Zainab','Girls’ Carrom · 5 December 2026
Singles · Round of 16
Winner: Mantasha · Runner-up: Zainab
Venue: College Room No. 26.',false,true),
('dec05002-0000-4000-8000-000000000010','Chess champion · Rahila, Batch 2022','Girls’ Chess · 5 December 2026
Champion: Rahila, Batch 2022 · Runner-up: Namra
3 games · 3 wins · Unbeaten all day.
Venue: College Room No. 26.',false,true)
on conflict(id) do nothing;
commit;
