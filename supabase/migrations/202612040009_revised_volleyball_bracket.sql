begin;
-- Replacement 5 December poster: A/D and B/C feed the semifinals.
-- Reuse fixture identities, preserving scoring and audit history.
update public.olympia_matches as m
set team_a=v.team_a,team_b=v.team_b,stage=v.stage,starts_at=v.starts_at::timestamptz,venue='College Campus',published=true
from (values
 ('7243611a-5e6d-4f18-9a5b-c7ee2e3dd7d7'::uuid,'2023','Teachers','Team · Quarter-final · A · 10:30 AM–11:10 AM IST','2026-12-05T10:30:00+05:30'),
 ('62429d99-ab51-4a5b-8989-b8309b46fa07'::uuid,'2022','2025','Team · Quarter-final · B · 11:20 AM–12:00 PM IST','2026-12-05T11:20:00+05:30'),
 ('3c78edda-6c30-4f34-9d8a-a5e2cf00e0a0'::uuid,'2024','2026','Team · Quarter-final · C · 12:10 PM–12:50 PM IST','2026-12-05T12:10:00+05:30'),
 ('b34f042b-f714-456a-bf0d-044626ac8604'::uuid,'2021','PG','Team · Quarter-final · D · 1:00 PM–1:40 PM IST','2026-12-05T13:00:00+05:30'),
 ('ecce3724-236f-42aa-9470-663928a1d378'::uuid,'Winner of A','Winner of D','Team · Semi-final · SF1 · 2:00 PM–2:40 PM IST','2026-12-05T14:00:00+05:30'),
 ('2769284f-50e0-4712-8ba2-9e5e8238ed1e'::uuid,'Winner of B','Winner of C','Team · Semi-final · SF2 · 2:50 PM–3:30 PM IST','2026-12-05T14:50:00+05:30'),
 ('06a97232-1ce0-4543-bd6f-9f7ed3ac2b25'::uuid,'Winner of SF1','Winner of SF2','Team · Final · 3:40 PM–4:20 PM IST','2026-12-05T15:40:00+05:30')
) as v(id,team_a,team_b,stage,starts_at)
where m.id=v.id and m.sport='volleyball' and m.category='Boys';
-- Withdraw other fixtures in this specific tournament; other sports/dates stay intact.
update public.olympia_matches set published=false
where published and sport='volleyball' and category='Boys'
 and (starts_at at time zone 'Asia/Kolkata')::date='2026-12-05'
 and id not in ('7243611a-5e6d-4f18-9a5b-c7ee2e3dd7d7','62429d99-ab51-4a5b-8989-b8309b46fa07','3c78edda-6c30-4f34-9d8a-a5e2cf00e0a0','b34f042b-f714-456a-bf0d-044626ac8604','ecce3724-236f-42aa-9470-663928a1d378','2769284f-50e0-4712-8ba2-9e5e8238ed1e','06a97232-1ce0-4543-bd6f-9f7ed3ac2b25');
commit;
