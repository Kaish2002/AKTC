begin;
update public.olympia_events set venue='Room No. 26',published=true
where id in ('g-chess','g-carrom','g-ludo') and category='Girls' and start_day=5;
update public.olympia_events set published=true,start_day=5,end_day=5,venue='College',label='Inauguration & Volleyball'
where id='b-vol' and sport='volleyball' and category='Boys';
-- Withdraw only the requested practice fixture; preserve its score and audit history.
update public.olympia_matches set published=false
where id='62024025-0002-4000-8000-000000000001' and sport='cricket';
-- Keep any matching practice-result entry out of public results, if one was created.
update public.olympia_results set published=false
where sport='cricket' and title ilike '%practice%' and
(winner in ('Batch 2024','Batch 2025') or runner_up in ('Batch 2024','Batch 2025'));
commit;
