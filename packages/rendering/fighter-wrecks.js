import * as T from '../../vendor/three.module.min.js';
import {CELL,rng,clamp} from '../engine/core.js';
import {fleetIndex} from './fleet-style.js';
import {MAX_FIGHTER_WRECKS,MAX_FIGHTER_SEQUENCES,breakupProfile,partLimit,stageTimes} from './destruction-rules.js';
export class FighterWrecks{
 constructor(scene,fleet=[]){
  this.fleet=fleet;this.random=rng(88317);this.slots=[];this.sequences=[];this.detached=0;this.breaks=0;this.stageCount=0;this.completed=0;this.vaporTimer=0;this.vaporCursor=0;this.cursor=0;this.sequenceCursor=0;
  this.offset=new T.Vector3();this.direction=new T.Vector3();this.point=new T.Vector3();this.rot=new T.Quaternion();this.euler=new T.Euler();this.shift=new T.Vector3();
  this.material=new T.MeshStandardMaterial({vertexColors:true,metalness:.67,roughness:.43,envMapIntensity:1.05});
  const templates=new T.Group();templates.visible=false;scene.add(templates);
  const empty=new T.BufferGeometry();templates.add(new T.Mesh(empty,this.material));
  for(const model of fleet)for(const part of model.wreckParts??[])templates.add(new T.Mesh(part.geometry,this.material));
  for(let i=0;i<MAX_FIGHTER_WRECKS;i++){const mesh=new T.Mesh(empty,this.material);mesh.visible=false;scene.add(mesh);this.slots.push({mesh,p:new T.Vector3(),q:new T.Quaternion(),v:new T.Vector3(),spin:new T.Vector3(),life:0,scale:1,name:'',model:'',sourceUid:0});}
  for(let i=0;i<MAX_FIGHTER_SEQUENCES;i++)this.sequences.push({active:false,p:new T.Vector3(),q:new T.Quaternion(),v:new T.Vector3(),age:0,stage:0,times:[],scale:1,style:'blast'});
 }
 get activeCount(){return this.slots.reduce((n,s)=>n+Number(s.life>0),0);}
 get sequenceCount(){return this.sequences.reduce((n,s)=>n+Number(s.active),0);}
 clear(){for(const s of this.slots){s.life=0;s.mesh.visible=false;}for(const s of this.sequences)s.active=false;this.vaporTimer=0;}
 begin(e,style='blast',motion=false,quality='standard'){
  const model=this.fleet[fleetIndex(e.kind,e.faction,e.neutral)],parts=model?.wreckParts;if(!parts?.length)return 0;
  const profile=breakupProfile(e.kind),scale=e.root.scale.x,limit=partLimit(e.kind,quality,motion);
  const selected=limit>=parts.length?parts:[parts[0],...parts.filter(p=>p.name.endsWith('-drive')),...parts.filter(p=>p.name!=='core'&&!p.name.endsWith('-drive'))].slice(0,limit);
  for(const part of selected){
   const s=this.slots.find(x=>x.life<=0)??this.slots[this.cursor++%this.slots.length];
   this.offset.copy(part.center).multiplyScalar(scale).applyQuaternion(e.q);
   s.p.copy(e.p).add(this.offset);s.q.copy(e.q);s.scale=scale;s.name=part.name;s.model=model.name;s.sourceUid=e.uid;
   this.direction.copy(part.center);if(this.direction.lengthSq()<.025)this.direction.set(.12,.75,.25);
   this.direction.y+=.18*(this.random()-.5);this.direction.normalize().applyQuaternion(e.q);
   s.v.copy(e.velocity).addScaledVector(this.direction,profile.impulse*(part.name==='core'?.42:1)*(motion?.42:1)*(.82+this.random()*.36));
   s.spin.set((this.random()-.5)*1.7,(this.random()-.5)*1.8,(this.random()-.5)*1.5).multiplyScalar(motion?.23:1);
   s.life=motion?1.3:quality==='low'?Math.min(3,profile.life):profile.life;
   s.mesh.geometry=part.geometry;s.mesh.position.copy(s.p);s.mesh.quaternion.copy(s.q);s.mesh.scale.setScalar(scale);s.mesh.visible=true;this.detached++;
  }
  const times=stageTimes(e.kind,quality,motion);
  if(times.length){const s=this.sequences.find(x=>!x.active)??this.sequences[this.sequenceCursor++%this.sequences.length];s.active=true;s.p.copy(e.p);s.q.copy(e.q);s.v.copy(e.velocity);s.age=0;s.stage=0;s.times=times;s.scale=scale;s.style=style;}
  this.breaks++;return selected.length;
 }
 step(dt,fx,player){
  for(const s of this.slots){if(s.life<=0)continue;if(fx.motion)s.life=Math.min(s.life,1.3);s.life=Math.max(0,s.life-dt);s.mesh.visible=s.life>0;if(!s.mesh.visible)continue;
   s.p.addScaledVector(s.v,dt);s.q.multiply(this.rot.setFromEuler(this.euler.set(s.spin.x*dt,s.spin.y*dt,s.spin.z*dt))).normalize();
   s.mesh.position.copy(s.p);s.mesh.quaternion.copy(s.q);s.mesh.scale.setScalar(s.scale*clamp(s.life/.55,0,1));
  }
  for(const s of this.sequences){if(!s.active)continue;if(fx.motion){s.active=false;continue;}s.age+=dt;
   while(s.stage<s.times.length&&s.age>=s.times[s.stage]){
    const i=s.stage;this.point.set(i===0?-2.1:i===1?2.2:0,i===2?.3:.15,i===2?2.4:1.35).multiplyScalar(s.scale).applyQuaternion(s.q).add(s.p).addScaledVector(s.v,s.times[i]);
    const radius=(i===2?7.4:4.8+i)*s.scale;
    fx.destruction.burst(this.point.x,this.point.y,this.point.z,radius,'secondary',false,i===2?'blast':s.style);
    fx.sparks(this.point.x,this.point.y,this.point.z,radius,9);fx.onSound?.('blast',{position:this.point.toArray()});s.stage++;this.stageCount++;
   }
   if(s.stage===s.times.length){s.active=false;this.completed++;}
  }
  if(fx.motion||fx.quality==='low')return;this.vaporTimer-=dt;if(this.vaporTimer>0)return;this.vaporTimer=.18;
  let emitted=0;for(let n=0;n<this.slots.length&&emitted<2;n++){
   const s=this.slots[this.vaporCursor];this.vaporCursor=(this.vaporCursor+1)%this.slots.length;
   if(s.life>1.1&&(s.name==='core'||s.name.endsWith('-drive'))&&(!player||s.p.distanceToSquared(player)<420**2)){this.direction.copy(s.v).multiplyScalar(.83);fx.trails.damageVapor(s.p,this.direction);emitted++;}
  }
 }
 rebase(shift){const delta=this.shift.set(...shift).multiplyScalar(CELL);for(const s of this.slots)if(s.life>0){s.p.sub(delta);s.mesh.position.copy(s.p);}for(const s of this.sequences)if(s.active)s.p.sub(delta);}
}
