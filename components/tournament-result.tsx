import {Trophy,BadgeCheck,Minus,Clock3} from 'lucide-react';
import type {Match} from '@/lib/content-types';
import {matchResult,matchScoreLabel} from '@/lib/match-result';
export function TournamentResult({match}:{match:Match}){
 const result=matchResult(match);const score=matchScoreLabel(match);
 if(!result?.verified)return <div className="table-result-pending"><Clock3 size={15} aria-hidden="true"/><span>{score&&score!=='Score pending'?score:'Result pending'}</span></div>;
 return <div className={'tournament-result '+(result.draw?'is-draw':'is-winner')}><span className="tournament-result-icon">{result.draw?<Minus size={19} aria-hidden="true"/>:<Trophy size={20} strokeWidth={1.6} aria-hidden="true"/>}</span><div className="tournament-result-copy"><span className="tournament-result-kicker">{result.draw?'MATCH DRAWN':'MATCH WINNER'}</span><strong>{result.draw?'Draw / tie':result.winner}</strong>{score&&<span className="tournament-result-score">{score}</span>}<span className={'tournament-result-verification '+(result.verified?'is-verified':'')}>{result.verified&&<BadgeCheck size={13} aria-hidden="true"/>}{result.verified?'Verified result':'Awaiting re-verification'}</span></div></div>;
}
