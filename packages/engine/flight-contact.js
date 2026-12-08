import * as T from '../../vendor/three.module.min.js';
import {PLAYER_RADIUS,PLANET_BUFFER,PLANET_CAUTION,impactZone,impactDamage,sphereContact} from './contact-rules.js';
export class FlightContact{
 constructor(world,arena,fx){this.world=world;this.arena=arena;this.fx=fx;this.normal=new T.Vector3();this.end=new T.Vector3();this.start=new T.Vector3();this.relative=new T.Vector3();this.local=new T.Vector3();this.inv=new T.Quaternion();this.surface=new T.Vector3();this.cooldown=0;this.noticeTime=0;this.notice='';this.events=0;this.last=null;}
 scan(a,b){let best=null;const aa=a.toArray(),bb=b.toArray();const consider=(hit,kind,velocity=null)=>{if(hit&&(!best||hit.t<best.t-1e-8||Math.abs(hit.t-best.t)<1e-8&&hit.depth<best.depth))best={...hit,kind,velocity};};
 for(const p of this.world.planets){if(!p.descriptor)continue;const hit=sphereContact(aa,bb,p.root.position.toArray(),p.descriptor.r+PLANET_BUFFER+PLAYER_RADIUS);consider(hit,'PLANETARY BOUNDARY');}
 const rock=this.world.mining.contact(a,b,PLAYER_RADIUS,best?.t??1.000001);if(rock)consider(rock,rock.kind==='chunk'?'ROCK FRAGMENT':'ASTEROID',rock.chunk?.v??null);
 for(const list of [this.arena.enemies,this.arena.neutrals])for(const e of list){if(!e.active)continue;consider(sphereContact(aa,bb,e.p.toArray(),6.5*e.root.scale.x+PLAYER_RADIUS),'SPACECRAFT',e.velocity);}
 return best;}
 move(pos,velocity,q,dt){this.cooldown=Math.max(0,this.cooldown-dt);this.noticeTime=Math.max(0,this.noticeTime-dt);let remaining=dt;for(let pass=0;pass<3&&remaining>1e-6;pass++){this.start.copy(pos);this.end.copy(pos).addScaledVector(velocity,remaining);const hit=this.scan(this.start,this.end);if(!hit){pos.copy(this.end);break;}this.normal.fromArray(hit.normal);this.relative.copy(velocity);if(hit.velocity)this.relative.sub(hit.velocity);const closing=Math.max(0,-this.relative.dot(this.normal));pos.lerpVectors(this.start,this.end,hit.t).addScaledVector(this.normal,hit.depth+.16);
 const vn=velocity.dot(this.normal);if(vn<0)velocity.addScaledVector(this.normal,-vn*1.07);velocity.multiplyScalar(.82);
 const damage=impactDamage(hit.kind,closing);if(damage>0&&this.cooldown<=0){this.local.copy(this.normal).negate().applyQuaternion(this.inv.copy(q).invert());const zone=impactZone(this.local.x,this.local.y,this.local.z),v=this.arena.vitals,shield=v.shield,hull=v.hull;this.arena.damage(damage,{kind:hit.kind,zone,closing:Math.round(closing)});this.last={kind:hit.kind,zone,shield:Math.round(shield-v.shield),hull:Math.round(hull-v.hull),closing:Math.round(closing)};this.events++;this.cooldown=.65;this.noticeTime=2.1;this.notice=hit.kind+' · '+zone+' IMPACT';this.surface.copy(pos).addScaledVector(this.normal,-PLAYER_RADIUS);this.fx?.impact(this.surface.x,this.surface.y,this.surface.z,Math.min(9,2+closing*.028));}
 remaining*=1-hit.t;if(hit.t<.00001&&closing<1&&hit.depth<.01)break;}
 let warning='';for(const p of this.world.planets){if(!p.descriptor)continue;const gap=pos.distanceTo(p.root.position)-p.descriptor.r;if(gap<PLANET_CAUTION){warning=gap<PLANET_BUFFER+PLAYER_RADIUS+12?'PLANETARY EXCLUSION · TURN AWAY':'PLANET APPROACH · REDUCE SPEED';break;}}
 return this.noticeTime>0?this.notice:warning;}
}
