begin;
update public.olympia_events set published=false where id in ('b-ind','g-khof');
insert into public.olympia_events(id,sport,category,start_day,end_day,label,venue,time_label,published) values
('b-vol','volleyball','Boys',5,5,'Inauguration & Volleyball','College',null,true),
('b-ludo','ludo','Boys',6,6,null,'S.S. Hall Common Room',null,true),
('b-carrom','carrom','Boys',6,6,null,'S.S. Hall Common Room',null,true),
('b-chess','chess','Boys',6,6,null,'S.S. Hall Common Room',null,true),
('b-cri','cricket','Boys',7,10,null,'Willingdon Cricket Ground',null,true),
('b-tug','tug-of-war','Boys',11,11,null,'College','Morning',true),
('b-tt','table-tennis','Boys',12,12,null,'NRSC',null,true),
('b-bad','badminton','Boys',12,12,null,'NRSC',null,true),
('b-foot','football','Boys',13,13,null,'NRSC',null,true),
('g-chess','chess','Girls',5,5,'Chess · Indoor Games','College',null,true),
('g-carrom','carrom','Girls',5,5,'Carrom · Indoor Games','College',null,true),
('g-ludo','ludo','Girls',5,5,'Ludo · Indoor Games','College',null,true),
('g-kho','kho-kho','Girls',6,6,null,'IG Hall Ground',null,true),
('g-tt','table-tennis','Girls',6,6,null,'IG Hall Ground',null,true),
('g-dod','dodgeball','Girls',7,7,null,'IG Hall Ground',null,true),
('g-relay-race','relay-race','Girls',8,8,null,'IG Hall Ground',null,true),
('g-sack-race','sack-race','Girls',8,8,null,'IG Hall Ground',null,true),
('g-lemon-race','lemon-race','Girls',8,8,null,'IG Hall Ground',null,true),
('g-tug','tug-of-war','Girls',9,9,null,'IG Hall Ground',null,true),
('g-bad','badminton','Girls',10,11,'Badminton · Singles & Doubles','IG Hall Badminton Court',null,true),
('g-vol','volleyball','Girls',12,13,null,'IG Hall Ground',null,true),
('g-kab','kabaddi','Girls',12,13,null,'IG Hall Ground',null,true)
on conflict(id) do update set sport=excluded.sport,category=excluded.category,start_day=excluded.start_day,end_day=excluded.end_day,label=excluded.label,venue=excluded.venue,time_label=excluded.time_label,published=true;
commit;
