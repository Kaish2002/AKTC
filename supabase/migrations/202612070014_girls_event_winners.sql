begin;
do $$
declare r record;
begin
 for r in select * from jsonb_to_recordset('[{"id": "dec07014-0000-4000-8000-000000000001", "sport": "dodgeball", "event_id": "g-dod", "title": "Girls’ Dodgeball · Final · 7 December 2026", "winner": "Alina (Batch 2024)", "runner_up": "Saniya Ayesha (Batch 2023)", "summary": "Champion: Alina (2024). Runner-up: Saniya Ayesha (2023). Quarter-final 1: Saniya Ayesha (2023) beat Shazia (2025). Quarter-final 2: Noyra (2024) beat Zoha (2022). Quarter-final 3: Shaikh Falak (2025) beat Arshi Shakeel (2021). Alina (2024) advanced to the semi-final by walkover / bye. Semi-final 1: Saniya Ayesha beat Noyra. Semi-final 2: Alina beat Shaikh Falak. Final: Alina beat Saniya Ayesha."}, {"id": "dec07014-0000-4000-8000-000000000002", "sport": "lemon-race", "event_id": "g-lemon-race", "title": "Girls’ Lemon Race · Final · 7 December 2026", "winner": "Atiya (Batch 2023)", "runner_up": "Zainab Zohra (Batch 2025)", "summary": "1st: Atiya (2023). 2nd: Zainab Zohra (2025). 3rd: Yumna (2022). Other finalists: Shaziya (2023), Mahi (2022), Zainab (2022). Six runners competed in the final."}, {"id": "dec07014-0000-4000-8000-000000000003", "sport": "sack-race", "event_id": "g-sack-race", "title": "Girls’ Sack Race · Final · 7 December 2026", "winner": "Sumaiya (Batch 2023)", "runner_up": "Arshi Shakeel (Batch 2021)", "summary": "1st: Sumaiya (2023). 2nd: Arshi Shakeel (2021). 3rd: Dr. Amreen (PG Dip.). Other finalists: Alina (2024), Shaziya (2023). Five runners competed in the final."}]'::jsonb) as x(id uuid,sport text,event_id text,title text,winner text,runner_up text,summary text) loop
  perform 1 from public.olympia_events where id=r.event_id and sport=r.sport and category='Girls' and published for update;
  if not found then raise exception 'Girls event changed; review winners';end if;
  if exists(select 1 from public.olympia_results where sport=r.sport and category='Girls' and published and id<>r.id) then raise exception 'Result already exists; review before publishing a duplicate';end if;
  if exists(select 1 from public.olympia_matches where sport=r.sport and category='Girls' and published) then raise exception 'Fixtures already exist; reconcile before importing winner';end if;
  if exists(select 1 from public.olympia_results where id=r.id and (sport<>r.sport or category<>'Girls' or winner<>r.winner or runner_up is distinct from r.runner_up or summary is distinct from r.summary)) then raise exception 'Imported result changed; review before replacing';end if;
  insert into public.olympia_results(id,sport,category,title,winner,runner_up,summary,published) values(r.id,r.sport,'Girls',r.title,r.winner,r.runner_up,r.summary,true) on conflict(id) do nothing;
  update public.olympia_events set event_status='completed' where id=r.event_id;
 end loop;
end $$;
commit;
