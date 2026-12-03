import type {SectionState} from '../types';
const cache=new Map<string,HTMLImageElement>();
/** Single renderer used by BOTH the 2D editor and the 3D texture -> guaranteed sync. */
export function drawSection(c:HTMLCanvasElement,s:SectionState,onLoad:()=>void,selectedId?:string){
 const ctx=c.getContext('2d')!;ctx.fillStyle=s.color;ctx.fillRect(0,0,c.width,c.height);
 for(const l of s.layers){
  ctx.save();ctx.translate(l.x*c.width,l.y*c.height);ctx.rotate(l.rotation*Math.PI/180);
  let w=0,h=0;
  if(l.type==='text'){const px=l.scale*c.height*0.2;ctx.font=`bold ${px}px ${l.font||'Arial'}`;ctx.fillStyle=l.color||'#000';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(l.text||'',0,0);w=ctx.measureText(l.text||'').width;h=px;}
  else if(l.src){let im=cache.get(l.src);if(!im){im=new Image();im.onload=onLoad;im.src=l.src;cache.set(l.src,im);}
   if(im.complete&&im.naturalWidth){h=l.scale*c.height*0.4;w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,-w/2,-h/2,w,h);}}
  if(l.id===selectedId){ctx.strokeStyle='#e4572e';ctx.lineWidth=Math.max(2,c.height/200);ctx.setLineDash([12,8]);ctx.strokeRect(-w/2-6,-h/2-6,w+12,h+12);}
  ctx.restore();}}
