'use server';
import {randomUUID} from 'node:crypto';
import {revalidatePath} from 'next/cache';
import {requireOrganiser} from '@/lib/supabase/admin';
import {eventSchema,noticeSchema,matchSchema,resultSchema,gallerySchema} from '@/lib/admin-validation';
export type SaveState={ok:boolean;message:string};
export async function saveRecord(_:SaveState,form:FormData):Promise<SaveState>{
  try{
    const {db}=await requireOrganiser();
    const section=String(form.get('module')||'');
    const id=String(form.get('id')||randomUUID());
    const value=(key:string)=>String(form.get(key)||'');
    const published=form.get('published')==='on';
    let table:string;let data:Record<string,unknown>;
    if(section==='events'){
      table='olympia_events';data=eventSchema.parse({id,sport:value('sport'),category:value('category'),start_day:value('start_day'),end_day:value('end_day'),label:value('label'),venue:value('venue'),time_label:value('time_label'),event_status:value('event_status'),published});
    }else if(section==='announcements'){
      table='olympia_announcements';data=noticeSchema.parse({id,title:value('title'),body:value('body'),pinned:form.get('pinned')==='on',published});
    }else if(section==='matches'){
      const starts=value('starts_at');
      const starts_at=starts?new Date(starts+'+05:30').toISOString():null;
      table='olympia_matches';data=matchSchema.parse({id,sport:value('sport'),category:value('category'),team_a:value('team_a'),team_b:value('team_b'),stage:value('stage'),starts_at,venue:value('venue'),score_summary:value('score_summary'),match_status:value('match_status'),published});
    }else if(section==='results'){
      table='olympia_results';data=resultSchema.parse({id,sport:value('sport'),category:value('category'),title:value('title'),winner:value('winner'),runner_up:value('runner_up'),summary:value('summary'),published});
    }else if(section==='gallery'){
      const input={id,caption:value('caption'),sport:value('sport')||null,category:value('category')||null,event_day:value('event_day')?Number(value('event_day')):null,image_path:value('image_path')||'pending',published};
      const validated=gallerySchema.parse(input);
      const file=form.get('photo');
      let image_path=validated.image_path;
      if(file instanceof File && file.size>0){
        const extension:{[mime:string]:string}={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
        if(!extension[file.type]||file.size>6291456)return {ok:false,message:'Choose a JPEG, PNG or WebP image no larger than 6 MB.'};
        const header=new Uint8Array(await file.slice(0,12).arrayBuffer());
        const jpeg=header[0]===255&&header[1]===216&&header[2]===255;
        const png=[137,80,78,71,13,10,26,10].every((v,i)=>header[i]===v);
        const webp=String.fromCharCode(...header.slice(0,4))==='RIFF'&&String.fromCharCode(...header.slice(8,12))==='WEBP';
        if(!((file.type==='image/jpeg'&&jpeg)||(file.type==='image/png'&&png)||(file.type==='image/webp'&&webp)))return {ok:false,message:'The file content does not match the selected image format.'};
        image_path=randomUUID()+'.'+extension[file.type];
        const {error}=await db.storage.from('olympia-gallery').upload(image_path,file,{contentType:file.type,upsert:false});
        if(error)return {ok:false,message:'Photo upload failed. Check the storage connection and organiser permissions.'};
      }else if(image_path==='pending')return {ok:false,message:'Select a photo to upload.'};
      table='olympia_gallery';data={...validated,image_path};
    }else return {ok:false,message:'Unknown editing section.'};
    const {error}=await db.from(table).upsert(data,{onConflict:'id'});
    if(error)return {ok:false,message:'Could not save. Check the database connection and organiser permissions.'};
    revalidatePath('/','layout');
    return {ok:true,message:published?'Saved and published.':'Draft saved. It is hidden from visitors.'};
  }catch(error){
    if(error instanceof Error && error.name==='ZodError')return {ok:false,message:'Check the form values, required fields, date range and text lengths.'};
    return {ok:false,message:'Changes were not saved. Sign in as an approved organiser and try again.'};
  }
}
