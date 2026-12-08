import {clamp} from './core.js';
export const CAPITAL_MODULES=Object.freeze([
 {id:'prow',name:'ARMORED PROW',at:[0,0,-75],size:[42,28,51],hp:180},
 {id:'port-armor',name:'PORT ARMOR',at:[-32,0,-20],size:[28,30,68],hp:175},
 {id:'starboard-armor',name:'STARBOARD ARMOR',at:[32,0,-20],size:[28,30,68],hp:175},
 {id:'reactor',name:'REACTOR',at:[0,0,3],size:[34,30,75],hp:260},
 {id:'bridge',name:'COMMAND BRIDGE',at:[0,24,-6],size:[30,18,38],hp:140},
 {id:'port-turret',name:'PORT TURRET',at:[-37,22,-23],size:[22,15,24],hp:110,turret:true},
 {id:'starboard-turret',name:'STARBOARD TURRET',at:[37,22,-23],size:[22,15,24],hp:110,turret:true},
 {id:'port-engine',name:'PORT ENGINE',at:[-26,-2,61],size:[28,29,49],hp:160,engine:true},
 {id:'starboard-engine',name:'STARBOARD ENGINE',at:[26,-2,61],size:[28,29,49],hp:160,engine:true}
].map(Object.freeze));
export const CAPITAL_REWARD=Object.freeze({score:2700,credits:360});
export function newCapitalState(){return {hp:CAPITAL_MODULES.map(m=>m.hp),destroyed:0,finished:false};}
export function damageModule(state,index,damage){if(!state||state.finished||!Number.isFinite(damage)||damage<=0||!(state.hp[index]>0))return {changed:false,removed:false,finished:false,score:0,credits:0};const before=state.destroyed;state.hp[index]=Math.max(0,state.hp[index]-damage);const removed=state.hp[index]===0;if(removed)state.destroyed++;state.finished=state.destroyed===state.hp.length;return {changed:true,removed,finished:state.finished,score:Math.floor(CAPITAL_REWARD.score*state.destroyed/state.hp.length)-Math.floor(CAPITAL_REWARD.score*before/state.hp.length),credits:Math.floor(CAPITAL_REWARD.credits*state.destroyed/state.hp.length)-Math.floor(CAPITAL_REWARD.credits*before/state.hp.length)};}
export function activeEngines(state){return CAPITAL_MODULES.reduce((n,m,i)=>n+Number(Boolean(m.engine)&&state.hp[i]>0),0);}
export function activeTurrets(state){return CAPITAL_MODULES.reduce((n,m,i)=>n+Number(Boolean(m.turret)&&state.hp[i]>0),0);}
// Segment against an axis-aligned box in object local coordinates.
// Expansion is conservative at corners; normal/depth also support overlaps.
export function boxContact(a,b,half,expand=0){let enter=0,exit=1,axis=-1,sign=0,inside=true,minDepth=Infinity,nearAxis=0,nearSign=1;for(let i=0;i<3;i++){const r=half[i]+expand,x=a[i],d=b[i]-x,depth=r-Math.abs(x);if(depth<0)inside=false;if(depth<minDepth){minDepth=depth;nearAxis=i;nearSign=x<0?-1:1;}if(Math.abs(d)<1e-10){if(Math.abs(x)>r)return null;continue;}let t1=(-r-x)/d,t2=(r-x)/d,s=-1;if(t1>t2){[t1,t2]=[t2,t1];s=1;}if(t1>=enter){enter=t1;axis=i;sign=s;}exit=Math.min(exit,t2);if(enter>exit||exit<0||enter>1)return null;}const normal=[0,0,0];if(inside){normal[nearAxis]=nearSign;return {t:0,normal,depth:Math.max(0,minDepth)};}if(axis<0)return null;normal[axis]=sign;return {t:clamp(enter,0,1),normal,depth:0};}
