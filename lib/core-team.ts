export type CoreMember={name:string|null;image:string;cutout:string;position:string};
// `image` is the original photo (used by the home page preview).
// `cutout` is the edited, background-removed, colour-graded portrait used by the About page team section.
// Add a name in place of null to show it on the card.
export const coreTeam:CoreMember[]=[
 {name:'Arif',image:'/core-team/06-core-member.jpeg',cutout:'/core-team/06-arif-cutout-v2.webp',position:'55% 35%'},
 {name:'Gauhar',image:'/core-team/01-faizan.jpeg',cutout:'/core-team/01-gauhar-cutout-v2.webp',position:'47% 36%'},
 {name:'Rayyan',image:'/core-team/04-ryaan.jpeg',cutout:'/core-team/04-ryaan-cutout.webp',position:'65% 35%'},
];
