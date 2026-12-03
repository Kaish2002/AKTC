import {NextResponse} from 'next/server';
import {databaseClient} from '@/lib/supabase/server';
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))return new Response('Not found',{status:404});
 const db=databaseClient();if(!db)return new Response('Not found',{status:404});
 const {data,error}=await db.from('olympia_gallery').select('image_path').eq('id',id).eq('published',true).maybeSingle();
 if(error||!data)return new Response('Not found',{status:404});
 const signed=await db.storage.from('olympia-gallery').createSignedUrl(data.image_path,120);
 if(signed.error||!signed.data)return new Response('Photo unavailable',{status:404});
 const response=NextResponse.redirect(signed.data.signedUrl);response.headers.set('Cache-Control','private, no-store');return response;
}
