import type {Configuration,Quote} from '../types';
import {computeQuote} from '../mock/pricingServer';
export interface PricingService{getQuote(c:Configuration):Promise<Quote>}
export class HttpPricingService implements PricingService{
 constructor(private url:string){}
 async getQuote(c:Configuration){const r=await fetch(this.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(c)});
  if(!r.ok)throw new Error('pricing failed');return r.json() as Promise<Quote>;}}
export class MockPricingService implements PricingService{
 async getQuote(c:Configuration){await new Promise(r=>setTimeout(r,150));return computeQuote(c);}}
const url=import.meta.env.VITE_PRICING_API_URL as string|undefined;
export const pricingService:PricingService=url?new HttpPricingService(url):new MockPricingService();
