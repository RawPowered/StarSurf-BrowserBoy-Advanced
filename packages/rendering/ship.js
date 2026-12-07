import * as T from '../../vendor/three.module.min.js';
import {mergeGeometries} from '../../vendor/utils/BufferGeometryUtils.js';
import {glowSprite} from './lighting.js';

// Authored hard-surface kit. Flight forward is -Z. Bake each material batch
// to one mesh; cloned enemy hulls share all static GPU resources.
function materials(accent,base){
 return [
  new T.MeshPhysicalMaterial({color:base,metalness:.73,roughness:.29,clearcoat:.55,clearcoatRoughness:.24,envMapIntensity:1.1}),
  new T.MeshStandardMaterial({color:0x253441,metalness:.66,roughness:.35,envMapIntensity:.9}),
  new T.MeshStandardMaterial({color:accent,metalness:.52,roughness:.33,emissive:accent,emissiveIntensity:.085}),
  new T.MeshPhysicalMaterial({color:0x183953,metalness:.5,roughness:.12,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.4,emissive:0x12324a,emissiveIntensity:.25}),
  new T.MeshBasicMaterial({color:accent,toneMapped:false}),
  new T.MeshStandardMaterial({color:0x727c84,metalness:.86,roughness:.23,envMapIntensity:1.2})
 ];
}
class Kit{
 constructor(mats){this.mats=mats;this.groups=mats.map(()=>[]);this.matrix=new T.Matrix4();this.q=new T.Quaternion();this.euler=new T.Euler();this.p=new T.Vector3();this.s=new T.Vector3();}
 add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const n=g.index?g.toNonIndexed():g;this.q.setFromEuler(this.euler.set(rx,ry,rz));this.matrix.compose(this.p.set(x,y,z),this.q,this.s.set(sx,sy,sz));n.applyMatrix4(this.matrix);if(n!==g)g.dispose();for(const attr of Object.keys(n.attributes))if(!['position','normal','uv'].includes(attr))n.deleteAttribute(attr);if(!n.attributes.uv)n.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n.attributes.position.count*2),2));this.groups[m].push(n);}
 box(m,x,y,z,w,h,d,rx=0,ry=0,rz=0){this.add(new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);}
 cylinder(m,x,y,z,a,b,length,segments=12){this.add(new T.CylinderGeometry(a,b,length,segments),m,x,y,z,Math.PI/2);}
 loft(m,x,y,z,sections,sides=8){const vs=[],ids=[];for(const [zz,w,h,cy=0] of sections)for(let j=0;j<sides;j++){const a=(j+.5)*Math.PI*2/sides;vs.push(Math.cos(a)*w,cy+Math.sin(a)*h,zz);}for(let i=0;i<sections.length-1;i++)for(let j=0;j<sides;j++){const a=i*sides+j,b=i*sides+(j+1)%sides,c=(i+1)*sides+j,d=(i+1)*sides+(j+1)%sides;ids.push(a,b,c,b,d,c);}for(let j=1;j<sides-1;j++){ids.push(0,j+1,j);const k=(sections.length-1)*sides;ids.push(k,k+j,k+j+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ids);const flat=g.toNonIndexed();flat.computeVertexNormals();g.dispose();this.add(flat,m,x,y,z);}
 plate(m,points,y,depth=.12,bevel=.04){const shape=new T.Shape();shape.moveTo(points[0][0],-points[0][1]);for(const [x,z] of points.slice(1))shape.lineTo(x,-z);shape.closePath();this.add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel*.65,bevelSegments:1,steps:1,curveSegments:1}),m,0,y,0,-Math.PI/2);}
 pairPlate(m,points,y,d,b){for(const side of [-1,1])this.plate(m,points.map(([x,z])=>[x*side,z]),y,d,b);}
 finish(name){const root=new T.Group();root.name=name;this.groups.forEach((group,i)=>{if(!group.length){this.mats[i].dispose();return;}const geometry=mergeGeometries(group,false);for(const g of group)g.dispose();if(!geometry)throw Error('Unable to batch hull '+name);const mesh=new T.Mesh(geometry,this.mats[i]);mesh.name=name+'-material-'+i;root.add(mesh);});return root;}
}
const fuselage=[[-4.05,.08,.07,-.03],[-3.50,.38,.16,0],[-2.55,.71,.31,.04],[-1.35,.94,.48,.08],[.50,1.0,.49,.04],[1.85,.83,.36,0],[2.75,.47,.22,-.04]];
function engine(k,x,y,z,r=.55,len=2.5){k.loft(1,x,y,z,[[-len*.55,r*.62,r*.62],[-len*.36,r,r],[len*.29,r,r],[len*.55,r*.75,r*.75]],10);k.loft(0,x,y+.09,z,[[-len*.51,r*.48,r*.41],[-len*.29,r*1.03,r*.69],[len*.27,r*1.02,r*.70],[len*.48,r*.71,r*.48]],8);k.cylinder(5,x,y,z+len*.56,r*.67,r*.83,.24,16);k.cylinder(1,x,y,z+len*.72,r*.60,r*.63,.24,16);k.cylinder(4,x,y,z+len*.85,r*.43,r*.43,.08,16);for(let j=0;j<3;j++)k.box(1,x,y+r*.73,z-.35+j*.27,r*.80,.06,.13);}
function cockpit(k,x=0,y=.46,z=-1.25,w=.60,len=1.35){k.loft(1,x,y,z,[[-len*.87,.10,.05],[-len*.5,w*.85,.24],[len*.20,w,.28],[len*.66,w*.65,.17],[len*.79,.08,.04]],8);k.loft(3,x,y+.11,z,[[-len*.78,.07,.025],[-len*.43,w*.73,.16],[len*.18,w*.81,.23],[len*.53,w*.52,.13],[len*.64,.06,.025]],10);k.box(5,x,y+.31,z+.10,.10,.07,len*.68);}
function cannon(k,x,z=-2.55){k.loft(1,x,-.03,z,[[-1.15,.09,.09],[-.95,.13,.13],[.38,.18,.17],[.62,.12,.11]],8);k.cylinder(5,x,-.03,z-.94,.13,.13,.19,10);k.cylinder(4,x,-.03,z-1.06,.071,.071,.045,10);k.box(0,x,.13,z+.31,.35,.15,.78);}
function hero(){const k=new Kit(materials(0x62d7ef,0x91a7b7));k.loft(1,0,-.06,0,fuselage,10);k.loft(0,0,.15,0,fuselage.map(([z,w,h,c])=>[z,w*.89,h*.76,c]),10);k.loft(0,0,-.16,.1,[[-3.15,.16,.10],[-2.1,.57,.26],[.85,.81,.24],[2.6,.33,.1]],8);
 k.pairPlate(1,[[.69,-2.0],[1.38,-1.62],[3.65,1.0],[3.87,1.82],[2.49,2.03],[.81,1.55]],-.17,.20,.065);
 k.pairPlate(0,[[.86,-1.83],[1.40,-1.44],[3.46,1.05],[3.62,1.64],[2.48,1.70],[.87,1.34]],.04,.14,.045);
 k.pairPlate(2,[[2.50,.25],[3.23,.98],[3.39,1.31],[3.11,1.31],[2.42,.50]],.24,.055,.012);
 k.pairPlate(0,[[.58,-2.85],[1.54,-2.24],[1.67,-1.77],[.83,-1.84]],.05,.12,.025);
 k.pairPlate(1,[[.51,1.0],[1.09,.54],[1.43,2.72],[.87,2.87]],.35,.13,.035);
 cockpit(k,0,.47,-1.39,.59,1.62);
 for(const s of [-1,1]){const x=s*1.60;engine(k,x,.02,1.28,.61,2.5);cannon(k,s*.88,-2.74);k.loft(0,s*2.51,.04,1.25,[[-.83,.12,.11],[-.28,.22,.18],[.52,.25,.18],[.76,.12,.10]],8);k.box(4,s*3.40,.22,1.45,.10,.055,.55,0,s*.23);k.box(2,s*.93,.49,.32,.12,.09,1.34);for(let j=0;j<4;j++)k.box(1,s*.55,.62,.46+j*.27,.30,.045,.12);k.loft(0,s*.87,.38,1.89,[[-.52,.11,.08],[.18,.13,.57],[.77,.10,.43],[.91,.08,.06]],6);}
 k.box(4,0,.68,1.05,.075,.055,1.08);return k.finish('Vanguard-X hero');}
