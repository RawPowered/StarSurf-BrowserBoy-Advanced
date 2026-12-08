// Frame-time feedback changes visual cost, never simulation capacity or fixed-step rate.
import {clamp} from './core.js';
export const GRAPHICS_TIERS=Object.freeze([{quality:'low',scale:.60},{quality:'low',scale:.75},{quality:'standard',scale:.80},{quality:'standard',scale:1},{quality:'high',scale:1.20}].map(Object.freeze));
export class GraphicsDirector{
 constructor(mode='auto'){this.setMode(mode);}
 setMode(mode){this.mode=['auto','low','standard','high'].includes(mode)?mode:'standard';this.tier=this.mode==='low'?1:this.mode==='high'?4:3;this.elapsed=0;this.sum=0;this.count=0;this.slow=0;this.fast=0;this.cooldown=0;this.changes=0;}
 resetWindow(){this.elapsed=this.sum=this.count=this.slow=this.fast=0;}
 get config(){if(this.mode!=='auto')return {quality:this.mode,scale:this.mode==='low'?.75:this.mode==='high'?1.5:1};return GRAPHICS_TIERS[this.tier];}
 observe(rawDt){if(this.mode!=='auto'||!Number.isFinite(rawDt)||rawDt<=0)return false;const dt=clamp(rawDt,.004,.20);this.cooldown=Math.max(0,this.cooldown-dt);this.elapsed+=dt;this.sum+=dt;this.count++;if(this.elapsed<1.25)return false;const ms=1000*this.sum/this.count;this.elapsed=this.sum=this.count=0;this.lastMs=ms;if(this.cooldown>0){this.slow=this.fast=0;return false;}if(ms>23){this.slow++;this.fast=0;}else if(ms<16.4){this.fast++;this.slow=0;}else this.fast=this.slow=0;let next=this.tier;if(this.slow>=2)next=Math.max(0,this.tier-1);else if(this.fast>=6)next=Math.min(4,this.tier+1);if(next===this.tier)return false;this.tier=next;this.changes++;this.slow=this.fast=0;this.cooldown=next<3?3:5;return true;}
}
