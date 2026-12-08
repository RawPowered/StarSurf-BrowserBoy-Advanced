import * as T from '../../vendor/three.module.min.js';
import {CELL,MAX_STATIONS,MAX_CAPITALS,visibleStations,rng,segmentSphere} from '../engine/core.js';
import {CAPITAL_MODULES,newCapitalState,damageModule,activeEngines,boxContact} from '../engine/structure-rules.js';
import {mergeGeometries} from '../../vendor/utils/BufferGeometryUtils.js';
const Q0=new T.Quaternion(),UP=new T.Vector3(0,1,0);
function materials(){return [new T.MeshStandardMaterial({color:0x98aab8,metalness:.68,roughness:.32}),new T.MeshStandardMaterial({color:0x263645,metalness:.62,roughness:.39}),new T.MeshStandardMaterial({color:0x667d8f,metalness:.72,roughness:.30}),new T.MeshStandardMaterial({color:0xb18b51,metalness:.6,roughness:.37}),new T.MeshBasicMaterial({color:0x80dfff,toneMapped:false}),new T.MeshBasicMaterial({color:0xff7960,toneMapped:false}),new T.MeshStandardMaterial({color:0x304d69,metalness:.45,roughness:.26,emissive:0x16314d,emissiveIntensity:.42})];}
class Builder{
 constructor(m){this.m=m;this.b=m.map(()=>[]);this.matrix=new T.Matrix4();this.q=new T.Quaternion();this.e=new T.Euler();this.p=new T.Vector3();this.s=new T.Vector3();}
 add(g,i,p,rot=[0,0,0]){const n=g.index?g.toNonIndexed():g;if(n!==g)g.dispose();this.matrix.compose(this.p.set(...p),this.q.setFromEuler(this.e.set(...rot)),this.s.set(1,1,1));n.applyMatrix4(this.matrix);this.b[i].push(n);}
 box(i,p,s,rot){this.add(new T.BoxGeometry(...s),i,p,rot);}
 cylinder(i,p,r1,r2,h,rot=[Math.PI/2,0,0],n=12){this.add(new T.CylinderGeometry(r1,r2,h,n),i,p,rot);}
 finish(root){this.b.forEach((parts,i)=>{if(!parts.length)return;const g=mergeGeometries(parts,false);for(const p of parts)p.dispose();if(!g)throw Error('Structure material batch failed');root.add(new T.Mesh(g,this.m[i]));});}
}
const def=(name,at,size,roll=0)=>({name,at,size,roll});
function stationDefs(kind){const d=[def('HUB',[0,0,0],[54,54,100]),def('FORE DOCK',[0,0,-73],[38,38,44]),def('AFT DOCK',[0,0,73],[38,38,44])];if(kind===0){for(let i=0;i<12;i++){const a=i*Math.PI/6;d.push(def('RING SEGMENT',[Math.cos(a)*121,Math.sin(a)*121,0],[24,65,34],a));}for(let i=0;i<4;i++){const a=i*Math.PI/2;d.push(def('SUPPORT',[Math.cos(a)*72,Math.sin(a)*72,0],[92,11,19],a));}for(const s of [-1,1])d.push(def('SOLAR ARRAY',[s*158,0,0],[50,40,8]));}
 else{d.push(def('SPINE',[0,0,0],[35,35,250]));for(const side of [-1,1])for(const z of [-75,0,75])d.push(def('HABITAT',[side*62,0,z],[74,44,55]));for(const side of [-1,1]){d.push(def('ARRAY',[side*132,0,18],[65,70,7]));d.push(def('GANTRY',[side*76,32,-35],[105,11,14]));}}return d;}
