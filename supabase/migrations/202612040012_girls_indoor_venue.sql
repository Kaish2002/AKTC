begin;
update public.olympia_events set venue='COLLEGE ROOM NO 26'
where id in ('g-chess','g-carrom','g-ludo') and category='Girls' and start_day=5 and end_day=5;
update public.olympia_matches set venue='COLLEGE ROOM NO 26'
where published and category='Girls' and sport in ('chess','carrom','ludo')
 and (starts_at at time zone 'Asia/Kolkata')::date='2026-12-05';
commit;
