import {clamp} from '../engine/core.js';
export const MAX_ENEMIES=24,MAX_NEUTRALS=4,MAX_HOSTILE_SHOTS=96,MAX_PICKUPS=48;
export const CLASSES=Object.freeze([
 Object.freeze({name:'Raider',hp:55,speed:125,turn:2.4,radius:9,scale:1.05,delay:2.5,damage:9,reward:35,score:250,color:0xe85d49}),
 Object.freeze({name:'Interceptor',hp:85,speed:178,turn:3.4,radius:9,scale:.93,delay:1.8,damage:12,reward:60,score:400,color:0xffb150}),
 Object.freeze({name:'Swarm drone',hp:30,speed:150,turn:3.6,radius:7,scale:.72,delay:3.0,damage:7,reward:18,score:150,color:0xbd7af5}),
 Object.freeze({name:'Elite gunship',hp:220,speed:110,turn:1.8,radius:14,scale:1.65,delay:3.1,damage:22,reward:150,score:1000,color:0xff4375})
]);
export function createVitals(stats={maxShield:100,maxHull:100,recharge:11}){return {shield:stats.maxShield,hull:stats.maxHull,maxShield:stats.maxShield,maxHull:stats.maxHull,recharge:stats.recharge,sinceHit:999,flash:0};}
export function upgradeVitals(v,stats){v.shield=clamp(v.shield+Math.max(0,stats.maxShield-v.maxShield),0,stats.maxShield);v.hull=clamp(v.hull+(v.hull>0?Math.max(0,stats.maxHull-v.maxHull):0),0,stats.maxHull);v.maxShield=stats.maxShield;v.maxHull=stats.maxHull;v.recharge=stats.recharge;}
export function applyDamage(v,damage){if(v.hull<=0||!Number.isFinite(damage)||damage<=0)return false;const absorbed=Math.min(v.shield,damage);v.shield-=absorbed;v.hull=clamp(v.hull-(damage-absorbed),0,v.maxHull);v.sinceHit=0;v.flash=.28;return true;}
export function tickVitals(v,dt){v.sinceHit+=dt;v.flash=Math.max(0,v.flash-dt);if(v.hull>0&&v.sinceHit>=4)v.shield=Math.min(v.maxShield,v.shield+v.recharge*dt);}
export function threatLimit(seconds){return Math.min(MAX_ENEMIES,4+Math.floor(Math.max(0,seconds)/20)*3);}
export function selectWave(seconds){return seconds<18?[0,0]:seconds<40?[0,1,2]:seconds<65?[1,2,2,2]:[3,2,2,2];}
export function rewardFor(kind){return CLASSES[kind]?.reward??0;}
