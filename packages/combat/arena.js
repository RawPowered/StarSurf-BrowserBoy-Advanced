import * as T from '../../vendor/three.module.min.js';
import {CELL,segmentSphere,rng} from '../engine/core.js';
import {CLASSES,MAX_ENEMIES,MAX_NEUTRALS,MAX_HOSTILE_SHOTS,MAX_PICKUPS,createVitals,applyDamage,tickVitals,threatLimit,selectWave} from './rules.js';
const FORWARD=new T.Vector3(0,0,-1),UP=new T.Vector3(0,1,0),ZERO=new T.Vector3();
export class Arena {
 constructor(scene,world,ship,onSound,fleet){
  this.scene=scene;this.world=world;this.onSound=onSound;this.vitals=createVitals();this.stats={magnet:210};this.time=0;this.waveTimer=3;this.wave=0;this.kills=0;this.collected=0;this.damageEvents=0;this.uid=0;this.random=rng(91437);this.enemies=[];this.neutrals=[];this.bolts=[];this.pickups=[];this.tmp=new T.Vector3();this.tmp2=new T.Vector3();this.dir=new T.Vector3();this.side=new T.Vector3();this.look=new T.Matrix4();this.targetQ=new T.Quaternion();this.cameraVec=new T.Vector3();this.aimVec=new T.Vector3();this.neutralTimer=0;
  const shellGeo=new T.SphereGeometry(1,18,12),shieldMat=new T.MeshBasicMaterial({color:0x65deff,transparent:true,opacity:.25,wireframe:true,depthWrite:false,blending:T.AdditiveBlending});
  const markerGeo=new T.SphereGeometry(.52,8,6),wingGeo=new T.BoxGeometry(1.2,.22,2.8);
  const palettes=[...CLASSES.map(c=>c.color),0x74d8ac];
  const armor=palettes.map(color=>new T.MeshStandardMaterial({color,metalness:.48,roughness:.4,emissive:color,emissiveIntensity:.10}));
  const lights=palettes.map(color=>new T.MeshBasicMaterial({color}));
  const base=ship.root.children[0];
  const make=(neutral,i)=>{const root=new T.Group(),hulls=(neutral?[fleet?.[3]??base]:[fleet?.[0]??base,fleet?.[1]??base,fleet?.[2]??base]).map(model=>model.clone(true));for(const h of hulls)root.add(h);const category=neutral?3:0;
   const recolor=k=>{hulls.forEach((h,j)=>h.visible=neutral||j===k);for(const wing of wings){wing.material=armor[k];}beacon.material=lights[k];};
   const wings=[];for(const x of [-2.0,2.0]){const w=new T.Mesh(wingGeo,armor[category]);w.position.set(x,-.2,.4);w.rotation.z=x<0?-.28:.28;root.add(w);wings.push(w);}
   const beacon=new T.Mesh(markerGeo,lights[category]);beacon.position.set(0,.5,3.2);root.add(beacon);
   const shield=new T.Mesh(shellGeo,shieldMat);shield.scale.setScalar(4.8);shield.visible=false;root.add(shield);recolor(category);root.visible=false;scene.add(root);
   return {root,hulls,wings,beacon,shield,recolor,neutral,active:false,p:new T.Vector3(),prev:new T.Vector3(),q:new T.Quaternion(),prevQ:new T.Quaternion(),velocity:new T.Vector3(),hp:0,kind:0,uid:0,cd:0,flash:0,phase:i*1.9,grace:0};};
  for(let i=0;i<MAX_ENEMIES;i++)this.enemies.push(make(false,i));
  for(let i=0;i<MAX_NEUTRALS;i++)this.neutrals.push(make(true,i));
  const boltGeo=new T.CylinderGeometry(.5,.5,12,8),boltMat=new T.MeshBasicMaterial({color:0xff553c});for(let i=0;i<MAX_HOSTILE_SHOTS;i++){const mesh=new T.Mesh(boltGeo,boltMat);mesh.visible=false;scene.add(mesh);this.bolts.push({mesh,p:new T.Vector3(),prev:new T.Vector3(),v:new T.Vector3(),life:0,damage:0});}
  const pickGeo=new T.OctahedronGeometry(2.4),pickMat=new T.MeshBasicMaterial({color:0xffd36a});for(let i=0;i<MAX_PICKUPS;i++){const mesh=new T.Mesh(pickGeo,pickMat);mesh.visible=false;scene.add(mesh);this.pickups.push({mesh,p:new T.Vector3(),life:0,value:0});}
  this.playerShield=new T.Mesh(shellGeo,shieldMat);this.playerShield.scale.setScalar(5.6);this.playerShield.visible=false;scene.add(this.playerShield);
 }
 get count(){return this.enemies.reduce((n,e)=>n+Number(e.active),0);}
 get neutralCount(){return this.neutrals.reduce((n,e)=>n+Number(e.active),0);}
 get pickupCount(){return this.pickups.reduce((n,p)=>n+Number(p.life>0),0);}
 clearPosition(p,r){for(const planet of this.world.planets){if(planet.descriptor&&p.distanceToSquared(planet.root.position)<(planet.descriptor.r+r+75)**2)return false;}return true;}
 spawnAt(kind,p,neutral=false){const e=(neutral?this.neutrals:this.enemies).find(e=>!e.active);if(!e)return null;const c=CLASSES[kind]??CLASSES[0];e.kind=kind;e.uid=++this.uid;e.active=true;e.hp=neutral?1:c.hp;e.p.copy(p);e.prev.copy(p);e.q.identity();e.prevQ.copy(e.q);e.velocity.set(0,0,0);e.cd=1.4+this.random()*1.4;e.flash=0;e.grace=.6;e.shield.visible=false;e.recolor(neutral?3:kind);e.root.scale.setScalar(neutral?.84:c.scale);e.wings[0].scale.z=e.wings[1].scale.z=kind===1?1.35:kind===2?.65:1;e.root.position.copy(p);e.root.quaternion.copy(e.q);e.root.visible=true;return e;}
 spawnNear(kind,pos,q,neutral=false,formation=0){for(let i=0;i<8;i++){const side=formation===0?(this.random()<.5?-1:1):Math.sign(formation);this.tmp.set(side*(80+this.random()*180)+formation*28,(this.random()-.5)*140,-(430+this.random()*340)).applyQuaternion(q).add(pos);if(this.clearPosition(this.tmp,40))return this.spawnAt(kind,this.tmp,neutral);}return null;}
 despawn(e){e.active=false;e.root.visible=false;e.shield.visible=false;}
 hit(e,damage,weapons){if(!e.active||!Number.isFinite(damage)||damage<=0)return false;e.hp-=damage;e.flash=.2;weapons.hits++;if(e.hp>0){this.onSound?.('hit');return true;}const c=CLASSES[e.kind];this.despawn(e);this.kills++;weapons.score+=c.score;weapons.burst(e.p.x,e.p.y,e.p.z,14*c.scale);this.drop(e.p,c.reward);this.onSound?.('hit');return true;}
 drop(pos,value){const p=this.pickups.find(p=>p.life<=0);if(!p)return false;p.life=14;p.value=value;p.p.copy(pos);p.mesh.position.copy(pos);p.mesh.visible=true;return true;}
 target(pos,q,cone=.10,range=1600){this.dir.copy(FORWARD).applyQuaternion(q);let best=null,bestCost=Infinity;for(const e of this.enemies){if(!e.active)continue;this.aimVec.copy(e.p).sub(pos);const d=this.aimVec.length();if(d<1||d>range)continue;const angle=1-this.dir.dot(this.aimVec.multiplyScalar(1/d));if(angle>1-Math.cos(cone))continue;const cost=angle*1000+d*.002;if(cost<bestCost){best=e;bestCost=cost;}}return best;}
 hostileFire(e,player){const b=this.bolts.find(b=>b.life<=0);if(!b)return false;this.dir.copy(player).sub(e.p).normalize();b.p.copy(e.p).addScaledVector(this.dir,7);b.prev.copy(b.p);b.v.copy(this.dir).multiplyScalar(440);b.damage=CLASSES[e.kind].damage;b.life=3.4;b.mesh.quaternion.setFromUnitVectors(UP,this.dir);b.mesh.position.copy(b.p);b.mesh.visible=true;return true;}
 damage(amount){if(!applyDamage(this.vitals,amount))return;this.damageEvents++;this.onSound?.('hit');}
 update(dt,pos,q,weapons){
  this.time+=dt;tickVitals(this.vitals,dt);
  this.waveTimer-=dt;if(this.waveTimer<=0){this.waveTimer=this.count===0?3.5:8.5;const wave=selectWave(this.time);const room=threatLimit(this.time)-this.count;let spawned=0;for(let i=0;i<Math.min(room,wave.length);i++)if(this.spawnNear(wave[i],pos,q,false,i%2?i+1:-i-1))spawned++;if(spawned)this.wave++;}
  this.neutralTimer-=dt;if(this.neutralTimer<=0){this.neutralTimer=13;if(this.neutralCount<2)this.spawnNear(0,pos,q,true);}
  for(const list of [this.enemies,this.neutrals])for(const e of list){if(!e.active)continue;e.prev.copy(e.p);e.prevQ.copy(e.q);e.flash=Math.max(0,e.flash-dt);e.grace=Math.max(0,e.grace-dt);e.shield.visible=e.flash>0;this.dir.copy(pos).sub(e.p);const d=this.dir.length();if(d>2400||!this.clearPosition(e.p,10)){this.despawn(e);continue;}this.dir.normalize();const c=CLASSES[e.kind]??CLASSES[0];if(e.neutral){this.tmp.set(Math.cos(e.phase),.08,Math.sin(e.phase));}else{this.side.crossVectors(this.dir,UP);if(this.side.lengthSq()<.001)this.side.set(1,0,0);else this.side.normalize();const seek=d>230?1:d<100?-.65:.18;this.tmp.copy(this.dir).multiplyScalar(seek).addScaledVector(this.side,(d>350?.12:.85)*Math.sin(e.phase+this.time*.32));this.tmp.y+=Math.sin(e.phase+this.time*.65)*.19;this.tmp.normalize();}
   this.tmp.multiplyScalar(e.neutral?75:c.speed);e.velocity.lerp(this.tmp,1-Math.exp(-(e.neutral?1.5:c.turn)*dt));e.p.addScaledVector(e.velocity,dt);
   if(e.velocity.lengthSq()>.01){this.look.lookAt(ZERO,this.tmp2.copy(e.velocity),UP);this.targetQ.setFromRotationMatrix(this.look);e.q.slerp(this.targetQ,1-Math.exp(-5*dt));}
   if(!e.neutral){e.cd-=dt;if(e.cd<=0&&e.grace<=0&&d<760&&d>45){if(this.hostileFire(e,pos))e.cd=c.delay+this.random()*.9;}}
  }
  for(const b of this.bolts){if(b.life<=0)continue;b.prev.copy(b.p);b.p.addScaledVector(b.v,dt);b.life-=dt;let impact=segmentSphere(b.prev.x,b.prev.y,b.prev.z,b.p.x,b.p.y,b.p.z,pos.x,pos.y,pos.z,6.5),blocked=false;for(const planet of this.world.planets){if(!planet.descriptor)continue;const c=planet.root.position,t=segmentSphere(b.prev.x,b.prev.y,b.prev.z,b.p.x,b.p.y,b.p.z,c.x,c.y,c.z,planet.descriptor.r);if(t!==null&&(impact===null||t<=impact)){blocked=true;break;}}if(impact!==null&&!blocked){this.damage(b.damage);b.life=0;}else if(blocked)b.life=0;b.mesh.visible=b.life>0;}
  for(const p of this.pickups){if(p.life<=0)continue;p.life=Math.max(0,p.life-dt);if(p.life===0){p.mesh.visible=false;continue;}this.tmp.copy(pos).sub(p.p);const d=this.tmp.length();const range=this.stats.magnet;if(d<range)p.p.addScaledVector(this.tmp.normalize(),Math.min(d,(110+(range-d)*2.5)*dt));if(p.p.distanceToSquared(pos)<16**2){weapons.credits+=p.value;this.collected+=p.value;p.life=0;p.mesh.visible=false;this.onSound?.('pickup');}else{p.mesh.position.copy(p.p);p.mesh.rotation.y+=dt*2.3;p.mesh.rotation.x+=dt*.9;}}
 }
 render(alpha,pos){for(const list of [this.enemies,this.neutrals])for(const e of list)if(e.active){e.root.position.lerpVectors(e.prev,e.p,alpha);e.root.quaternion.copy(e.prevQ).slerp(e.q,alpha);}for(const b of this.bolts)if(b.life>0)b.mesh.position.lerpVectors(b.prev,b.p,alpha);this.playerShield.position.copy(pos);this.playerShield.visible=this.vitals.flash>0&&this.vitals.shield>0;}
 rebase(shift){const x=shift[0]*CELL,y=shift[1]*CELL,z=shift[2]*CELL;for(const list of [this.enemies,this.neutrals])for(const e of list)if(e.active){e.p.x-=x;e.p.y-=y;e.p.z-=z;e.prev.x-=x;e.prev.y-=y;e.prev.z-=z;}for(const b of this.bolts)if(b.life>0){b.p.x-=x;b.p.y-=y;b.p.z-=z;b.prev.x-=x;b.prev.y-=y;b.prev.z-=z;}for(const p of this.pickups)if(p.life>0){p.p.x-=x;p.p.y-=y;p.p.z-=z;p.mesh.position.copy(p.p);}}
 radar(pos,q){this.targetQ.copy(q).invert();const points=[];for(const list of [this.enemies,this.neutrals])for(const e of list){if(!e.active)continue;this.tmp.copy(e.p).sub(pos).applyQuaternion(this.targetQ);const d=this.tmp.length();if(d>1600)continue;points.push({x:Math.max(-1,Math.min(1,this.tmp.x/1000)),y:Math.max(-1,Math.min(1,this.tmp.z/1000)),neutral:e.neutral,d,kind:e.kind});}return points;}
}
