/** Generic, product-agnostic model. A new product = a new ProductDef, no UI changes. */
export interface Layer{id:string;type:'text'|'image';x:number;y:number;scale:number;rotation:number;text?:string;font?:string;color?:string;src?:string}
export interface SectionState{color:string;layers:Layer[]}
/** The single source of truth. Serializable; this is what goes to Shopify / PDF / CRM. */
export interface Configuration{schema:1;productId:string;options:Record<string,string>;sections:Record<string,SectionState>}
export interface OptionDef{id:string;label:string;choices:{id:string;label:string;hex?:string}[]}
export interface SectionDef{id:string;label:string;defaultColor:string;width:number;height:number}
export interface ProductDef{id:string;title:string;options:OptionDef[];sections:SectionDef[]}
export interface QuoteLine{label:string;amount:number}
export interface Quote{currency:string;lines:QuoteLine[];total:number}
