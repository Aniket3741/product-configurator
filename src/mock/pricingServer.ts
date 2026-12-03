import type {Configuration,Quote,QuoteLine} from '../types';
/** Stand-in for a real backend / CRM. Replace by an HTTP endpoint with the same contract. */
const TABLE={base:249,frame:{steel:0,alu:120,black:160} as Record<string,number>,walls:{none:0,one:39,full:129} as Record<string,number>,
 bag:{std:0,roller:35} as Record<string,number>,print:45,text:4,image:9};
export function computeQuote(c:Configuration):Quote{
 const lines:QuoteLine[]=[{label:'10x10 canopy base',amount:TABLE.base}];
 for(const k of ['frame','walls','bag'] as const){const v=TABLE[k][c.options[k]]??0;if(v)lines.push({label:`${k}: ${c.options[k]}`,amount:v});}
 for(const [id,s] of Object.entries(c.sections)){
  const printed=s.layers.length>0||s.color.toLowerCase()!=='#ffffff';
  if(printed)lines.push({label:`Dye-sub printing: ${id}`,amount:TABLE.print});
  const t=s.layers.filter(l=>l.type==='text').length,i=s.layers.length-t;
  if(t)lines.push({label:`Text elements (${id}) x${t}`,amount:t*TABLE.text});
  if(i)lines.push({label:`Image uploads (${id}) x${i}`,amount:i*TABLE.image});}
 return{currency:'USD',lines,total:lines.reduce((a,l)=>a+l.amount,0)};}
