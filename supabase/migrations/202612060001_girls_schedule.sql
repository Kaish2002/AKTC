begin;
-- Withdraw the girls’ Table Tennis event, preserving the boys’ event and historical data.
update public.olympia_events set published=false
where category='Girls' and sport='table-tennis';
update public.olympia_events set time_label='10:00 AM onwards'
where id='g-kho' and category='Girls' and sport='kho-kho' and start_day=6 and end_day=6 and published;
do $$
begin
 if not exists(select 1 from public.olympia_events where id='g-kho' and category='Girls' and published and time_label='10:00 AM onwards') then
  raise exception 'Girls Kho Kho schedule changed; review before publishing';
 end if;
end $$;
commit;
