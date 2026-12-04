export type CoreMember={name:string|null;role:string;image:string;cutout:string;position:string};
// `image` is the original photo (used by the home page preview).
// `cutout` is the edited, background-removed, colour-graded portrait used by the About page team section.
// The first entry is the Core Head. Add a name in place of null to show it on the card.
export const coreTeam:CoreMember[]=[
 {name:'Arif',role:'Core Head',image:'/core-team/07-arif.jpeg',cutout:'/core-team/07-arif-cutout.webp',position:'50% 40%'},
 {name:'Faizan',role:'Core Team',image:'/core-team/01-faizan.jpeg',cutout:'/core-team/01-faizan-cutout.webp',position:'47% 36%'},
 {name:'Amaan',role:'Core Team',image:'/core-team/02-amaan.jpeg',cutout:'/core-team/02-amaan-cutout.webp',position:'50% 48%'},
 {name:null,role:'Core Team',image:'/core-team/03-core-member.jpeg',cutout:'/core-team/03-core-member-cutout.webp',position:'48% 35%'},
 {name:'Ryaan',role:'Core Team',image:'/core-team/04-ryaan.jpeg',cutout:'/core-team/04-ryaan-cutout.webp',position:'65% 35%'},
 {name:null,role:'Core Team',image:'/core-team/05-core-member.jpeg',cutout:'/core-team/05-core-member-cutout.webp',position:'44% 35%'},
 {name:null,role:'Core Team',image:'/core-team/06-core-member.jpeg',cutout:'/core-team/06-core-member-cutout.webp',position:'55% 35%'},
];
