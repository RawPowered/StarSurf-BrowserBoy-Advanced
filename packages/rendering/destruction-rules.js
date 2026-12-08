// Presentation only: no collision, damage, pickup, score or save authority.
export const MAX_FIGHTER_WRECKS=32,MAX_FIGHTER_SEQUENCES=6,MAX_WRECK_LIFE=6.8;
export const PART_ORDER=Object.freeze(['core','port-wing','starboard-wing','port-drive','starboard-drive','port-weapon','starboard-weapon']);
export const BREAKUP_PROFILES=Object.freeze([
 {parts:5,life:4.6,impulse:17,stages:[.22,.58]},
 {parts:5,life:5.2,impulse:23,stages:[.18,.48]},
 {parts:3,life:3.4,impulse:25,stages:[.19]},
 {parts:7,life:6.8,impulse:13,stages:[.20,.51,.96]}
].map(p=>Object.freeze({...p,stages:Object.freeze(p.stages)})));
export function breakupProfile(kind){return BREAKUP_PROFILES[kind]??BREAKUP_PROFILES[0];}
export function partRegion(kind,x,tag=''){
 const side=x<0?'port':'starboard',threshold=[.58,.80,.96,1.42][kind]??.58;
 if(tag==='drive')return side+(kind===2?'-wing':'-drive');
 if(tag==='weapon')return side+(kind===3?'-weapon':'-wing');
 if(tag==='wing')return side+'-wing';
 return Math.abs(x)<=threshold?'core':side+'-wing';
}
export function partLimit(kind,quality,motion){return Math.min(breakupProfile(kind).parts,motion?3:quality==='low'?4:7);}
export function stageTimes(kind,quality,motion){const stages=breakupProfile(kind).stages;return motion?[]:quality==='low'?stages.slice(0,1):stages;}
export const BURST_STYLES=Object.freeze(Object.fromEntries(Object.entries({
 blast:[[1,.39,.08],1,1,1],pulse:[[.24,.70,1],.74,1.05,.78],
 missile:[[1,.37,.055],1.12,1.1,1],rail:[[.59,1,.24],.67,.78,1.7],
 siege:[[1,.13,.55],1.25,1.18,1.12],enemy:[[1,.24,.12],.86,.96,.9],
 elite:[[1,.09,.23],1.08,1.12,1.13],capital:[[1,.51,.13],1.32,1.16,1]
}).map(([key,[tint,duration,extent,stretch]])=>[key,Object.freeze({tint:Object.freeze(tint),duration,extent,stretch})])));
export function burstStyle(key){return Object.hasOwn(BURST_STYLES,key)?BURST_STYLES[key]:BURST_STYLES.blast;}
