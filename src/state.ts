import type {Configuration,Layer,ProductDef} from './types';
export const initialConfig=(p:ProductDef):Configuration=>({schema:1,productId:p.id,
 options:Object.fromEntries(p.options.map(o=>[o.id,o.choices[0].id])),
 sections:Object.fromEntries(p.sections.map(s=>[s.id,{color:s.defaultColor,layers:[]}]))});
export type Action={t:'opt';id:string;v:string}|{t:'color';s:string;c:string}|{t:'add';s:string;l:Layer}|{t:'upd';s:string;id:string;p:Partial<Layer>}|{t:'del';s:string;id:string};
export function reducer(c:Configuration,a:Action):Configuration{
 if(a.t==='opt')return{...c,options:{...c.options,[a.id]:a.v}};
 const s=c.sections[a.s];let n=s;
 if(a.t==='color')n={...s,color:a.c};
 if(a.t==='add')n={...s,layers:[...s.layers,a.l]};
 if(a.t==='upd')n={...s,layers:s.layers.map(l=>l.id===a.id?{...l,...a.p}:l)};
 if(a.t==='del')n={...s,layers:s.layers.filter(l=>l.id!==a.id)};
 return{...c,sections:{...c.sections,[a.s]:n}};}
