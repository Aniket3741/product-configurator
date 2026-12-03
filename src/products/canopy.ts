import type {ProductDef} from '../types';
// Note: no prices here. Pricing lives behind PricingService.
export const canopy:ProductDef={id:'canopy-10x10',title:'10x10 Logo Canopy Tent',
 options:[
  {id:'frame',label:'Frame',choices:[{id:'steel',label:'Steel',hex:'#9aa0a6'},{id:'alu',label:'Aluminum',hex:'#d7dbe0'},{id:'black',label:'Black aluminum',hex:'#222'}]},
  {id:'walls',label:'Sidewalls',choices:[{id:'none',label:'None'},{id:'one',label:'1 wall'},{id:'full',label:'Full set'}]},
  {id:'bag',label:'Carry bag',choices:[{id:'std',label:'Standard'},{id:'roller',label:'Roller bag'}]}],
 sections:[
  {id:'roof',label:'Roof',defaultColor:'#ffffff',width:1024,height:1024},
  {id:'valance',label:'Valance',defaultColor:'#1f4e9c',width:2048,height:512}]};
