begin;
insert into public.olympia_sports(slug,name) values
('cricket','Cricket'),
('football','Football'),
('volleyball','Volleyball'),
('badminton','Badminton'),
('table-tennis','Table Tennis'),
('kabaddi','Kabaddi'),
('kho-kho','Kho Kho'),
('tug-of-war','Tug of War'),
('dodgeball','Dodgeball'),
('chess','Chess'),
('carrom','Carrom'),
('ludo','Ludo'),
('relay-race','Relay Race'),
('sack-race','Sack Race'),
('lemon-race','Lemon Race'),
('indoor-games','Boys’ Indoor Games')
on conflict(slug) do nothing;
insert into public.olympia_events(id,sport,category,start_day,end_day,label,venue,time_label,published) values
('b-vol','volleyball','Boys',5,5,'Inauguration & Volleyball','College',null,true),
('b-ind','indoor-games','Boys',6,6,null,'S.S. Hall Common Room',null,true),
('b-cri','cricket','Boys',7,10,null,'Willingdon Cricket Ground',null,true),
('b-tug','tug-of-war','Boys',11,11,null,'College','Morning',true),
('b-tt','table-tennis','Boys',12,12,null,'NRSC',null,true),
('b-bad','badminton','Boys',12,12,null,'NRSC',null,true),
('b-foot','football','Boys',13,13,null,'NRSC',null,true),
('g-chess','chess','Girls',5,5,'Chess · Indoor Games',null,null,true),
('g-carrom','carrom','Girls',5,5,'Carrom · Indoor Games',null,null,true),
('g-ludo','ludo','Girls',5,5,'Ludo · Indoor Games',null,null,true),
('g-kho','kho-kho','Girls',6,6,null,null,null,true),
('g-tt','table-tennis','Girls',6,6,null,null,null,true),
('g-dod','dodgeball','Girls',7,7,null,null,null,true),
('g-khof','kho-kho','Girls',7,7,'Kho Kho Final',null,null,true),
('g-relay-race','relay-race','Girls',8,8,null,null,null,true),
('g-sack-race','sack-race','Girls',8,8,null,null,null,true),
('g-lemon-race','lemon-race','Girls',8,8,null,null,null,true),
('g-tug','tug-of-war','Girls',9,9,null,null,null,true),
('g-bad','badminton','Girls',10,11,'Badminton · Singles & Doubles',null,null,true),
('g-vol','volleyball','Girls',12,13,null,null,null,true),
('g-kab','kabaddi','Girls',12,13,null,null,null,true)
on conflict(id) do nothing;
commit;
