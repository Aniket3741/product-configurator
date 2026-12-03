import {useEffect,useRef,useState} from 'react';
import type {SectionDef,SectionState} from '../types';
import {drawSection} from '../render/panel';
interface P{def:SectionDef;state:SectionState;selected?:string;onSelect:(id?:string)=>void;onMove:(id:string,x:number,y:number)=>void}
export function Editor2D({def,state,selected,onSelect,onMove}:P){
 const ref=useRef<HTMLCanvasElement>(null);const drag=useRef<string|null>(null);const [tick,setTick]=useState(0);
 useEffect(()=>{drawSection(ref.current!,state,()=>setTick(t=>t+1),selected);},[state,selected,tick,def]);
 const pt=(e:React.PointerEvent)=>{const r=ref.current!.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};};
 const down=(e:React.PointerEvent)=>{const p=pt(e),a=def.width/def.height;let best:string|undefined,bd=0.2;
  for(const l of [...state.layers].reverse()){const dd=Math.hypot((l.x-p.x)*a,l.y-p.y);if(dd<bd){bd=dd;best=l.id;}}
  onSelect(best);drag.current=best??null;(e.target as Element).setPointerCapture(e.pointerId);};
 const move=(e:React.PointerEvent)=>{if(!drag.current)return;const p=pt(e);onMove(drag.current,Math.min(1,Math.max(0,p.x)),Math.min(1,Math.max(0,p.y)));};
 return <canvas ref={ref} width={def.width} height={def.height} style={{aspectRatio:`${def.width}/${def.height}`,width:'100%',maxHeight:'100%',objectFit:'contain'}}
  onPointerDown={down} onPointerMove={move} onPointerUp={()=>{drag.current=null;}}/>;}
