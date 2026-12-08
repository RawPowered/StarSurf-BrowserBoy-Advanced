import {FRACTURE_COUNTS,fractureTier} from '../rendering/fracture.js';
export const ROCK_SCORE=100,ROCK_CREDITS=10,CHUNK_LIFETIME=18,ROCK_MISSILE_MULTIPLIER=1.7;
export const rockWeaponDamage=(type,damage)=>type===1?damage*ROCK_MISSILE_MULTIPLIER:damage;
export const PRIMARY_CHUNK_SLOTS=5,SECONDARY_CHUNK_SLOTS=3;
export const MAX_TARGETABLE_CHUNKS=FRACTURE_COUNTS.reduce((a,b)=>a+b,0)*(PRIMARY_CHUNK_SLOTS+2*SECONDARY_CHUNK_SLOTS);
export function cellHP(radius){return Math.round(radius<13?16+radius*.85:radius<28?25+radius*.90:38+radius*1.05);}
export function chunkHP(radius,depth){return Math.max(12,Math.round(radius*(depth===1?1.10:.55)+ (depth===1?12:7)));}
export function newRockState(radius){const count=FRACTURE_COUNTS[fractureTier(radius)],max=cellHP(radius);return {hp:Array(count).fill(max),max,removed:0};}
export function applyRockDamage(state,index,damage,secondary=false,neighbors=[]){if(!state||!Number.isFinite(damage)||damage<=0||!(state.hp[index]>0))return {removed:[],score:0,credits:0,changed:false};const before=state.removed,removed=[];function apply(i,d){if(!(state.hp[i]>0)||d<=0)return;state.hp[i]=Math.max(0,state.hp[i]-d);if(state.hp[i]===0){removed.push(i);state.removed++;}}apply(index,damage);if(secondary)for(const [i,factor] of neighbors)if(i!==index)apply(i,damage*factor);const count=state.hp.length;return {removed,score:Math.floor(ROCK_SCORE*state.removed/count)-Math.floor(ROCK_SCORE*before/count),credits:Math.floor(ROCK_CREDITS*state.removed/count)-Math.floor(ROCK_CREDITS*before/count),changed:true};}
export class ResidentDamage {
 constructor(){this.sectors=new Map();this.resident=new Set();}
 refresh(resident){this.resident=resident;for(const key of this.sectors.keys())if(!resident.has(key))this.sectors.delete(key);}
 get(rock,create=false){let map=this.sectors.get(rock.sector);if(!map&&create&&this.resident.has(rock.sector)){map=new Map();this.sectors.set(rock.sector,map);}if(!map)return null;let state=map.get(rock.id);if(!state&&create){state=newRockState(rock.s);map.set(rock.id,state);}return state??null;}
 get size(){let n=0;for(const m of this.sectors.values())n+=m.size;return n;}
}
