import {z} from 'zod';
export const memberSchema=z.object({name:z.string().trim().min(1).max(100),role:z.enum(['player','captain','vice-captain'])});
export const membersSchema=z.array(memberSchema).max(24).refine(m=>new Set(m.map(p=>p.name.toLowerCase())).size===m.length,'Member names must be unique.').refine(m=>m.filter(p=>p.role==='captain').length<=1&&m.filter(p=>p.role==='vice-captain').length<=1,'Choose one captain and one vice-captain.');
export const teamSchema=z.object({id:z.uuid(),sport:z.literal('volleyball'),category:z.enum(['Boys','Girls']),name:z.string().trim().min(1).max(120),members:membersSchema,updated_at:z.string()});
export type Team=z.infer<typeof teamSchema>;
export type TeamMember=z.infer<typeof memberSchema>;
export const roleLabel=(role:TeamMember['role'])=>role==='captain'?'Captain':role==='vice-captain'?'Vice-captain':'';