function partGeometry(root,m,d,capital=false){
 const b=new Builder(m),[w,h,l]=d.size,isTurret=d.turret,isEngine=d.engine,name=d.name??'',solar=name.includes('ARRAY');b.box(solar?6:1,[0,0,0],[w*.98,h*.92,l*.98]);
 if(solar){for(let i=-2;i<=2;i++)b.box(2,[i*w*.18,h*.49,0],[w*.018,.8,l*.94]);for(let j=-2;j<=2;j++)b.box(2,[0,h*.50,j*l*.18],[w*.96,.8,l*.018]);}
 else{
  b.box(0,[0,h*.42,0],[w*.9,h*.14,l*.92]);b.box(2,[0,-h*.43,0],[w*.88,h*.13,l*.88]);b.box(0,[w*.44,0,0],[w*.12,h*.76,l*.87]);b.box(0,[-w*.44,0,0],[w*.12,h*.76,l*.87]);
  for(let j=-2;j<=2;j++){const z=j*l*.17;b.box(1,[0,h*.50,z],[w*.82,Math.min(1.4,h*.055),Math.max(.7,l*.024)]);for(const side of [-1,1]){b.box(capital?5:4,[side*w*.30,h*.51,z],[w*.12,.65,Math.max(1.1,l*.042)]);b.box(2,[side*w*.50,0,z],[.7,h*.45,l*.04]);}}
  for(const side of [-1,1])b.box(3,[side*w*.40,h*.51,0],[w*.06,.72,l*.72]);
  if(isEngine){b.cylinder(2,[0,0,l*.36],h*.31,h*.36,l*.25);b.cylinder(1,[0,0,l*.47],h*.25,h*.27,l*.08);b.cylinder(5,[0,0,l*.51],h*.20,h*.20,.9);for(let j=-1;j<=1;j++)b.box(1,[0,h*.54,j*l*.17],[w*.58,1.2,l*.04]);}
  if(isTurret){b.cylinder(2,[0,h*.32,0],w*.30,w*.37,h*.25,[0,0,0],10);for(const s of [-1,1]){b.box(1,[s*w*.18,h*.47,-l*.22],[w*.12,h*.15,l*.50]);b.box(5,[s*w*.18,h*.47,-l*.46],[w*.10,h*.10,1.2]);}}
  if(name==='COMMAND BRIDGE')for(let j=-2;j<=2;j++)b.box(6,[j*w*.17,h*.26,-l*.495],[w*.13,h*.33,1.1]);
  if(name==='HUB'){b.cylinder(2,[0,0,0],w*.48,w*.48,l*.82);for(const s of [-1,1])b.cylinder(4,[0,0,s*l*.46],w*.25,w*.25,1.2);}
 }
 b.finish(root);
}
function createObject(scene,materials,defs,kind){const root=new T.Group(),p=new T.Vector3(),q=new T.Quaternion();const parts=defs.map(d=>{const node=new T.Group(),rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),d.roll??0);node.position.set(...d.at);node.quaternion.copy(rot);partGeometry(node,materials,d,kind==='capital');root.add(node);return {def:d,node,at:new T.Vector3(...d.at),rot,half:d.size.map(v=>v*.5),center:new T.Vector3(),worldQ:new T.Quaternion(),inverse:new T.Quaternion()};});root.visible=false;scene.add(root);return {root,p,q,parts,active:false,id:'',kind,radius:kind==='capital'?125:185,velocity:new T.Vector3(),state:null,cd:[0,0],uid:0};}
export class Structures{
 constructor(scene,world){this.world=world;this.materials=materials();this.stations=Array.from({length:MAX_STATIONS},()=>[createObject(scene,this.materials,stationDefs(0),'station'),createObject(scene,this.materials,stationDefs(1),'station')]);this.capitals=Array.from({length:MAX_CAPITALS},()=>createObject(scene,this.materials,CAPITAL_MODULES,'capital'));this.tmp=new T.Vector3();this.tmp2=new T.Vector3();this.a=new T.Vector3();this.b=new T.Vector3();this.n=new T.Vector3();this.aim=new T.Vector3();this.next=new T.Vector3();this.playerLocal=new T.Vector3();this.rand=rng(73158);this.timer=17;this.uid=0;this.destroyed=0;this.modulesDestroyed=0;this.lastCell='';this.lastCenter=new T.Vector3();this.lastTarget=null;this.refresh([0,0,0],[0,0,0]);}
 get stationCount(){return this.stations.flat().filter(s=>s.active).length;}
 get capitalCount(){return this.capitals.filter(s=>s.active).length;}
 get modules(){return this.capitals.reduce((n,s)=>n+(s.active?s.state.hp.filter(h=>h>0).length:0),0);}
 objects(){return [...this.stations.flat(),...this.capitals];}
 sync(s){s.root.position.copy(s.p);s.root.quaternion.copy(s.q);for(const part of s.parts){part.center.copy(part.at).applyQuaternion(s.q).add(s.p);part.worldQ.copy(s.q).multiply(part.rot);part.inverse.copy(part.worldQ).invert();}}
 hide(s){s.active=false;s.root.visible=false;}
 refresh(cell,local){const ds=visibleStations(cell,local);for(let i=0;i<this.stations.length;i++){const d=ds[i];for(const s of this.stations[i])this.hide(s);if(!d)continue;const s=this.stations[i][d.kind];s.active=true;s.root.visible=true;s.id=d.id;s.name=d.name;s.p.set(...d.pos);s.q.setFromAxisAngle(UP,d.yaw);this.sync(s);}this.lastCell=cell.join(':');this.lastCenter.set(...local);}
 maybeRefresh(cell,local){if(this.lastCell!==cell.join(':')||this.lastCenter.distanceToSquared(this.tmp.set(...local))>700**2)this.refresh(cell,local);}
 spawn(pos,yaw=0){const s=this.capitals.find(o=>!o.active);if(!s)return null;s.active=true;s.root.visible=true;s.id='capital/'+(++this.uid);s.uid=this.uid;s.name='DREADNOUGHT';s.p.copy(pos);s.q.setFromAxisAngle(UP,yaw);s.velocity.set(0,0,0);s.state=newCapitalState();s.cd=[1.8,3.2];for(const p of s.parts)p.node.visible=true;this.sync(s);return s;}
 contact(a,b,radius=0,limit=1.000001,ignore=null){let best=limit,result=null;for(const s of this.objects()){if(!s.active||s===ignore)continue;const broad=segmentSphere(a.x,a.y,a.z,b.x,b.y,b.z,s.p.x,s.p.y,s.p.z,s.radius+radius);if(broad===null||broad>best)continue;for(let i=0;i<s.parts.length;i++){if(s.kind==='capital'&&s.state.hp[i]<=0)continue;const p=s.parts[i];this.a.copy(a).sub(p.center).applyQuaternion(p.inverse);this.b.copy(b).sub(p.center).applyQuaternion(p.inverse);const h=boxContact(this.a.toArray(),this.b.toArray(),p.half,radius);if(h&&(h.t<best-1e-8||Math.abs(h.t-best)<1e-8&&(!result||h.depth<result.depth))){best=h.t;result={...h,normal:this.n.fromArray(h.normal).applyQuaternion(p.worldQ).toArray(),object:s,index:i,kind:s.kind==='station'?'SPACE STATION':'CAPITAL SHIP',velocity:s.velocity};}}}return result;}
 trace(a,b,limit=1.000001,ignore=null){return this.contact(a,b,0,limit,ignore);}
 hit(h,damage,point,weapons){const s=h.object;if(!s.active)return false;if(s.kind==='station'){weapons.fx?.impact(point.x,point.y,point.z,3);return true;}const outcome=damageModule(s.state,h.index,damage);if(!outcome.changed)return false;weapons.hits++;weapons.score+=outcome.score;weapons.credits+=outcome.credits;weapons.fx?.impact(point.x,point.y,point.z,5);if(outcome.removed){s.parts[h.index].node.visible=false;this.modulesDestroyed++;const p=s.parts[h.index].center;weapons.fx?.explosion(p.x,p.y,p.z,23);if(outcome.finished){this.destroyed++;weapons.fx?.explosion(s.p.x,s.p.y,s.p.z,49);this.hide(s);}}return true;}
 target(a,b){const h=this.trace(a,b);if(!h)return null;const s=h.object;return {object:s,name:s.name,part:s.parts[h.index].def.name,range:s.p.distanceTo(a),hp:s.kind==='capital'?s.state.hp[h.index]:null,max:s.parts[h.index].def.hp,remaining:s.kind==='capital'?s.state.hp.length-s.state.destroyed:null};}
 clear(pos,radius,ignore=null){for(const p of this.world.planets)if(p.descriptor&&pos.distanceToSquared(p.root.position)<(p.descriptor.r+radius+75)**2)return false;for(const s of this.objects())if(s.active&&s!==ignore&&pos.distanceToSquared(s.p)<(s.radius+radius+20)**2)return false;return !this.world.mining.contact(pos,pos,radius);}
 update(dt,player,q,arena){this.timer-=dt;if(this.timer<=0){this.timer=26;if(this.capitalCount<MAX_CAPITALS){for(let i=0;i<8;i++){this.tmp.set((this.rand()<.5?-1:1)*(220+this.rand()*340),(this.rand()-.5)*200,-(730+this.rand()*480)).applyQuaternion(q).add(player);if(this.clear(this.tmp,125)&&[...arena.enemies,...arena.neutrals].every(e=>!e.active||e.p.distanceToSquared(this.tmp)>145**2)){this.spawn(this.tmp,this.rand()*6.28);break;}}}}
 for(const s of this.capitals){if(!s.active)continue;if(s.p.distanceToSquared(player)>3000**2){this.hide(s);continue;}const speed=activeEngines(s.state)*13;this.aim.set(0,0,-1).applyQuaternion(s.q).multiplyScalar(speed);this.next.copy(s.p).addScaledVector(this.aim,dt);if(speed>0&&this.clear(this.next,125,s)){s.velocity.copy(this.aim);s.p.copy(this.next);this.sync(s);}else s.velocity.set(0,0,0);
 for(const [j,index] of [5,6].entries()){if(s.state.hp[index]<=0)continue;s.cd[j]-=dt;if(s.cd[j]<=0&&s.p.distanceToSquared(player)<1100**2){const part=s.parts[index];this.tmp.copy(player).sub(part.center).normalize();this.tmp2.copy(part.center).addScaledVector(this.tmp,Math.max(...part.half)+3);if(arena.lineClear(this.tmp2,player,s)&&arena.fireBolt(this.tmp2,player,16))s.cd[j]=3.4+j*.55;else s.cd[j]=.65;}}
 }}
 rebase(shift){for(const s of this.objects())if(s.active){s.p.x-=shift[0]*CELL;s.p.y-=shift[1]*CELL;s.p.z-=shift[2]*CELL;this.sync(s);}}
}
