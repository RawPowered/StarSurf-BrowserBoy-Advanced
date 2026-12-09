// Presentation only. All damage, repair and reward decisions remain in combat rules.
export const IMPACT_ZONES=Object.freeze(['PORT','STARBOARD','VENTRAL','DORSAL','NOSE','AFT']);
export const ZONE_VECTORS=Object.freeze([[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]].map(Object.freeze));
export const SHIELD_RIPPLES=3,RIPPLE_LIFE=.62;
const cap=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
export function zoneIndex(zone){const i=IMPACT_ZONES.indexOf(zone);return i<0?4:i;}
export function unitImpact(vector,zone='NOSE'){
 if(vector?.length===3&&vector.every(Number.isFinite)){const length=Math.hypot(...vector);if(length>1e-6)return vector.map(v=>v/length);}
 return [...ZONE_VECTORS[zoneIndex(zone)]];
}
export function createWear(){return {zones:new Float32Array(6),loss:0,lastZone:4};}
export function resetWear(w){w.zones.fill(0);w.loss=0;w.lastZone=4;}
export function addWear(w,zone,loss,maxHull){
 if(!Number.isFinite(loss)||loss<=0||!Number.isFinite(maxHull)||maxHull<=0)return;
 const i=zoneIndex(zone),delta=cap(loss/maxHull);w.zones[i]=cap(w.zones[i]+delta*2.2);w.lastZone=i;w.loss=cap(w.loss+delta);
}
export function syncWear(w,hull,maxHull){
 const next=Number.isFinite(hull)&&Number.isFinite(maxHull)&&maxHull>0?cap(1-hull/maxHull):0;
 if(next<w.loss){const ratio=w.loss>0?next/w.loss:0;for(let i=0;i<6;i++)w.zones[i]*=ratio;}
 w.loss=next;if(next===0)resetWear(w);return next;
}
export function damageStage(loss){return loss>=.67?3:loss>=.34?2:loss>.001?1:0;}
export function createRipples(){return Array.from({length:SHIELD_RIPPLES},()=>({dir:[0,0,-1],age:RIPPLE_LIFE,strength:0}));}
export function addRipple(pool,vector,zone,absorbed,maxShield){
 if(!Number.isFinite(absorbed)||absorbed<=0)return false;
 let slot=pool.find(s=>s.age>=RIPPLE_LIFE);if(!slot)slot=pool.reduce((a,b)=>a.age>=b.age?a:b);
 const direction=unitImpact(vector,zone);for(let i=0;i<3;i++)slot.dir[i]=direction[i];
 slot.age=0;slot.strength=cap(.35+absorbed/Math.max(1,maxShield)*2.4,.35,1);return true;
}
export function tickRipples(pool,dt){for(const s of pool)s.age=cap(s.age+Math.max(0,dt),0,RIPPLE_LIFE);}
