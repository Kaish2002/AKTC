begin;
do $$
declare correction record; m public.olympia_matches%rowtype; score jsonb;
begin
 for correction in select * from (values
 ('dec06002-0000-4000-8000-000000000001','Altaf (Batch 2023)','Muntazim (Batch 2025)','Altaf (Batch 2023)','Muntazim (Batch 2025)','a','Round 1 completed. Altaf advanced to Round 2 against Saad Faridi.'),
 ('dec06002-0000-4000-8000-000000000002','Saad Farid (Batch 2024)','Faisal Ghazi (Batch 2025)','Saad Faridi (Batch 2024)','Faisal Ghazi (Batch 2025)','a','Round 1 completed. Saad Faridi advanced to Round 2 against Altaf.'),
 ('dec06002-0000-4000-8000-000000000003','Tanweer (Batch 2022)','Owais (Batch 2021)','Tanveer (Batch 2021)','Owais (Batch 2026)','a','Round 1 completed. Tanveer advanced to Round 2 against Ayan.'),
 ('dec06002-0000-4000-8000-000000000004','Abid (Batch 2026)','Gauhar (Batch 2022)','Abid (Batch 2026)','Gauhar (Batch 2022)','b','Round 1 completed. Gauhar advanced to Round 2 against Rayyan.'),
 ('dec06002-0000-4000-8000-000000000005','Ayaan (Batch 2023)','Afzal Bhai (PG)','Ayan (Batch 2023)','Akbal (PG)','a','Round 1 completed. Ayan advanced to Round 2 against Tanveer.')
 ) as change(id,old_a,old_b,team_a,team_b,outcome,note) loop
  select * into strict m from public.olympia_matches where id=correction.id::uuid for update;
  if not m.published or m.sport<>'chess' or m.category<>'Boys' then raise exception 'Original Chess match changed';end if;
  if (m.team_a,m.team_b) is distinct from (correction.team_a,correction.team_b) and (m.team_a,m.team_b) is distinct from (correction.old_a,correction.old_b) then raise exception 'Chess names changed; review corrections';end if;
  score:=substring(m.score_summary from 15)::jsonb;
  if score->>'outcome'<>correction.outcome or coalesce((score->>'verified')::boolean,false) is not true then raise exception 'Chess winner changed; review result';end if;
  update public.olympia_matches set team_a=correction.team_a,team_b=correction.team_b,venue='Sir Syed Hall · South Common Room',score_summary='OLYMPIA_SCORE:'||(score||jsonb_build_object('note',correction.note))::text where id=m.id;
 end loop;
