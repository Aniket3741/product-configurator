import {jsPDF} from 'jspdf';
import type {Configuration,ProductDef,Quote} from '../types';
export function buildProductionPdf(p:ProductDef,c:Configuration,q:Quote,images:{preview3d:string;panels:Record<string,string>}):Blob{
 const d=new jsPDF();let y=18;const line=(t:string,s=10)=>{d.setFontSize(s);d.text(t,14,y);y+=s*0.6;};
 line(`Production Summary - ${p.title}`,16);y+=2;line(`Generated: ${new Date().toISOString()}`);y+=3;
 line('Selections',12);for(const o of p.options)line(`${o.label}: ${o.choices.find(x=>x.id===c.options[o.id])?.label}`);
 y+=3;line('Print panels',12);
 for(const s of p.sections){const st=c.sections[s.id];line(`${s.label}: background ${st.color}, ${st.layers.length} element(s)`);
  st.layers.forEach(l=>line(`   - ${l.type}${l.text?` "${l.text}"`:''} @ (${(l.x*100).toFixed(0)}%,${(l.y*100).toFixed(0)}%) scale ${l.scale} rot ${l.rotation}`,9));}
 y+=3;line('Price',12);q.lines.forEach(l=>line(`${l.label}: $${l.amount.toFixed(2)}`));line(`TOTAL: $${q.total.toFixed(2)} ${q.currency}`,11);
 if(images.preview3d)d.addImage(images.preview3d,'PNG',110,18,90,60);
 d.addPage();y=18;line('Print-ready panels',14);y+=2;
 for(const s of p.sections){const w=170,h=w*s.height/s.width;if(y+h>280){d.addPage();y=18;}
  d.addImage(images.panels[s.id],'PNG',14,y,w,h);y+=h+8;}
 d.addPage();y=18;line('Configuration (JSON)',12);
 d.setFontSize(6);d.text(d.splitTextToSize(JSON.stringify(c,(k,v)=>k==='src'?'[asset]':v),180),14,y);
 return d.output('blob');}
