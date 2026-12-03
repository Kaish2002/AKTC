import {clerkMiddleware} from '@clerk/nextjs/server';
import {NextResponse,type NextRequest,type NextFetchEvent} from 'next/server';
import {isClerkConfigured} from '@/lib/config';
const withClerk=clerkMiddleware();
export default function proxy(request:NextRequest,event:NextFetchEvent){
  if(!isClerkConfigured())return NextResponse.next();
  return withClerk(request,event);
}
export const config={matcher:['/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|txt|wav)).*)','/(api|trpc)(.*)']};
