// Shape of a CricHeroes live scorecard after it has been mapped onto an Olympia fixture.
// Sides ('a' / 'b') always refer to the Olympia match's team_a / team_b.
export type CricHeroesInnings={side:'a'|'b';team:string;inning:number;runs:number;wickets:number;overs:string;started:boolean;ended:boolean};
export type CricHeroesBatter={name:string;runs:number;balls:number;fours:number;sixes:number;sr:string;striker:boolean};
export type CricHeroesBowler={name:string;overs:string;maidens:number;runs:number;wickets:number;econ:string};
export type CricHeroesBall={id:number;ball:string;text:string;kind:'four'|'six'|'wicket'|null};
export type CricHeroesLive={
 id:string;url:string;status:'upcoming'|'live'|'completed';overs:number;
 innings:CricHeroesInnings[];battingSide:'a'|'b'|null;target:number|null;rrr:string|null;crr:string|null;
 summary:string;toss:string;batters:CricHeroesBatter[];bowler:CricHeroesBowler|null;
 recent:string;partnership:string;lastWicket:string;balls:CricHeroesBall[];
 result:{winner:'a'|'b'|null;draw:boolean;text:string;endedAt:string|null}|null;fetchedAt:string;
};

export function cricHeroesScoreLabel(live:CricHeroesLive){
 const current=live.innings.filter(i=>i.started).at(-1);
 return current?`${current.runs}/${current.wickets} · ${current.overs} overs`:'Yet to start';
}
