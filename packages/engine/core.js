// Pure simulation utilities; independent of rendering.
export const CELL = 6000, HALF = CELL/2, MAX_SECTORS=27, MAX_PLANETS=6, MAX_ROCKS=180;
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const approach=(a,b,d)=>a<b?Math.min(a+d,b):Math.max(a-d,b);
export function rng(seed){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^(n>>>15),1|n);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
export function sectorSeed(x,y,z,seed=87102){return (Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791)^seed)>>>0;}
export function rebase(local,cell){const shift=[0,0,0];for(let i=0;i<3;i++){shift[i]=Math.floor((local[i]+HALF)/CELL);local[i]-=shift[i]*CELL;cell[i]+=shift[i];}return shift;}
export function neighbors(cell){const list=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)list.push([cell[0]+x,cell[1]+y,cell[2]+z]);return list;}
export function planetsIn(cell){const [x,y,z]=cell; if(x===0&&y===0&&z===0)return [{id:'origin-a',p:[-1750,480,-3200],r:1040,kind:0,seed:0.21},{id:'origin-b',p:[1900,-650,-3200],r:620,kind:1,seed:0.67},{id:'origin-c',p:[540,1460,-3100],r:300,kind:2,seed:0.92}];const rand=rng(sectorSeed(x,y,z));if(rand()>.42)return [];return [{id:cell.join(':'),p:[(rand()-.5)*4600,(rand()-.5)*4600,(rand()-.5)*4600],r:220+rand()*720,kind:Math.floor(rand()*3),seed:rand()}];}
export function visiblePlanets(cell,local){const result=[];for(const c of neighbors(cell))for(const p of planetsIn(c)){const pos=p.p.map((v,i)=>v+(c[i]-cell[i])*CELL);const distance=Math.hypot(...pos.map((v,i)=>v-local[i]));result.push({...p,pos,distance});}return result.sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id)).slice(0,MAX_PLANETS);}
export const FORMATIONS=Object.freeze(['BELT ARC','RUBBLE CLUSTER','DEBRIS STREAM','SCATTER FIELD']);
export function formationKind(cell){return cell.every(v=>v===0)?'BELT ARC':FORMATIONS[Math.floor(rng(sectorSeed(...cell,542))()*FORMATIONS.length)];}
export function rockDescriptors(cell){
 const rand=rng(sectorSeed(...cell,414)),mode=formationKind(cell),origin=cell.every(v=>v===0),angle=rand()*Math.PI*2,ca=Math.cos(angle),sa=Math.sin(angle),cx=(rand()-.5)*1000,cz=(rand()-.5)*1000,cy=(rand()-.5)*600;
 const out=[],pockets=Array.from({length:5},()=>[(rand()-.5)*3900,(rand()-.5)*1700,(rand()-.5)*3900]);const planets=planetsIn(cell);
 for(let i=0;i<MAX_ROCKS;i++){
  const s=5+Math.pow(rand(),1.55)*42,rx=rand()*6.28,ry=rand()*6.28,rz=rand()*6.28;let x,y,z;
  for(let attempt=0;attempt<14;attempt++){
   const scatter=i>=132||mode==='SCATTER FIELD';
   if(origin&&i>=4&&i<52){const a=(i-4)/48*2.0+2.4+(rand()-.5)*.10,r=760+(rand()-.5)*300;x=-420+Math.cos(a)*r;y=-100+Math.sin(a)*130+(rand()-.5)*160;z=-1140+Math.sin(a)*r;}
   else if(scatter){x=(rand()-.5)*5500;y=(rand()-.5)*5500;z=(rand()-.5)*5500;}
   else if(mode==='BELT ARC'){const a=i/132*5.1+angle+(rand()-.5)*.14,r=1350+rand()*650;const u=Math.cos(a)*r,w=Math.sin(a)*r;x=cx+u*ca-w*sa;z=cz+u*sa+w*ca;y=cy+u*.18+(rand()-.5)*240;}
   else if(mode==='RUBBLE CLUSTER'){const c=pockets[i%pockets.length],a=rand()*6.283,b=rand()*2-1,d=210+Math.pow(rand(),.4)*520,f=Math.sqrt(1-b*b);x=c[0]+Math.cos(a)*f*d;y=c[1]+b*d*.72;z=c[2]+Math.sin(a)*f*d;}
   else{const t=(i/132-.5)*5100+(rand()-.5)*130,w=Math.sin(t*.0017)*330+(rand()-.5)*360;x=cx+t*ca-w*sa;z=cz+t*sa+w*ca;y=cy+Math.sin(t*.0011)*240+(rand()-.5)*260;}
   x=clamp(x,-2800,2800);y=clamp(y,-2800,2800);z=clamp(z,-2800,2800);
   if(origin&&Math.hypot(x,y,z)<180)continue;
   if(planets.some(p=>Math.hypot(x-p.p[0],y-p.p[1],z-p.p[2])<p.r+s+120))continue;
   if(out.some(o=>(o.x-x)**2+(o.y-y)**2+(o.z-z)**2<(o.s+s+14)**2))continue;
   break;
  }
  // Last-resort scatter if a dense formation could not accept this object.
  for(let j=0;j<16&&(planets.some(p=>Math.hypot(x-p.p[0],y-p.p[1],z-p.p[2])<p.r+s+120)||origin&&Math.hypot(x,y,z)<180||out.some(o=>(o.x-x)**2+(o.y-y)**2+(o.z-z)**2<(o.s+s+14)**2));j++){x=(rand()-.5)*5500;y=(rand()-.5)*5500;z=(rand()-.5)*5500;}
  out.push({x,y,z,s,rx,ry,rz,formation:mode});
 }
 return out;
}
export function flightSpeed(speed,throttle,boost,charge,dt,multiplier=1,boostDrain=1,boostRecharge=1){const active=boost&&charge>.025;const t=clamp(Number(throttle)||0,-1,1);const target=(active?420:t<0?85*(1+t):85+125*t)*multiplier;return {speed:approach(speed,target,(active?190:t<0?240:105)*dt),charge:clamp(charge+(active?-.22*boostDrain:.13*boostRecharge)*dt,0,1),boosting:active};}
export function deadzone(v,d=.17){return Math.abs(v)<=d?0:Math.sign(v)*(Math.abs(v)-d)/(1-d);}
export class FixedClock{constructor(step=1/60,maxSteps=5){this.step=step;this.maxSteps=maxSteps;this.acc=0;this.dropped=0;}reset(){this.acc=0;}advance(elapsed,fn){this.acc+=clamp(elapsed,0,.15);let n=0;while(this.acc>=this.step&&n<this.maxSteps){fn(this.step);this.acc-=this.step;n++;}if(this.acc>=this.step){this.dropped+=Math.floor(this.acc/this.step);this.acc%=this.step;}return n;}}

