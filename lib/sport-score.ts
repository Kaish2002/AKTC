import {z} from 'zod';
export function scoreMode(sport:string){return ['volleyball','badminton','table-tennis'].includes(sport)?'sets':['football','kabaddi','kho-kho','dodgeball'].includes(sport)?'points':'result';}
export const sportScoreSchema=z.object({v:z.literal(1),a:z.number().int().min(0).max(999).nullable(),b:z.number().int().min(0).max(999).nullable(),sets:z.array(z.tuple([z.number().int().min(0).max(999),z.number().int().min(0).max(999)])).max(7),outcome:z.enum(['ongoing','a','b','draw']),note:z.string().trim().max(180),verified:z.boolean().optional(),declaredAt:z.string().datetime({offset:true}).optional()}).strict();
export type SportScore=z.infer<typeof sportScoreSchema>;
const prefix='OLYMPIA_SCORE:';
export function readSportScore(value:string|null){if(!value?.startsWith(prefix))return null;try{const parsed=sportScoreSchema.safeParse(JSON.parse(value.slice(prefix.length)));return parsed.success?parsed.data:null;}catch{return null;}}
export function encodeSportScore(value:unknown,sport:string){const score=sportScoreSchema.parse(value);const mode=scoreMode(sport);if(sport==='cricket')throw Error('Use the cricket scorer');if(mode==='points'&&(score.a===null||score.b===null))throw Error('Enter both scores');if(mode==='sets'&&!score.sets.length)throw Error('Enter at least one set');if(mode!=='sets'&&score.sets.length)throw Error('Unexpected sets');if(mode==='result'&&(score.a!==null||score.b!==null))throw Error('Select the match result');const result=prefix+JSON.stringify(score);if(result.length>500)throw Error('Score is too long');return result;}

export function scoreStatus(summary:string|null,fallback:string){const score=readSportScore(summary);return score?(score.outcome==='ongoing'?'live':'completed'):fallback;}
