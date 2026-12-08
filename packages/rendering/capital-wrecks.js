import * as T from '../../vendor/three.module.min.js';
import {CELL,clamp} from '../engine/core.js';
import {CAPITAL_WRECK_LIFE,CAPITAL_STAGES,MAX_CAPITAL_SEQUENCES} from '../engine/immersion-rules.js';
// Shared immutable module geometry. Independent preallocated scene nodes survive
// capital-slot reuse; this debris is cosmetic, never a second reward/collider.
export class CapitalWrecks{
 constructor(scene,template){this.slots=template.parts.flatMap((part,index)=>Array.from({length:2},()=>{const root=part.node.clone(true);root.visible=false;scene.add(root);return {index,root,p:new T.Vector3(),q:new T.Quaternion(),v:new T.Vector3(),spin:new T.Vector3(),life:0,age:0};}));this.sequences=Array.from({length:MAX_CAPITAL_SEQUENCES},()=>({p:new T.Vector3(),q:new T.Quaternion(),age:0,stage:0,active:false}));this.tmp=new T.Vector3();this.rot=new T.Quaternion();this.euler=new T.Euler();this.detached=0;this.completed=0;this.stageCount=0;}
 get activeCount(){return this.slots.filter(s=>s.life>0).length;}
 get sequenceCount(){return this.sequences.filter(s=>s.active).length;}
 detach(cap,index){const part=cap.parts[index],pool=this.slots.filter(s=>s.index===index),s=pool.find(s=>s.life<=0)??pool.reduce((a,b)=>a.life<b.life?a:b);s.p.copy(part.center);s.q.copy(part.worldQ);s.v.copy(part.at);if(s.v.lengthSq()<1)s.v.set(.3,.7,.3);s.v.normalize().applyQuaternion(cap.q).multiplyScalar(15+index*2).add(cap.velocity);s.spin.set(.13+index*.035,(index%2?-1:1)*.25,.11);s.life=CAPITAL_WRECK_LIFE;s.age=0;s.root.position.copy(s.p);s.root.quaternion.copy(s.q);s.root.scale.setScalar(1);s.root.visible=true;this.detached++;return s;}
 begin(cap,fx){const s=this.sequences.find(s=>!s.active)??this.sequences.reduce((a,b)=>a.age>b.age?a:b);s.p.copy(cap.p);s.q.copy(cap.q);s.active=true;s.age=0;s.stage=0;this.fireStage(s,fx);}
 fireStage(s,fx){const stage=CAPITAL_STAGES[s.stage];if(!stage)return;const i=s.stage;this.tmp.set(i===1?-30:i===2?31:0,i===1?17:0,i===0?-35:i===1?27:i===2?-15:0).applyQuaternion(s.q).add(s.p);fx?.explosion(this.tmp.x,this.tmp.y,this.tmp.z,stage.radius);s.stage++;this.stageCount++;}
 step(dt,fx){for(const s of this.slots){if(s.life<=0)continue;s.life=Math.max(0,s.life-dt);s.age+=dt;s.root.visible=s.life>0;if(!s.root.visible)continue;s.p.addScaledVector(s.v,dt);s.q.multiply(this.rot.setFromEuler(this.euler.set(s.spin.x*dt,s.spin.y*dt,s.spin.z*dt))).normalize();s.root.position.copy(s.p);s.root.quaternion.copy(s.q);s.root.scale.setScalar(clamp(s.life/.8,0,1));}for(const s of this.sequences){if(!s.active)continue;s.age+=dt;while(s.stage<CAPITAL_STAGES.length&&s.age>=CAPITAL_STAGES[s.stage].time)this.fireStage(s,fx);if(s.stage===CAPITAL_STAGES.length){s.active=false;this.completed++;}}}
 rebase(shift){const d=this.tmp.set(...shift).multiplyScalar(CELL);for(const s of this.slots)if(s.life>0){s.p.sub(d);s.root.position.copy(s.p);}for(const s of this.sequences)if(s.active)s.p.sub(d);}
}
