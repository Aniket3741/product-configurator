import {useEffect,useReducer,useState} from 'react';
import {canopy as product} from './products/canopy';
import {initialConfig,reducer} from './state';
import {pricingService} from './services/pricing';
import {buildCartPayload,addToCart} from './services/shopify';
import {buildProductionPdf} from './services/pdf';
import {drawSection} from './render/panel';
import {Editor2D} from './components/Editor2D';
import {Preview3D,previewBridge} from './components/Preview3D';
import type {Quote} from './types';
export function App(){
 const [cfg,dispatch]=useReducer(reducer,product,initialConfig);
 const [sec,setSec]=useState(product.sections[0].id);const [sel,setSel]=useState<string>();const [quote,setQuote]=useState<Quote>();
 const def=product.sections.find(s=>s.id===sec)!,st=cfg.sections[sec],layer=st.layers.find(l=>l.id===sel);
 useEffect(()=>{let ok=true;const t=setTimeout(()=>{pricingService.getQuote(cfg).then(q=>ok&&setQuote(q)).catch(console.error);},250);return()=>{ok=false;clearTimeout(t);};},[cfg]);
 const add=(l:Partial<import('./types').Layer>)=>{const id=crypto.randomUUID();dispatch({t:'add',s:sec,l:{id,type:'text',x:.5,y:.5,scale:1,rotation:0,...l}});setSel(id);};
 const upload=(f?:File)=>{if(!f)return;const r=new FileReader();r.onload=()=>add({type:'image',src:r.result as string});r.readAsDataURL(f);};
 const upd=(p:Partial<import('./types').Layer>)=>layer&&dispatch({t:'upd',s:sec,id:layer.id,p});
 const panelImages=()=>Object.fromEntries(product.sections.map(s=>{const c=document.createElement('canvas');c.width=s.width;c.height=s.height;drawSection(c,cfg.sections[s.id],()=>{});return[s.id,c.toDataURL('image/png')];}));
 const makePdf=()=>quote&&buildProductionPdf(product,cfg,quote,{preview3d:previewBridge.capture(),panels:panelImages()});
 const download=()=>{const b=makePdf();if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='production-summary.pdf';a.click();};
 const cart=()=>{if(!quote)return;/* real flow: upload PDF to backend, pass returned URL */addToCart(buildCartPayload(cfg,quote,'https://example.com/mock/production.pdf'));};
 return <div className="app">
  <div className="stage">
   <div className="pane"><h4>2D editor — {def.label} (drag elements)</h4>
    <Editor2D def={def} state={st} selected={sel} onSelect={setSel} onMove={(id,x,y)=>dispatch({t:'upd',s:sec,id,p:{x,y}})}/></div>
   <div className="pane"><h4>3D preview</h4><Preview3D product={product} config={cfg}/></div></div>
  <div className="panel">
   <h3 style={{margin:'0 0 8px'}}>{product.title}</h3>
   <div className="tabs">{product.sections.map(s=><button key={s.id} className={s.id===sec?'on':''} onClick={()=>{setSec(s.id);setSel(undefined);}}>{s.label}</button>)}</div>
   <div className="row">Background <input type="color" value={st.color} onChange={e=>dispatch({t:'color',s:sec,c:e.target.value})}/></div>
   <div className="row"><button onClick={()=>add({type:'text',text:'Your text',color:'#111111'})}>+ Text</button>
    <label><button onClick={e=>(e.currentTarget.nextElementSibling as HTMLInputElement).click()}>+ Image</button><input hidden type="file" accept="image/*" onChange={e=>upload(e.target.files?.[0])}/></label></div>
   {layer&&<div className="row" style={{background:'#fff',padding:8,border:'1px solid #ddd'}}>
    {layer.type==='text'&&<><input value={layer.text} onChange={e=>upd({text:e.target.value})} style={{width:'100%'}}/>
     <select value={layer.font||'Arial'} onChange={e=>upd({font:e.target.value})}>{['Arial','Georgia','Impact','Courier New'].map(f=><option key={f}>{f}</option>)}</select>
     <input type="color" value={layer.color||'#111111'} onChange={e=>upd({color:e.target.value})}/></>}
    <div>Size <input type="range" min=".2" max="4" step=".05" value={layer.scale} onChange={e=>upd({scale:+e.target.value})}/></div>
    <div>Rotate <input type="range" min="-180" max="180" value={layer.rotation} onChange={e=>upd({rotation:+e.target.value})}/></div>
    <button onClick={()=>{dispatch({t:'del',s:sec,id:layer.id});setSel(undefined);}}>Delete</button></div>}
   {product.options.map(o=><div className="row" key={o.id}>{o.label}: <select value={cfg.options[o.id]} onChange={e=>dispatch({t:'opt',id:o.id,v:e.target.value})}>{o.choices.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></div>)}
   <div className="row">{quote?quote.lines.map((l,i)=><div key={i} style={{display:'flex',justifyContent:'space-between'}}><span>{l.label}</span><span>${l.amount.toFixed(2)}</span></div>):'Calculating…'}</div>
   <div className="row total">Total: {quote?`$${quote.total.toFixed(2)}`:'…'}</div>
   <button className="primary" disabled={!quote} onClick={cart}>Add to cart</button>
   <button style={{width:'100%',marginTop:6}} disabled={!quote} onClick={download}>Download production PDF</button>
  </div></div>;}
