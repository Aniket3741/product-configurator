import type {Configuration,Quote} from '../types';
/** Contract between configurator and the Shopify storefront. */
export interface CartPayload{productId:string;variantId:string;quantity:number;quote:Quote;properties:Record<string,string>}
export function buildCartPayload(c:Configuration,q:Quote,pdfUrl?:string):CartPayload{
 // Config goes in line-item properties ("_" prefix = hidden from the customer, visible on the order).
 const slim={...c,sections:Object.fromEntries(Object.entries(c.sections).map(([k,s])=>[k,{...s,layers:s.layers.map(l=>({...l,src:l.src?'[uploaded-asset]':undefined}))}]))};
 const props:Record<string,string>={'_configuration':JSON.stringify(slim),'_quoted_total':q.total.toFixed(2),'Frame':c.options.frame,'Sidewalls':c.options.walls};
 if(pdfUrl)props['_production_pdf']=pdfUrl;
 return{productId:c.productId,variantId:'MOCK_VARIANT_ID',quantity:1,quote:q,properties:props};}
/** Inside an iframe: hand off to the host theme via postMessage (host calls /cart/add.js). Standalone: log. */
export function addToCart(p:CartPayload){
 const msg={type:'CONFIGURATOR_ADD_TO_CART',payload:p};
 if(window.parent!==window)window.parent.postMessage(msg,'*'); // restrict targetOrigin in production
 else console.info('[mock shopify] POST /cart/add.js',{id:p.variantId,quantity:p.quantity,properties:p.properties});}
