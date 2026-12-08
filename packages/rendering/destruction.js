import * as T from '../../vendor/three.module.min.js';
import {CELL,rng,clamp} from '../engine/core.js';
import {burstStyle} from './destruction-rules.js';
import {FRAGMENT_SLOTS,SHIP_FRAGMENT_VARIANTS} from './fracture.js';
export const MAX_EXPLOSIONS=32;
const burstV=`uniform float extent;varying vec2 uv0;void main(){uv0=uv*2.-1.;vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);center.xy+=position.xy*extent;gl_Position=projectionMatrix*center;}`;
const burstF=`varying vec2 uv0;uniform float age;uniform float seed;uniform float mode;uniform float intensity;uniform vec3 tint;uniform float stretch;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+seed*71.13)*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float bell(float x){return exp(-x*x);}
void main(){
 vec2 p=uv0*vec2(1.,stretch);float r=length(p),life=1.-age,angle=atan(p.y,p.x);
 float n=noise(p*9.+vec2(age*3.,seed))*.65+noise(p*21.-age*4.)*.35;
 float expansion=.12+.66*sqrt(max(age,0.)),edge=expansion+(.19*n-.095)*(.5+age);
 float body=(1.-smoothstep(edge*.47,edge,r))*(.32+.68*n);
 float hot=clamp(1.-r/max(.08,edge),0.,1.)*life;
 vec3 plasma=mix(tint*.43,tint,smoothstep(.02,.47,hot));plasma=mix(plasma,vec3(1.,.98,.91),smoothstep(.36,.83,hot));
 float flash=exp(-r*r/(.013+age*.06))*exp(-age*19.)*.82;
 float front=.16+age*.76,shock=bell((r-front)/(.013+age*.027))*life*life*.33;
 float inner=bell((r-front*.70)/(.046+age*.035))*life*.14*(.4+.6*n);
 float filaments=pow(max(0.,sin(angle*13.+n*7.+seed*8.)),9.)*bell((r-front*.75)/.24)*life*.13;
 float smoke=(1.-smoothstep(.28+age*.28,.88+age*.09,r))*(.20+.80*n)*smoothstep(.16,.45,age)*life*.28;
 float fire=body*pow(max(0.,life),1.45)*(.54+mode*.29);float haze=smoke*mode;
 vec3 col=plasma*fire+vec3(1.,.97,.89)*flash+mix(tint,vec3(.91,1.,1.),.38)*(shock+inner+filaments)+vec3(.19,.20,.23)*haze;
 float sum=fire+flash+shock+inner+filaments+haze;float alpha=min(.93,sum)*intensity;if(alpha<.004)discard;
 gl_FragColor=vec4(col/max(.001,sum),alpha);
}`;
export class DestructionEffects{
 constructor(scene){this.random=rng(61239);this.quality='standard';this.bursts=[];this.groups=[];this.shipGroups=[];this.dummy=new T.Object3D();this.rot=new T.Quaternion();this.euler=new T.Euler();this.offset=new T.Vector3();this.direction=new T.Vector3();this.impact=new T.Vector3();this.created=0;this.shipBreaks=0;
 const plane=new T.PlaneGeometry(2,2);for(let i=0;i<MAX_EXPLOSIONS;i++){const mat=new T.ShaderMaterial({uniforms:{extent:{value:1},age:{value:0},seed:{value:0},mode:{value:1},intensity:{value:1},tint:{value:new T.Vector3(1,.39,.08)},stretch:{value:1}},vertexShader:burstV,fragmentShader:burstF,transparent:true,depthWrite:false,toneMapped:false});const mesh=new T.Mesh(plane,mat);mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh);this.bursts.push({mesh,life:0,duration:1,radius:1});}
 const metal=new T.MeshStandardMaterial({color:0x8595a5,metalness:.75,roughness:.32,flatShading:true});
 const group=(geo,mat,center)=>{const mesh=new T.InstancedMesh(geo,mat,FRAGMENT_SLOTS);mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);const slots=Array.from({length:FRAGMENT_SLOTS},()=>({p:new T.Vector3(),v:new T.Vector3(),rotation:new T.Euler(),spin:new T.Vector3(),scale:new T.Vector3(),life:0,duration:1}));const g={mesh,slots,center,cursor:0};this.groups.push(g);return g;};
 for(const scale of [[1,.24,.53],[.46,.74,1],[.82,.35,.90]]){const g=new T.IcosahedronGeometry(1,0);g.scale(...scale);this.shipGroups.push(group(g,metal,[0,0,0]));}
 }
 get fragmentCapacity(){return SHIP_FRAGMENT_VARIANTS*FRAGMENT_SLOTS;}
 get fragmentCount(){let n=0;for(const g of this.groups)for(const s of g.slots)n+=Number(s.life>0);return n;}
 get explosionCount(){return this.bursts.reduce((n,b)=>n+Number(b.life>0),0);}
 burst(x,y,z,r,kind='ship',motion=false,style='blast'){const b=this.bursts.find(s=>s.life<=0)||this.bursts.reduce((a,c)=>a.life<c.life?a:c);const hit=kind==='hit',profile=burstStyle(style);b.duration=(hit?.24:kind==='secondary'?.61:kind==='rock'?1.02:.88)*profile.duration;b.life=b.duration;b.radius=Math.max(2,r);b.mesh.position.set(x,y,z);const u=b.mesh.material.uniforms;u.age.value=0;u.seed.value=this.random();u.mode.value=hit?0:1;u.intensity.value=motion?.37:.94;u.tint.value.set(...profile.tint);u.stretch.value=profile.stretch;u.extent.value=b.radius*(hit?1.7:2.3)*profile.extent;b.mesh.visible=true;this.created++;}
 slot(g){const s=g.slots.find(x=>x.life<=0)||g.slots[g.cursor++%FRAGMENT_SLOTS];return s;}

 ship(x,y,z,r,motion=false,style='blast'){for(let i=0;i<6;i++){const g=this.shipGroups[i%this.shipGroups.length],s=this.slot(g);const a=this.random()*Math.PI*2,v=this.random()*2-1,d=Math.sqrt(1-v*v);this.direction.set(Math.cos(a)*d,v,Math.sin(a)*d);s.p.set(x,y,z).addScaledVector(this.direction,r*.14);s.v.copy(this.direction).multiplyScalar(r*(1.1+this.random()*1.5));s.rotation.set(this.random()*6,this.random()*6,this.random()*6);s.spin.set((this.random()-.5)*4,(this.random()-.5)*4,(this.random()-.5)*4);s.scale.setScalar(r*(.09+this.random()*.13));s.duration=s.life=motion?1:1.5+this.random()*.8;}this.shipBreaks++;this.burst(x,y,z,r,'ship',motion,style);}
 step(dt){for(const b of this.bursts){if(b.life<=0)continue;b.life=Math.max(0,b.life-dt);b.mesh.visible=b.life>0;b.mesh.material.uniforms.age.value=1-b.life/b.duration;}for(const g of this.groups)for(const s of g.slots){if(s.life<=0)continue;s.life=Math.max(0,s.life-dt);s.p.addScaledVector(s.v,dt);s.rotation.x+=s.spin.x*dt;s.rotation.y+=s.spin.y*dt;s.rotation.z+=s.spin.z*dt;}}
 render(){for(const g of this.groups){let i=0;for(const s of g.slots){if(s.life<=0)continue;this.dummy.position.copy(s.p);this.dummy.rotation.copy(s.rotation);this.dummy.scale.copy(s.scale).multiplyScalar(clamp(s.life/.45,0,1));this.dummy.updateMatrix();g.mesh.setMatrixAt(i++,this.dummy.matrix);}g.mesh.count=i;if(i)g.mesh.instanceMatrix.needsUpdate=true;}}
 rebase(shift){const x=shift[0]*CELL,y=shift[1]*CELL,z=shift[2]*CELL;for(const b of this.bursts)if(b.life>0){b.mesh.position.x-=x;b.mesh.position.y-=y;b.mesh.position.z-=z;}for(const g of this.groups)for(const s of g.slots)if(s.life>0){s.p.x-=x;s.p.y-=y;s.p.z-=z;}}
}
