import { ImageResponse } from 'next/og';
export const alt='Olympia 2026 · AKTC Sports Week · 5–13 December';
export const size={width:1200,height:630};
export const contentType='image/png';
export default function Image(){return new ImageResponse(<div style={{display:'flex',flexDirection:'column',justifyContent:'space-between',background:'#064e3b',color:'#f7f4e9',padding:65,width:'100%',height:'100%',fontFamily:'sans-serif'}}><div style={{display:'flex',fontSize:23,letterSpacing:5}}>AKTC · ALIGARH MUSLIM UNIVERSITY</div><div style={{display:'flex',flexDirection:'column'}}><div style={{fontSize:132,fontWeight:900,letterSpacing:-8}}>OLYMPIA 2026</div><div style={{fontSize:38,color:'#d6b46a'}}>ONE CAMPUS. ONE SPIRIT. ONE ARENA.</div></div><div style={{display:'flex',justifyContent:'space-between',fontSize:25}}><span>05—13 DECEMBER</span><span>ORGANISED BY BATCH OF 2022</span></div></div>,size);}
