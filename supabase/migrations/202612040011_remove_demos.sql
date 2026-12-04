begin;
-- Retain audit history while removing all demonstrations from public coverage.
update public.olympia_matches set published=false
where published and (concat_ws(' ',stage,team_a,team_b) ~* '\m(test|trial|practice|demo|demonstration)\M'
 or id in ('dec04010-0000-4000-8000-000000000001','dec04010-0000-4000-8000-000000000002','dec04010-0000-4000-8000-000000000003','dec04010-0000-4000-8000-000000000004'));
update public.olympia_results set published=false
where published and concat_ws(' ',title,summary,winner,runner_up) ~* '\m(test|trial|practice|demo|demonstration)\M';
commit;
