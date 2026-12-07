// CricHeroes live scorecards for OLYMPIA cricket fixtures, keyed by the two batch names (any order).
const links:Record<string,string>={
 '2024|2026':'https://cricheroes.com/scorecard/28778000/olympia-aktc-cricket-tournament-/2026-vs-2024/live',
};
const key=(a:string,b:string)=>[a.trim(),b.trim()].sort().join('|');
export function cricheroesLink(teamA:string,teamB:string):string|null{return links[key(teamA,teamB)]??null;}
