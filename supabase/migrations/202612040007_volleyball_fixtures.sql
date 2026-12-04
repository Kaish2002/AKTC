begin;
-- Withdraw all trial fixtures and curated trial results, retaining audit history.
update public.olympia_matches set published=false
where published and (concat_ws(' ',stage,team_a,team_b) ~* '\m(test|trial|practice)\M'
 or id in ('62024025-0002-4000-8000-000000000001','db8fefd0-ce77-4e4a-bfcc-4ec69ee00ba7','d772aa69-0235-4406-bc4b-cbda6dbbcb09'));
update public.olympia_results set published=false
where published and concat_ws(' ',title,summary) ~* '\m(test|trial|practice)\M';
update public.olympia_events
set venue='College Campus',time_label='Inauguration 10:00 AM · Matches 10:30 AM–4:20 PM',label='Inauguration & Volleyball',start_day=5,end_day=5,published=true
where id='b-vol' and sport='volleyball' and category='Boys';
-- Organiser-confirmed bracket. Match 3 is 2023/Teachers; Match 4 is 2021/PG.
-- Reuse the existing fixtures and retain all scores and match status.
insert into public.olympia_matches(id,sport,category,team_a,team_b,stage,starts_at,venue,match_status,published) values
('3c78edda-6c30-4f34-9d8a-a5e2cf00e0a0', 'volleyball', 'Boys', '2024', '2026', 'Team · Quarter-final · Match 1 · 10:30 AM–11:10 AM IST', '2026-12-05T10:30:00+05:30', 'College Campus', 'upcoming', true),
('62429d99-ab51-4a5b-8989-b8309b46fa07', 'volleyball', 'Boys', '2022', '2025', 'Team · Quarter-final · Match 2 · 11:20 AM–12:00 PM IST', '2026-12-05T11:20:00+05:30', 'College Campus', 'upcoming', true),
('7243611a-5e6d-4f18-9a5b-c7ee2e3dd7d7', 'volleyball', 'Boys', '2023', 'Teachers', 'Team · Quarter-final · Match 3 · 12:10 PM–12:50 PM IST', '2026-12-05T12:10:00+05:30', 'College Campus', 'upcoming', true),
('b34f042b-f714-456a-bf0d-044626ac8604', 'volleyball', 'Boys', '2021', 'PG', 'Team · Quarter-final · Match 4 · 1:00 PM–1:40 PM IST', '2026-12-05T13:00:00+05:30', 'College Campus', 'upcoming', true),
('ecce3724-236f-42aa-9470-663928a1d378', 'volleyball', 'Boys', 'Winner of Match 1', 'Winner of Match 2', 'Team · Semi-final · SF1 · 2:00 PM–2:40 PM IST', '2026-12-05T14:00:00+05:30', 'College Campus', 'upcoming', true),
('2769284f-50e0-4712-8ba2-9e5e8238ed1e', 'volleyball', 'Boys', 'Winner of Match 3', 'Winner of Match 4', 'Team · Semi-final · SF2 · 2:50 PM–3:30 PM IST', '2026-12-05T14:50:00+05:30', 'College Campus', 'upcoming', true),
('06a97232-1ce0-4543-bd6f-9f7ed3ac2b25', 'volleyball', 'Boys', 'Winner of SF1', 'Winner of SF2', 'Team · Final · 3:40 PM–4:20 PM IST', '2026-12-05T15:40:00+05:30', 'College Campus', 'upcoming', true)
on conflict(id) do update set team_a=excluded.team_a,team_b=excluded.team_b,stage=excluded.stage,starts_at=excluded.starts_at,venue=excluded.venue,published=excluded.published;
commit;