end $$;
do $$
declare fixture record; event_key text; venue_name text;
completed_at timestamptz:=statement_timestamp()-interval '10 minutes';
begin
 for fixture in select * from (values
 ('dec06004-0000-4000-8000-000000000001'::uuid,'chess','Rayyan (Batch 2022)','Arif (Batch 2022)','Singles · League / early rounds · Round 1','a','Round 1 completed. Rayyan advanced to Round 2 against Gauhar.',1),
 ('dec06004-0000-4000-8000-000000000002'::uuid,'chess','Saad Faridi (Batch 2024)','Altaf (Batch 2023)','Singles · League / early rounds · Round 2','a','Round 2 completed. Saad Faridi advanced to the semifinal against Gauhar.',2),
 ('dec06004-0000-4000-8000-000000000003'::uuid,'chess','Gauhar (Batch 2022)','Rayyan (Batch 2022)','Singles · League / early rounds · Round 2','a','Round 2 completed. Gauhar advanced to the semifinal against Saad Faridi.',3),
 ('dec06004-0000-4000-8000-000000000004'::uuid,'chess','Tanveer (Batch 2021)','Ayan (Batch 2023)','Singles · League / early rounds · Round 2','a','Round 2 completed. Tanveer advanced straight to the final by draw of lots.',4),
 ('dec06004-0000-4000-8000-000000000005'::uuid,'chess','Saad Faridi (Batch 2024)','Gauhar (Batch 2022)','Singles · Semi-final','a','Saad Faridi won the semifinal. Tanveer advanced directly to the final by draw of lots.',5),
 ('dec06004-0000-4000-8000-000000000006'::uuid,'chess','Saad Faridi (Batch 2024)','Tanveer (Batch 2021)','Singles · Final','a','Saad Faridi is champion. Tanveer, who advanced directly to the final by draw of lots, is runner-up.',6),
 ('dec06004-0000-4000-8000-000000000007'::uuid,'ludo','Rehan (PG)','Dilshad (PG)','Singles · League / early rounds · Round 3','a','Round 3 completed. Rehan advanced to Round 4 against Akmal.',7),
 ('dec06004-0000-4000-8000-000000000008'::uuid,'ludo','Akmal (Batch 2022)','Faizan (Batch 2022)','Singles · League / early rounds · Round 3','a','Round 3 completed. Akmal advanced to Round 4 against Rehan.',8),
 ('dec06004-0000-4000-8000-000000000009'::uuid,'ludo','Shahid (Batch 2022)','Faizan (Batch 2025)','Singles · League / early rounds · Round 3','a','Round 3 completed. Shahid advanced to Round 4 against Abdur Raheem.',9),
 ('dec06004-0000-4000-8000-000000000010'::uuid,'ludo','Abdur Raheem (Batch 2026)','Rayyan (Batch 2022)','Singles · League / early rounds · Round 3','a','Round 3 completed. Abdur Raheem advanced to Round 4 against Shahid.',10),
 ('dec06004-0000-4000-8000-000000000011'::uuid,'ludo','Sadiq (Batch 2025)','Naseem (Batch 2022)','Singles · League / early rounds · Round 3','a','Round 3 completed. Sadiq advanced to Round 4 against Ateeque.',11),
 ('dec06004-0000-4000-8000-000000000012'::uuid,'ludo','Ateeque (PG)','Matloob (Batch 2023)','Singles · League / early rounds · Round 3','a','Round 3 completed. Ateeque advanced to Round 4 against Sadiq.',12),
 ('dec06004-0000-4000-8000-000000000013'::uuid,'ludo','Rehan (PG)','Akmal (Batch 2022)','Singles · League / early rounds · Round 4','a','Rehan reached the three-player semifinal with Shahid and Sadiq, then withdrew. Shahid and Sadiq advanced to the final.',13),
 ('dec06004-0000-4000-8000-000000000014'::uuid,'ludo','Shahid (Batch 2022)','Abdur Raheem (Batch 2026)','Singles · League / early rounds · Round 4','a','Shahid reached the three-player semifinal with Sadiq and Rehan. Rehan withdrew; Shahid and Sadiq advanced to the final.',14),
 ('dec06004-0000-4000-8000-000000000015'::uuid,'ludo','Sadiq (Batch 2025)','Ateeque (PG)','Singles · League / early rounds · Round 4','a','Sadiq reached the three-player semifinal with Shahid and Rehan. Rehan withdrew; Shahid and Sadiq advanced to the final.',15),
 ('dec06004-0000-4000-8000-000000000016'::uuid,'ludo','Shahid (Batch 2022)','Sadiq (Batch 2025)','Singles · Final','a','Three-player semifinal: Shahid (2022), Sadiq (2025), Rehan (PG). Rehan withdrew; Shahid and Sadiq advanced. Shahid won the final.',16)
 ) as pair(id,sport,team_a,team_b,stage,outcome,note,display_order) loop
  event_key:='b-'||fixture.sport;
  select venue into strict venue_name from public.olympia_events where id=event_key and category='Boys' and published;
  if fixture.sport='chess' then venue_name:='Sir Syed Hall · South Common Room';end if;
  if exists(select 1 from public.olympia_matches m where m.published and m.category='Boys' and m.sport=fixture.sport and m.id<>fixture.id and m.stage=fixture.stage
   and ((m.team_a=fixture.team_a and m.team_b=fixture.team_b) or (m.team_b=fixture.team_a and m.team_a=fixture.team_b))) then raise exception 'Tournament match already exists; review before import';end if;
  insert into public.olympia_matches(id,event_id,sport,category,team_a,team_b,stage,starts_at,venue,score_summary,match_status,published)
  values(fixture.id,event_key,fixture.sport,'Boys',fixture.team_a,fixture.team_b,fixture.stage,null,venue_name,
   'OLYMPIA_SCORE:'||jsonb_build_object('v',1,'a',null,'b',null,'sets','[]'::jsonb,'outcome',fixture.outcome,'note',fixture.note,'verified',true,'declaredAt',completed_at+fixture.display_order*interval '1 second')::text,'completed',true)
  on conflict(id) do nothing;
 end loop;
end $$;
update public.olympia_events set event_status='completed',venue='Sir Syed Hall · South Common Room' where id='b-chess' and category='Boys' and published;
update public.olympia_events set event_status='completed' where id='b-ludo' and category='Boys' and published;
commit;
