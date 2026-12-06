begin;
update public.olympia_events set time_label='9:00 AM'
where id='b-cri' and category='Boys' and sport='cricket' and published;
do $$
begin
 if not exists(select 1 from public.olympia_events where id='b-cri' and published and time_label='9:00 AM') then raise exception 'Cricket event changed; review before publishing start time';end if;
 if (select count(*) from public.olympia_events where id in ('g-dod','g-relay-race','g-sack-race','g-lemon-race') and category='Girls' and published and start_day=7 and end_day=7)<>4 then raise exception 'Girls Day 3 event dates need review';end if;
end $$;
commit;
