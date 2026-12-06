begin;
-- Girls Relay Race, Sack Race and Lemon Race are played today (Mon 7 Dec) instead of 8 Dec.
update public.olympia_events set start_day=7,end_day=7
where id in ('g-relay-race','g-sack-race','g-lemon-race') and category='Girls' and published;
do $$
begin
 if (select count(*) from public.olympia_events where id in ('g-relay-race','g-sack-race','g-lemon-race') and category='Girls' and published and start_day=7 and end_day=7)<>3 then
  raise exception 'Girls races schedule changed; review before publishing';
 end if;
end $$;
commit;
