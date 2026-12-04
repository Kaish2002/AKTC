import 'server-only';
import {cache} from 'react';
import {databaseClient} from './server';
import {teamSchema,type Team} from '@/lib/team-rosters';
export const getTeams=cache(async():Promise<{teams:Team[];error:boolean}>=>{
 const db=databaseClient();if(!db)return {teams:[],error:true};
 try{const {data,error}=await db.from('olympia_teams').select('id,sport,category,name,members,updated_at').order('category').order('name');if(error)throw error;return {teams:teamSchema.array().parse(data),error:false};}catch{return {teams:[],error:true};}
});
