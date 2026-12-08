import {clamp} from '../engine/core.js';
export const WEAPON_SPECS=Object.freeze([
 {id:'pulse',name:'PULSE CANNON',damage:27,speed:1350,cooldown:.12,life:1.4,homing:false,cone:.085,rockType:0,visual:0},
 {id:'missile',name:'HOMING MISSILE',damage:95,speed:850,cooldown:.68,life:2.4,homing:true,cone:.28,rockType:1,visual:1},
 {id:'rail',name:'RAIL LANCE',damage:165,speed:2600,cooldown:1.35,life:1.1,homing:false,cone:.035,rockType:0,visual:2},
 {id:'siege',name:'SIEGE TORPEDO',damage:240,speed:580,cooldown:2.1,life:3.4,homing:true,cone:.22,rockType:1,visual:3}
].map(Object.freeze));
export function availableSecondary(levels={}){return ['missile',...(levels.rail===1?['rail']:[]),...(levels.siege===1?['siege']:[])];}
export function cycleSecondary(current,available){return available[(available.indexOf(current)+1)%available.length]??'missile';}
export const SYSTEMS=Object.freeze(['PROPULSION','MANEUVERING','WEAPONS']);
export function createSystems(){return {PROPULSION:0,MANEUVERING:0,WEAPONS:0};}
export function damageSystem(s,zone,hullDamage){if(!Number.isFinite(hullDamage)||hullDamage<=0)return null;const id=zone==='AFT'?'PROPULSION':zone==='NOSE'||zone==='DORSAL'?'WEAPONS':zone==='PORT'||zone==='STARBOARD'||zone==='VENTRAL'?'MANEUVERING':null;if(!id)return null;const duration=clamp(4+hullDamage*.22,5,13);s[id]=Math.max(s[id],duration);return id;}
export function tickSystems(s,dt){for(const k of SYSTEMS)s[k]=Math.max(0,s[k]-dt);}
export function systemModifiers(s){return {speed:s.PROPULSION>0?.65:1,boost:s.PROPULSION<=0,steer:s.MANEUVERING>0?.58:1,cooldown:s.WEAPONS>0?1.65:1};}
// Three drones take turns pressing the attack while their squadmates flank.
export function swarmTactic(age,slot){const t=((age%6)+6)%6,turn=Math.floor(t/2),role=((slot%3)+3)%3,attacking=role===turn;return {attacking,side:role===0?-1:role===1?1:0,vertical:role===2?1:role===0?-.42:.42,seek:attacking?1:.32,canFire:attacking&&t%2<1.45};}