export const damp=(current,target,rate,dt)=>current+(target-current)*(1-Math.exp(-rate*dt));
export const renderAlpha=clock=>clamp(clock.acc/clock.step,0,1);
// Segment/sphere entry time, normalized to [0,1], or null. Handles an inside start.
export function segmentSphere(ax,ay,az,bx,by,bz,cx,cy,cz,r){const dx=bx-ax,dy=by-ay,dz=bz-az,ox=ax-cx,oy=ay-cy,oz=az-cz;const c=ox*ox+oy*oy+oz*oz-r*r;if(c<=0)return 0;const a=dx*dx+dy*dy+dz*dz;if(a<1e-12)return null;const b=ox*dx+oy*dy+oz*dz,disc=b*b-a*c;if(disc<0)return null;const t=(-b-Math.sqrt(disc))/a;return t>=0&&t<=1?t:null;}

// Neighboring sector rocks are sampled in global coordinates, then expressed
// relative to the floating origin. Only the closest MAX_ROCKS are rendered.
export function rockField(cell,local){
 const candidates=[];const resident=new Set();
 for(const c of neighbors(cell)){
  const key=c.join(':');resident.add(key);const rocks=rockDescriptors(c),stations=stationsIn(c);
  if(c.every(v=>v===0)){
   Object.assign(rocks[0],{x:0,y:0,z:-280,s:19});
   Object.assign(rocks[1],{x:4,y:0,z:-640,s:27});
   Object.assign(rocks[2],{x:65,y:18,z:-410,s:20});
   Object.assign(rocks[3],{x:-75,y:-22,z:-490,s:25});
  }
  const dx=(c[0]-cell[0])*CELL,dy=(c[1]-cell[1])*CELL,dz=(c[2]-cell[2])*CELL;
  for(let i=0;i<rocks.length;i++){const r=rocks[i];if(stations.some(s=>Math.hypot(r.x-s.p[0],r.y-s.p[1],r.z-s.p[2])<s.radius+r.s+45))continue;const x=r.x+dx,y=r.y+dy,z=r.z+dz;const d=(x-local[0])**2+(y-local[1])**2+(z-local[2])**2;candidates.push({...r,x,y,z,sector:key,id:key+'/'+i,d});}
 }
 candidates.sort((a,b)=>a.d-b.d||(a.id<b.id?-1:a.id>b.id?1:0));
 return {resident,rocks:candidates.slice(0,MAX_ROCKS)};
}
export class RockMemory{
 constructor(){this.destroyed=new Map();this.resident=new Set();}
 refresh(resident){this.resident=resident;for(const key of this.destroyed.keys())if(!resident.has(key))this.destroyed.delete(key);}
 mark(rock){if(!this.resident.has(rock.sector))return;let set=this.destroyed.get(rock.sector);if(!set){set=new Set();this.destroyed.set(rock.sector,set);}set.add(rock.id);}
 alive(rock){return !this.destroyed.get(rock.sector)?.has(rock.id);}
 get size(){let total=0;for(const set of this.destroyed.values())total+=set.size;return total;}
}

export const MAX_STATIONS=3,MAX_CAPITALS=2;
export function stationsIn(cell){
 const key=cell.join(':'),r=rng(sectorSeed(...cell,9291));if(cell.every(v=>v===0))return [{id:key+'/relay',name:'ORBITAL RELAY',kind:0,p:[640,170,-1420],yaw:.22,radius:185},{id:key+'/foundry',name:'FRONTIER FOUNDRY',kind:1,p:[-1380,-240,-1250],yaw:-.48,radius:185}];
 if(r()>.38)return [];const planets=planetsIn(cell);for(let i=0;i<12;i++){const p=[(r()-.5)*4100,(r()-.5)*3000,(r()-.5)*4100];if(planets.every(o=>Math.hypot(...p.map((v,j)=>v-o.p[j]))>o.r+420)){const kind=r()<.5?0:1;return [{id:key+'/station',name:kind?'FRONTIER FOUNDRY':'ORBITAL RELAY',kind,p,yaw:r()*Math.PI*2,radius:185}];}}return [];
}
export function visibleStations(cell,local){const list=[];for(const c of neighbors(cell))for(const s of stationsIn(c)){const pos=s.p.map((v,i)=>v+(c[i]-cell[i])*CELL);list.push({...s,pos,distance:Math.hypot(...pos.map((v,i)=>v-local[i]))});}return list.sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id)).slice(0,MAX_STATIONS);}