function raider(){const k=new Kit(materials(0xee604c,0x707989));k.loft(0,0,0,0,[[-3.8,.06,.06],[-2.35,.44,.29],[-1.1,.60,.34],[1.42,.70,.37],[2.65,.37,.18]],8);k.pairPlate(1,[[.43,-1.40],[1.16,-.96],[2.45,1.58],[2.73,2.32],[1.46,2.12],[.48,1.22]],-.05,.16,.05);k.pairPlate(2,[[.56,-1.04],[1.05,-.67],[2.31,1.63],[2.43,1.94],[1.35,1.63],[.56,1.05]],.14,.10,.03);cockpit(k,0,.29,-1.15,.40,1.12);for(const s of [-1,1]){engine(k,s*.98,.02,1.41,.43,1.83);cannon(k,s*.56,-2.12);k.box(4,s*2.18,.22,1.62,.10,.04,.48);}return k.finish('Raider dart');}
function interceptor(){const k=new Kit(materials(0xffb04a,0x566776));k.loft(1,0,0,0,[[-3.62,.10,.08],[-2.25,.55,.29],[-.78,.89,.43],[1.7,.85,.44],[2.92,.42,.25]],8);k.loft(0,0,.20,-.05,[[-3.42,.09,.08],[-2.1,.46,.23],[-.6,.76,.30],[1.65,.72,.27],[2.61,.35,.12]],8);k.pairPlate(0,[[.66,-1.55],[2.18,-1.01],[3.65,-.05],[3.22,1.70],[1.87,2.48],[.62,1.54]],-.07,.25,.075);k.pairPlate(2,[[1.10,-1.15],[2.05,-.77],[3.30,.02],[2.97,.63],[1.55,.08]],.23,.11,.03);cockpit(k,0,.43,-1.05,.53,1.17);for(const s of [-1,1]){engine(k,s*1.86,.05,1.24,.59,2.42);cannon(k,s*1.12,-1.95);k.loft(1,s*2.93,.11,.23,[[-.73,.16,.14],[-.35,.23,.23],[.90,.24,.18],[1.18,.10,.09]],8);k.box(4,s*2.7,.25,.94,.09,.06,.52);}return k.finish('Interceptor swept twin');}
function drone(){const k=new Kit(materials(0xbd7af5,0x47566a));k.loft(0,0,0,0,[[-2.98,.16,.09],[-1.57,.94,.42],[.43,1.10,.44],[1.68,.86,.28],[2.36,.30,.12]],8);k.pairPlate(1,[[.62,-1.51],[2.83,-.95],[3.03,.13],[1.84,1.91],[.67,1.46]],-.09,.24,.04);k.pairPlate(2,[[.92,-1.20],[2.52,-.79],[2.62,-.03],[1.61,1.45],[.81,1.12]],.19,.08,.03);k.loft(3,0,.25,-.85,[[-.85,.09,.035],[-.4,.52,.24],[.35,.52,.22],[.8,.1,.035]],8);for(const s of [-1,1]){engine(k,s*1.18,0,1.12,.42,1.62);k.box(4,s*2.33,.31,-.08,.20,.04,.65);cannon(k,s*.68,-1.46);}return k.finish('Swarm angular drone');}
function cargo(){const k=new Kit(materials(0x70d9af,0x879292));k.loft(1,0,0,0,[[-3.8,.48,.20],[-2.8,.78,.44],[-1.9,.99,.48],[2.32,1.04,.53],[3.02,.73,.30]],8);cockpit(k,0,.44,-2.6,.65,.76);for(const s of [-1,1]){k.loft(0,s*1.62,.02,0,[[-2.4,.40,.37],[-1.85,.76,.64],[1.56,.76,.64],[2.14,.46,.37]],8);for(let j=0;j<4;j++){k.box(1,s*1.62,.64,-1.15+j*.75,1.02,.07,.11);k.box(2,s*2.25,.10,-1.15+j*.75,.10,.55,.21);}engine(k,s*1.17,-.22,1.96,.43,1.7);k.box(4,s*2.15,.49,1.47,.14,.05,.48);}return k.finish('Neutral cargo hauler');}
export async function createShip(texture){const root=new T.Group(),hull=hero();root.add(hull);const flames=[],engineGlows=[],exhausts=[];const g=new T.ConeGeometry(.31,2.15,16,1,true);for(const side of [-1,1]){const x=side*1.60,z=3.46;exhausts.push([x,.02,z]);const flame=new T.Mesh(g,new T.MeshBasicMaterial({color:0x43ceff,transparent:true,opacity:.50,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));flame.rotation.x=Math.PI/2;flame.position.set(x,.02,z+1.06);root.add(flame);flames.push(flame);const halo=glowSprite(texture,0x39cfff,2.15,.56);halo.position.set(x,.02,z);root.add(halo);engineGlows.push(halo);const hot=glowSprite(texture,0xe5fbff,.64,.82);hot.position.set(x,.02,z+.08);root.add(hot);}
 return {root,flames,engineGlows,exhausts};
}
export async function loadFleet(){return [raider(),interceptor(),drone(),cargo()];}
