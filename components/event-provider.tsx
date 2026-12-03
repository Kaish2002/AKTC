'use client';
import {createContext,useContext} from 'react';
import {events} from '@/lib/data';
import type {PublicContent} from '@/lib/content-types';
const EventContext=createContext<PublicContent>({events,announcements:[],matches:[],results:[],gallery:[],source:'local'});
export function EventProvider({value,children}:{value:PublicContent;children:React.ReactNode}){return <EventContext.Provider value={value}>{children}</EventContext.Provider>;}
export const usePublicContent=()=>useContext(EventContext);
