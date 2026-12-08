import * as T from '../../vendor/three.module.min.js';
import {sphereContact} from './contact-rules.js';
const UP=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
export class Navigation{
 constructor(world,arena){this.world=world;this.arena=arena;this.end=new T.Vector3();this.wanted=new T.Vector3();this.normal=new T.Vector3();this.side=new T.Vector3();this.candidate=new T.Vector3();this.alt=new T.Vector3();this.delta=new T.Vector3();this.avoidances=0;this.stops=0;}
 scan(a,b,r,ignore=null,player=null){let best=null;const aa=a.toArray(),bb=b.toArray(),accept=h=>{if(h&&(!best||h.t<best.t-1e-8||Math.abs(h.t-best.t)<1e-8&&h.depth<best.depth))best=h;};
 for(const p of this.world.planets)if(p.descriptor)accept(sphereContact(aa,bb,p.root.position.toArray(),p.descriptor.r+65+r));
 accept(this.world.structures?.contact(a,b,r,best?.t??1.000001));accept(this.world.mining.contact(a,b,r,best?.t??1.000001));
 for(const list of [this.arena.enemies,this.arena.neutrals])for(const e of list)if(e.active&&e!==ignore)accept(sphereContact(aa,bb,e.p.toArray(),r+6.5*e.root.scale.x));
 if(player)accept(sphereContact(aa,bb,player.toArray(),r+5));return best;}
 clear(pos,r){return !this.scan(pos,pos,r);}
 steer(e,desired,dt,player){const radius=6.5*e.root.scale.x, speed=desired.length();e.navTimer-=dt;if(e.navTimer<=0){e.navTimer=.16+(e.uid%5)*.012;e.navDirection.copy(desired);if(speed>1){this.wanted.copy(desired).normalize();const look=Math.max(65,speed*.8);this.end.copy(e.p).addScaledVector(this.wanted,look);const hit=this.scan(e.p,this.end,radius+5,e,player);if(hit){this.avoidances++;this.normal.fromArray(hit.normal);this.side.crossVectors(this.wanted,UP);if(this.side.lengthSq()<.01)this.side.crossVectors(this.wanted,X);this.side.normalize();let best=-1;for(const sign of [e.uid%2?1:-1,e.uid%2?-1:1]){this.candidate.copy(this.wanted).multiplyScalar(.35).addScaledVector(this.side,sign*.94).addScaledVector(this.normal,.42).normalize();this.end.copy(e.p).addScaledVector(this.candidate,look);const alt=this.scan(e.p,this.end,radius+3,e,player),value=alt?alt.t:1;if(value>best){best=value;this.alt.copy(this.candidate);}}e.navDirection.copy(this.alt).multiplyScalar(speed*(best<.25?.32:.84));}}}return e.navDirection;}
 move(e,dt,player){const radius=6.5*e.root.scale.x;this.end.copy(e.p).addScaledVector(e.velocity,dt);const h=this.scan(e.p,this.end,radius,e,player);if(!h){e.p.copy(this.end);return;}this.stops++;this.normal.fromArray(h.normal);e.p.lerp(this.end,h.t).addScaledVector(this.normal,h.depth+.12);const vn=e.velocity.dot(this.normal);if(vn<0)e.velocity.addScaledVector(this.normal,-vn);e.velocity.multiplyScalar(.58);e.navTimer=0;}
}
