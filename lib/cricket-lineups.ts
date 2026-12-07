import {z} from 'zod';
export const lineupMemberSchema=z.object({name:z.string().trim().min(1).max(100),role:z.enum(['player','captain','vice-captain','bench'])}).strict();
const squad=z.array(lineupMemberSchema).max(24).refine(members=>new Set(members.map(m=>m.name.toLocaleLowerCase().replace(/\s+/g,' '))).size===members.length,'Remove duplicate squad members.').refine(members=>members.filter(m=>m.role==='captain').length<=1&&members.filter(m=>m.role==='vice-captain').length<=1,'Choose one captain and vice-captain.');
export const cricketLineupsSchema=z.object({a:squad,b:squad}).strict();
export type CricketLineups=z.infer<typeof cricketLineupsSchema>;
