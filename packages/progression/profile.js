import {componentModifiers} from './components.js';
import {freshWorkshop,decodeWorkshop,customize,buildFor} from './workshop.js';
import {SHIPS,shipSpec,ownsShip,selectShip} from './ships.js';
// Versioned local economy; callers must hold the shared game lock for writes.
export const PROFILE_KEY='starsurf-profile-v1', SESSION_LOCK='starsurf-first-flight';
export const MAX_LEVEL=5, MAX_CREDITS=1_000_000_000;
export const UPGRADES=Object.freeze([
 {id:'cannon',name:'Pulse cannon',desc:'Increase cannon and missile damage.',base:100,unit:'damage',bonus:18},
 {id:'cycle',name:'Fire control',desc:'Reduce weapon cooldowns.',base:130,unit:'fire rate',bonus:12},
 {id:'shield',name:'Shield capacitor',desc:'Increase shield capacity.',base:100,unit:'shield',bonus:25},
 {id:'armor',name:'Hull reinforcement',desc:'Increase maximum hull integrity.',base:120,unit:'hull',bonus:25},
 {id:'engine',name:'Afterburner',desc:'Increase cruise, throttle and boost speed.',base:150,unit:'speed',bonus:12},
 {id:'magnet',name:'Credit collector',desc:'Collect credit pickups from farther away.',base:90,unit:'range',bonus:25},
 {id:'recharge',name:'Shield recycler',desc:'Increase shield recharge per second.',base:140,unit:'recharge',bonus:20},
 {id:'rail',name:'Rail Lance',desc:'Unlock a precise, ultra-fast heavy kinetic shot. Cycle with V / D-pad Right.',base:450,unit:'165 base damage',bonus:0,max:1,weapon:true},
 {id:'siege',name:'Siege Torpedo',desc:'Unlock a slow, devastating homing torpedo for armor and rock. Cycle with V / D-pad Right.',base:850,unit:'240 base damage',bonus:0,max:1,weapon:true},
 ...SHIPS.filter(s=>s.cost>0).map(s=>({id:'ship_'+s.id,name:s.name,desc:s.description,base:s.cost,unit:s.role,bonus:0,max:1,ship:true}))
].map(Object.freeze));
const valid=(v,max=MAX_CREDITS)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const bounded=n=>Math.min(MAX_CREDITS,Math.max(0,Math.floor(n)));
export function freshProfile(){return {schema:1,revision:0,credits:100,lifetimeCredits:0,bestScore:0,selectedShip:'vanguard',workshop:freshWorkshop(),levels:Object.fromEntries(UPGRADES.map(u=>[u.id,0]))};}
export function decodeProfile(raw){if(raw===null)return freshProfile();const p=JSON.parse(raw);if(!p||p.schema!==1||!valid(p.revision,Number.MAX_SAFE_INTEGER)||!valid(p.credits)||!valid(p.lifetimeCredits)||!valid(p.bestScore)||!p.levels||UPGRADES.some(u=>!valid((u.weapon||u.ship)&&p.levels[u.id]===undefined?0:p.levels[u.id],u.max??MAX_LEVEL)))throw Error('Saved profile is invalid or unsupported; it has not been overwritten.');const selectedShip=p.selectedShip===undefined?'vanguard':p.selectedShip;if(!ownsShip(p,selectedShip))throw Error('Saved ship selection is invalid; profile not overwritten.');return {schema:1,revision:p.revision,credits:p.credits,lifetimeCredits:p.lifetimeCredits,bestScore:p.bestScore,selectedShip,workshop:decodeWorkshop(p.workshop),levels:Object.fromEntries(UPGRADES.map(u=>[u.id,p.levels[u.id]??0]))};}
export function upgradeCost(id,level){const u=UPGRADES.find(u=>u.id===id);if(!u||!valid(level,u.max??MAX_LEVEL)||level===(u.max??MAX_LEVEL))return null;return Math.round(u.base*Math.pow(1.65,level)/5)*5;}
export function purchase(profile,id){const level=profile.levels[id]??0,cost=upgradeCost(id,level);if(cost===null)return {ok:false,reason:'MAX LEVEL OR UNKNOWN UPGRADE',profile};if(profile.credits<cost)return {ok:false,reason:'NOT ENOUGH CREDITS',profile};return {ok:true,cost,profile:{...profile,revision:profile.revision+1,credits:profile.credits-cost,selectedShip:id.startsWith('ship_')?id.slice(5):profile.selectedShip??'vanguard',levels:{...profile.levels,[id]:level+1}}};}
export function bankRun(profile,creditDelta,score){if(!valid(creditDelta)||!valid(score))throw Error('Invalid run settlement');if(!creditDelta&&score<=profile.bestScore)return profile;return {...profile,revision:profile.revision+1,credits:bounded(profile.credits+creditDelta),lifetimeCredits:bounded(profile.lifetimeCredits+creditDelta),bestScore:Math.max(profile.bestScore,score)};}
export function deriveStats(profile=freshProfile(),activeShip=profile.selectedShip??'vanguard',activeBuild){const l=profile.levels,s=shipSpec(ownsShip(profile,activeShip)?activeShip:'vanguard'),b=activeBuild??buildFor(profile,s.id),m=componentModifiers(b);return {ship:s.id,steer:s.steer*m.steer,radius:s.radius*(b.body==='fortress'?1.05:1),damage:s.damage*(1+l.cannon*.18),cooldown:1/(1+l.cycle*.12),primaryDamage:m.primaryDamage,primaryCooldown:m.primaryCooldown,boostDrain:m.boostDrain,boostRecharge:m.boostRecharge,maxShield:Math.round((s.shield+l.shield*25)*m.shield),maxHull:Math.round((s.hull+l.armor*25)*m.hull),speed:s.speed*(1+l.engine*.12)*m.speed,magnet:210*(1+l.magnet*.25),recharge:11*(1+l.recharge*.20),rail:l.rail===1,siege:l.siege===1};}
export class ProfileStore{
 constructor(storage){this.storage=storage;}
 read(){return decodeProfile(this.storage.getItem(PROFILE_KEY));}
 commit(before,after){const current=this.read();if(current.revision!==before.revision||JSON.stringify(current)!==JSON.stringify(before))throw Error('Profile changed in another session; retry.');if(after===before)return before;decodeProfile(JSON.stringify(after));this.storage.setItem(PROFILE_KEY,JSON.stringify(after));return after;}
 earn(delta,score){const p=this.read();return this.commit(p,bankRun(p,delta,score));}
 buy(id){const p=this.read(),r=purchase(p,id);if(r.ok)r.profile=this.commit(p,r.profile);return r;}
 customize(id,action){const p=this.read(),r=customize(p,id,action);if(r.ok)r.profile=this.commit(p,r.profile);return r;}
 equip(id){const p=this.read(),r=selectShip(p,id);if(r.ok)r.profile=this.commit(p,r.profile);return r;}
}
