begin;
update public.olympia_matches
set team_a=case when team_a='Tanveer (Batch 2021)' then 'Tanveer (Batch 2022)' else team_a end,
    team_b=case when team_b='Tanveer (Batch 2021)' then 'Tanveer (Batch 2022)' else team_b end
where published and sport='chess' and category='Boys'
 and (team_a='Tanveer (Batch 2021)' or team_b='Tanveer (Batch 2021)');
do $$
begin
 if (select count(*) from public.olympia_matches where published and sport='chess' and category='Boys' and (team_a='Tanveer (Batch 2022)' or team_b='Tanveer (Batch 2022)'))<>3 then
  raise exception 'Review Tanveer matches before completing batch correction';
 end if;
end $$;
commit;
