import * as T from '../../vendor/three.module.min.js';
import {CELL,segmentSphere} from '../engine/core.js';
export const MAX_SHOTS=128,MAX_BURSTS=32;
export class Weapons{
 constructor(scene,world,onSound){this.world=world;this.onSound=onSound;this.shots=0;this.primaryShots=0;this.secondaryShots=0;this.hits=0;this.score=0;this.credits=0;this.cool=[0,0];this.turn=0;this.pool=[];this.bursts=[];this.dir=new T.Vector3();this.start=new T.Vector3();this.up=new T.Vector3(0,1,0);
 const laser=new T.CylinderGeometry(.19,.19,9,8),missile=new T.CylinderGeometry(.42,.55,4.2,10),cyan=new T.MeshBasicMaterial({color:0x9feeff}),gold=new T.MeshBasicMaterial({color:0xffca75});
 for(let i=0;i<MAX_SHOTS;i++){const mesh=new T.Mesh(laser,cyan);mesh.visible=false;scene.add(mesh);this.pool.push({mesh,active:false,p:new T.Vector3(),prev:new T.Vector3(),v:new T.Vector3(),life:0,type:0});}
 this.geos=[laser,missile];this.mats=[cyan,gold];
 const burstGeo=new T.IcosahedronGeometry(1,1);for(let i=0;i<MAX_BURSTS;i++){const mesh=new T.Mesh(burstGeo,new T.MeshBasicMaterial({color:0xffb45b,transparent:true,opacity:0,wireframe:true,depthWrite:false,blending:T.AdditiveBlending}));mesh.visible=false;scene.add(mesh);this.bursts.push({mesh,life:0,r:1});}}
 fire(type,pos,q,speed){if(this.cool[type]>0)return;const p=this.pool.find(x=>!x.active);if(!p)return;this.cool[type]=type===0?.12:.68;this.dir.set(0,0,-1).applyQuaternion(q);this.start.set(type===0?(this.turn++%2===0?-.8:.8):0,.05,-4).applyQuaternion(q).add(pos);p.p.copy(this.start);p.prev.copy(p.p);p.v.copy(this.dir).multiplyScalar((type===0?1350:850)+speed);p.mesh.geometry=this.geos[type];p.mesh.material=this.mats[type];p.mesh.quaternion.setFromUnitVectors(this.up,this.dir);p.mesh.position.copy(p.p);p.mesh.visible=true;p.active=true;p.type=type;p.life=type===0?1.4:2.4;this.shots++;if(type===0)this.primaryShots++;else this.secondaryShots++;this.onSound?.(type===0?'laser':'missile');}
 deactivate(p){p.active=false;p.mesh.visible=false;}
 burst(x,y,z,r){const b=this.bursts.find(x=>x.life<=0)||this.bursts[0];b.life=.38;b.r=r;b.mesh.position.set(x,y,z);b.mesh.scale.setScalar(Math.max(1,r*.3));b.mesh.material.opacity=.9;b.mesh.visible=true;}
 update(dt,a,pos,q,speed){for(let i=0;i<2;i++)this.cool[i]=Math.max(0,this.cool[i]-dt);if(a.primary)this.fire(0,pos,q,speed);if(a.secondary)this.fire(1,pos,q,speed);
 for(const p of this.pool){if(!p.active)continue;p.prev.copy(p.p);p.p.addScaledVector(p.v,dt);p.life-=dt;let nearest=2,hit=-1;for(const planet of this.world.planets){if(!planet.descriptor)continue;const c=planet.root.position,t=segmentSphere(p.prev.x,p.prev.y,p.prev.z,p.p.x,p.p.y,p.p.z,c.x,c.y,c.z,planet.descriptor.r);if(t!==null&&t<nearest){nearest=t;hit=-2;}}for(let i=0;i<this.world.rockData.length;i++){const r=this.world.rockData[i];if(!r.alive)continue;const t=segmentSphere(p.prev.x,p.prev.y,p.prev.z,p.p.x,p.p.y,p.p.z,r.x,r.y,r.z,r.s);if(t!==null&&t<nearest){nearest=t;hit=i;}}
 if(hit>=0){const r=this.world.rockData[hit];if(this.world.destroyRock(hit)){this.hits++;this.score+=100;this.credits+=10;this.burst(r.x,r.y,r.z,r.s);this.onSound?.('hit');}this.deactivate(p);}else if(hit===-2||p.life<=0)this.deactivate(p);}
 for(const b of this.bursts){if(b.life<=0)continue;b.life=Math.max(0,b.life-dt);b.mesh.visible=b.life>0;b.mesh.scale.setScalar(b.r*(.45+(1-b.life/.38)*1.35));b.mesh.material.opacity=b.life/.38*.8;}}
 render(alpha){for(const p of this.pool)if(p.active)p.mesh.position.lerpVectors(p.prev,p.p,alpha);}
 rebase(shift){const x=shift[0]*CELL,y=shift[1]*CELL,z=shift[2]*CELL;for(const p of this.pool)if(p.active){p.p.x-=x;p.p.y-=y;p.p.z-=z;p.prev.x-=x;p.prev.y-=y;p.prev.z-=z;}for(const b of this.bursts)if(b.life>0){b.mesh.position.x-=x;b.mesh.position.y-=y;b.mesh.position.z-=z;}}
 get activeCount(){return this.pool.reduce((n,p)=>n+Number(p.active),0);}
}
