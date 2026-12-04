begin;
-- Organiser confirmed these were experiments: completed G/H and T/F,
-- plus the upcoming C/D pairing. Withdraw them without losing audit history.
update public.olympia_matches set published=false
where sport='carrom' and id in (
 'ad1a97a8-3760-4103-b790-94092582265d',
 'e89838e2-ecf7-406c-bcac-3980261f12b9',
 'cd6580d7-1689-451f-8330-708deee60b36'
);
commit;
