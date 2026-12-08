import * as T from '../../vendor/three.module.min.js';
import {SHIELD_RIPPLES,RIPPLE_LIFE,createRipples,createWear,resetWear,syncWear,damageStage} from '../combat/damage-visual-rules.js';
// One player shield shell. Each strike starts at a ship-local swept-hit direction.
// Front-facing shell fragments only: nothing is drawn through the ship or in the cockpit.
const shieldV=`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const shieldF=`uniform vec4 strikes[3];uniform float strengths[3];uniform float reduced;varying vec3 vDir;
 void main(){vec3 d=normalize(vDir);float power=0.;float core=0.;for(int i=0;i<3;i++){float age=strikes[i].w;if(age>=1.)continue;float angle=acos(clamp(dot(d,normalize(strikes[i].xyz)),-1.,1.));float r=mix(.06+age*1.42,.20,reduced);float ringDistance=(angle-r)*17.;float echoDistance=(angle-max(.03,r-.18))*12.;float ring=exp(-ringDistance*ringDistance);float echo=exp(-echoDistance*echoDistance)*.30*(1.-reduced);float impactGlow=exp(-angle*angle*15.)*(1.-age);float fade=(1.-age)*(1.-age)*strengths[i];power+=fade*(ring*.68+echo+impactGlow*.42);core+=fade*exp(-angle*angle*90.)*(1.-age);}
 float grid=pow(abs(sin(atan(d.z,d.x)*13.+sin(d.y*18.)*.8))*abs(sin(d.y*20.)),9.);
 float a=min(.79,power*(.67+grid*.45)+core*.38);if(a<.006)discard;gl_FragColor=vec4(mix(vec3(.12,.62,1.),vec3(.84,.98,1.),min(1.,core+power*.28)),a);}`;
const wearV=`varying vec3 vLocal;varying vec3 vNormal;void main(){vLocal=position;vNormal=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const wearF=`uniform float severity;uniform float zones[6];varying vec3 vLocal;varying vec3 vNormal;
 float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 p=vLocal;vec3 d=normalize(p+vec3(.0001));float z=max(max(zones[0]*pow(max(0.,-d.x),2.),zones[1]*pow(max(0.,d.x),2.)),max(max(zones[2]*pow(max(0.,-d.y),2.),zones[3]*pow(max(0.,d.y),2.)),max(zones[4]*pow(max(0.,-d.z),2.),zones[5]*pow(max(0.,d.z),2.))));
 float n=noise(p*3.7),fine=noise(p*18.);float intensity=clamp(z*.88+severity*.65,0.,1.);float charred=smoothstep(.64-intensity*.58,.83-intensity*.58,n);
 float scratch=pow(max(0.,1.-abs(sin(p.z*7.+p.x*3.+noise(p*2.)*7.))),19.)*smoothstep(.36,.64,fine)*smoothstep(.20,.8,intensity);
 float fissure=pow(max(0.,1.-abs(sin(p.z*12.+p.x*8.+p.y*4.+noise(p*4.)*10.))),35.)*charred*smoothstep(.48,.80,intensity);
 float alpha=clamp(charred*intensity*.90+scratch*.48+fissure*.75,0.,.92);if(alpha<.012)discard;
 vec3 color=mix(vec3(.055,.036,.025),vec3(.21,.13,.08),fine);color=mix(color,vec3(.45,.49,.53),scratch*.72);color=mix(color,vec3(1.,.30,.055),fissure*.9);gl_FragColor=vec4(color,alpha);}`;
export class DirectionalShield{
 constructor(scene){this.pool=createRipples();this.mesh=new T.Mesh(new T.SphereGeometry(1,36,24),new T.ShaderMaterial({uniforms:{strikes:{value:Array.from({length:SHIELD_RIPPLES},()=>new T.Vector4(0,0,-1,1))},strengths:{value:new Float32Array(SHIELD_RIPPLES)},reduced:{value:0}},vertexShader:shieldV,fragmentShader:shieldF,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));this.mesh.scale.setScalar(5.6);this.mesh.visible=false;scene.add(this.mesh);}
 render(pos,q,reduced=false,cockpit=false){const u=this.mesh.material.uniforms;let active=false;for(let i=0;i<this.pool.length;i++){const s=this.pool[i];u.strikes.value[i].set(...s.dir,s.age/RIPPLE_LIFE);u.strengths.value[i]=s.strength;active||=s.age<RIPPLE_LIFE;}u.reduced.value=reduced?1:0;this.mesh.position.copy(pos);if(q)this.mesh.quaternion.copy(q);this.mesh.visible=active&&!cockpit;}
}
// Armor overlay reuses the original baked geometry: one primary armor mesh per
// NPC class; all primary player assembly meshes. No per-impact GPU allocations.
export class HullWear{
 constructor(root){this.state=createWear();this.overlays=[];this.material=new T.ShaderMaterial({uniforms:{severity:{value:0},zones:{value:this.state.zones}},vertexShader:wearV,fragmentShader:wearF,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false});
 const armor=[];root.traverse(m=>{if(m.isMesh&&m.name.endsWith('-0'))armor.push(m);});for(const mesh of armor){const overlay=new T.Mesh(mesh.geometry,this.material);overlay.name='Localized hull wear';overlay.visible=false;mesh.add(overlay);this.overlays.push({mesh,overlay});}}
 reset(){resetWear(this.state);this.render(1,1);}
 render(hp,max){const severity=syncWear(this.state,hp,max);this.material.uniforms.severity.value=severity;for(const {mesh,overlay} of this.overlays){if(overlay.geometry!==mesh.geometry)overlay.geometry=mesh.geometry;overlay.visible=damageStage(severity)>0;}return severity;}
 get visible(){return this.overlays.some(o=>o.overlay.visible);}
}
