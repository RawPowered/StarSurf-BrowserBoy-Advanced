import * as T from '../../vendor/three.module.min.js';
import {CELL,MAX_STATIONS,MAX_CAPITALS,visibleStations,rng,segmentSphere} from '../engine/core.js';
import {CAPITAL_MODULES,newCapitalState,damageModule,activeEngines,boxContact} from '../engine/structure-rules.js';
import {CapitalWrecks} from './capital-wrecks.js';
import {mergeGeometries} from '../../vendor/utils/BufferGeometryUtils.js';
const Q0=new T.Quaternion(),UP=new T.Vector3(0,1,0);
function hullFinish(m){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vPanel;varying vec3 vPanelN;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPanel=position;vPanelN=normal;');s.fragmentShader='varying vec3 vPanel;varying vec3 vPanelN;\nfloat ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec3 pn=abs(normalize(vPanelN));vec2 tile=pn.x>pn.y&&pn.x>pn.z?vPanel.zy:pn.y>pn.z?vPanel.xz:vPanel.xy;tile/=vec2(8.0,5.0);tile.x+=.5*mod(floor(tile.y),2.);vec2 cell=floor(tile),uv=fract(tile);vec2 edge=min(uv,1.-uv);float line=min(edge.x,edge.y);float aa=max(length(fwidth(tile)),.0001);float seam=1.-smoothstep(.012,.035+aa,line);float panel=ph(cell);float fade=1.-smoothstep(.065,.40,aa);float brush=.5+.5*sin((tile.y+ph(cell)*.04)*820.);float rivet=1.-smoothstep(.025,.052+aa,length(edge-vec2(.10,.12)));float wear=ph(floor(tile*64.));diffuseColor.rgb*=mix(1.,(.86+.18*panel)*(1.-seam*.31)+rivet*.14+(brush-.5)*.045+(wear-.5)*.035,fade);
`);s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(panel-.5)*.15*fade+seam*.12*fade,.22,.94);');};m.customProgramCacheKey=()=> 'deep-space-panel-v1';return m;}
function materials(){return [hullFinish(new T.MeshStandardMaterial({color:0x9da6ac,metalness:.63,roughness:.44})),hullFinish(new T.MeshStandardMaterial({color:0x26323e,metalness:.55,roughness:.57})),hullFinish(new T.MeshStandardMaterial({color:0x596b77,metalness:.66,roughness:.39})),new T.MeshStandardMaterial({color:0xb18b51,metalness:.50,roughness:.43}),new T.MeshBasicMaterial({color:0xa1e9ff,toneMapped:false}),new T.MeshBasicMaterial({color:0xff8460,toneMapped:false}),new T.MeshStandardMaterial({color:0x142c49,metalness:.52,roughness:.24,emissive:0x11283f,emissiveIntensity:.32})];}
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
// Geometry uses the existing per-module collider envelope. Six-sided/rounded
// pressure bodies and layered armor have no additional simulation objects.
function plate(w,h,l,taper=1){const x=w*.44,z=l*.43,shape=new T.Shape();shape.moveTo(-x*taper,z);shape.lineTo(x*taper,z);shape.lineTo(x,z*.50);shape.lineTo(x,-z*.72);shape.lineTo(x*.78,-z);shape.lineTo(-x*.78,-z);shape.lineTo(-x,-z*.72);shape.lineTo(-x,z*.50);shape.closePath();const bevel=Math.min(w,h,l)*.025;const g=new T.ExtrudeGeometry(shape,{depth:h*.75,bevelEnabled:true,bevelSize:bevel,bevelThickness:h*.055,bevelSegments:1,steps:1});g.translate(0,0,-h*.375);g.rotateX(Math.PI/2);return g;}
function partGeometry(root,m,d,capital=false){
 const b=new Builder(m),[w,h,l]=d.size,name=d.name??'',light=capital?5:4,solar=name.includes('ARRAY');
 const plateAt=(mat,y,height,taper=1,width=w,length=l,z=0)=>b.add(plate(width,height,length,taper),mat,[0,y,z]);
 const cyl=(mat,z,r,hLen,r2=r,n=20)=>b.cylinder(mat,[0,0,z],r,r2,hLen,[Math.PI/2,0,0],n);
 const lines=(y,z0=0,span=l)=>{for(const side of [-1,1])for(let j=0;j<5;j++){const z=z0+(j-2)*span*.16;b.box(1,[side*w*.36,y,z],[w*.12,Math.min(.6,h*.025),span*.075]);b.box(light,[side*w*.36,y+Math.min(.36,h*.014),z],[w*.064,Math.min(.35,h*.012),span*.036]);}};
 if(solar){b.box(1,[0,0,0],[w*.99,h*.99,l*.68]);for(const face of [-1,1]){b.box(6,[0,0,face*l*.40],[w*.94,h*.91,l*.12]);for(let x=-4;x<=4;x++)b.box(2,[x*w*.105,0,face*l*.47],[Math.max(.35,w*.008),h*.91,l*.045]);for(let y=-4;y<=4;y++)b.box(2,[0,y*h*.102,face*l*.47],[w*.94,Math.max(.35,h*.008),l*.045]);for(const k of [-1,1]){b.box(0,[0,k*h*.48,face*l*.46],[w*.99,h*.025,l*.055]);b.box(0,[k*w*.48,0,face*l*.46],[w*.025,h*.96,l*.055]);}}b.box(2,[0,0,0],[w*.08,h*.99,l*.98]);}
 else if(name.includes('DOCK')||name==='HUB'){
  const r=Math.min(w,h)*.46;cyl(1,0,r*.82,l*.78,r*.82);cyl(0,0,r*.94,l*.48,r*.94,12);
  for(const k of [-1,1]){cyl(2,k*l*.31,r,l*.12,r*.92,24);cyl(0,k*l*.415,r*.85,l*.11,r*.98,24);cyl(1,k*l*.474,r*.73,l*.04,r*.73,20);cyl(4,k*l*.497,r*.63,l*.004,r*.63,24);cyl(1,k*l*.499,r*.52,l*.002,r*.52,20);}
  for(let i=0;i<8;i++){const t=i*Math.PI/4;const x=Math.cos(t)*r*.93,y=Math.sin(t)*r*.93;b.box(2,[x,y,0],[r*.095,r*.095,l*.74],[0,0,t]);for(const k of [-1,1])b.box(4,[x*.98,y*.98,k*l*.22],[r*.11,r*.11,l*.035],[0,0,t]);}
  for(const k of [-1,1]){b.box(3,[0,k*r*.87,0],[w*.22,h*.065,l*.44]);b.box(1,[0,k*r*.91,0],[w*.12,h*.028,l*.40]);}
 }
 else if(name==='SUPPORT'||name==='GANTRY'){
  const main=w>=l?0:2;const along=main===0?w:l;const cross=main===0?l:w;const put=(mat,u,y,v,du,dy,dv,angle=0)=>{if(main===0)b.box(mat,[u,y,v],[du,dy,dv],[0,angle,0]);else b.box(mat,[v,y,u],[dv,dy,du],[0,-angle,0]);};put(1,0,0,0,along*.98,h*.43,cross*.28);
  for(const side of [-1,1]){put(0,0,h*.32,side*cross*.32,along*.98,h*.19,cross*.11);put(2,0,-h*.32,side*cross*.32,along*.98,h*.19,cross*.11);}
  for(let j=0;j<8;j++){const u=(j-3.5)*along*.115;put(2,u,0,0,along*.035,h*.94,cross*.88);put(0,u,0,0,along*.14,h*.20,cross*.11,(j%2?1:-1)*Math.atan(cross*.62/(along*.14)));}
  for(const k of [-1,1])put(4,k*along*.40,h*.44,0,along*.07,h*.10,cross*.3);
 }
 else if(name==='HABITAT'||name==='SPINE'){
  const r=Math.min(w,h)*.36;cyl(1,0,r,l*.88,r,16);cyl(0,0,r*1.19,l*.68,r*1.19,12);for(const k of [-1,1]){cyl(2,k*l*.40,r*1.25,l*.13,r,20);cyl(1,k*l*.468,r*.76,l*.05,r*.76,16);}
  for(const k of [-1,1]){b.box(0,[k*w*.29,0,0],[w*.28,h*.65,l*.82]);b.box(2,[k*w*.29,h*.33,0],[w*.26,h*.19,l*.76]);for(let j=0;j<9;j++){const z=(j-4)*l*.083;b.box(6,[k*w*.437,h*.10,z],[w*.022,h*.22,l*.053]);b.box(4,[k*w*.45,h*.12,z],[w*.013,h*.062,l*.034]);}b.box(3,[k*w*.29,h*.436,0],[w*.09,h*.027,l*.64]);}
 }
 else if(d.engine){
  const r=Math.min(w,h)*.38;plateAt(1,0,h*.80,.80,w,l*.79,-l*.06);
  cyl(2,l*.23,r*.90,l*.43,r*1.1);cyl(0,l*.38,r*1.19,l*.16,r*1.10,24);cyl(1,l*.468,r*.97,l*.060,r*.95,24);cyl(5,l*.496,r*.76,l*.008,r*.76,24);cyl(4,l*.499,r*.40,l*.002,r*.40,24);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const x=Math.cos(a)*r*1.03,y=Math.sin(a)*r*1.03;b.box(0,[x,y,l*.14],[r*.13,r*.12,l*.51],[0,0,a]);}
  for(const k of [-1,1])b.box(3,[k*w*.32,h*.39,-l*.21],[w*.12,h*.07,l*.34]);
 }
 else if(d.turret){
  plateAt(1,-h*.22,h*.48,.85,w,l*.90);b.cylinder(2,[0,h*.03,l*.09],w*.37,w*.44,h*.19,[0,0,0],18);b.add(plate(w*.68,h*.38,l*.52,.62),0,[0,h*.23,l*.13]);
  for(const k of [-1,1]){b.cylinder(1,[k*w*.19,h*.29,-l*.19],w*.09,w*.13,l*.49,[Math.PI/2,0,0],10);b.cylinder(2,[k*w*.19,h*.29,-l*.407],w*.12,w*.11,l*.13,[Math.PI/2,0,0],10);b.cylinder(5,[k*w*.19,h*.29,-l*.479],w*.065,w*.065,l*.011,[Math.PI/2,0,0],10);}
 }
 else if(name==='COMMAND BRIDGE'){
  plateAt(1,-h*.12,h*.72,.76);plateAt(0,h*.24,h*.48,.65,w*.84,l*.83,-l*.025);
  for(let j=-3;j<=3;j++){b.box(6,[j*w*.105,h*.24,-l*.422],[w*.087,h*.32,l*.038]);b.box(4,[j*w*.105,h*.24,-l*.444],[w*.058,h*.10,l*.008]);}
  for(const k of [-1,1]){b.box(3,[k*w*.33,h*.43,0],[w*.058,h*.045,l*.52]);b.box(1,[k*w*.28,h*.41,l*.27],[w*.08,h*.12,l*.14]);}
 }
 else if(name==='REACTOR'){
  plateAt(1,-h*.12,h*.74,.80);plateAt(0,h*.23,h*.44,.78,w*.91,l*.95);
  const r=Math.min(w,h)*.22;cyl(2,0,r,l*.75,r,18);for(let j=-2;j<=2;j++){cyl(3,j*l*.13,r*1.20,l*.040,r*1.20,16);for(const k of [-1,1]){b.box(1,[k*w*.38,h*.39,j*l*.15],[w*.17,h*.10,l*.10]);b.box(5,[k*w*.38,h*.446,j*l*.15],[w*.10,h*.03,l*.052]);}}for(const k of [-1,1])b.box(0,[k*w*.42,0,0],[w*.13,h*.69,l*.81]);
 }
 else if(capital){
  const prow=name==='ARMORED PROW';plateAt(1,-h*.15,h*.74,prow?.26:.72);plateAt(0,h*.18,h*.60,prow?.23:.70,w*.97,l*.99);plateAt(2,h*.37,h*.22,prow?.28:.69,w*.72,l*.76,l*.045);
  for(const k of [-1,1]){b.box(1,[k*w*.39,-h*.02,l*.12],[w*.13,h*.34,l*.53]);for(let j=0;j<5;j++){const z=(j-2)*l*.13+l*.04;b.box(2,[k*w*.42,h*.03,z],[w*.06,h*.24,l*.055]);b.box(5,[k*w*.46,h*.04,z],[w*.018,h*.065,l*.028]);}b.box(3,[k*w*.22,h*.463,l*.10],[w*.045,h*.028,l*.44]);}
  for(let j=0;j<3;j++)b.box(1,[0,h*.45,l*(.13+j*.1)],[w*.29,h*.06,l*.033]);
 }
 else{
  // Ring blocks: beveled armor bands, recessed window belt and layered end caps.
  plateAt(1,0,h*.94,.91);plateAt(0,h*.22,h*.51,.86,w*.97,l*.98);plateAt(2,-h*.31,h*.32,.88,w*.94,l*.93);
  for(const k of [-1,1]){b.box(1,[k*w*.435,0,0],[w*.07,h*.60,l*.80]);for(let j=-3;j<=3;j++){const z=j*l*.109;b.box(6,[k*w*.473,h*.12,z],[w*.019,h*.18,l*.075]);b.box(4,[k*w*.486,h*.13,z],[w*.014,h*.057,l*.046]);}b.box(3,[k*w*.36,h*.455,0],[w*.055,h*.026,l*.77]);}
  lines(h*.47,0,l*.9);
 }
 b.finish(root);
}
function batchStation(root,materials){const groups=materials.map(()=>[]);root.updateMatrixWorld(true);for(const node of root.children){for(const mesh of node.children){const g=mesh.geometry.clone();g.applyMatrix4(mesh.matrixWorld);groups[materials.indexOf(mesh.material)].push(g);mesh.geometry.dispose();}node.clear();}root.clear();groups.forEach((g,i)=>{if(!g.length)return;const merged=mergeGeometries(g,false);g.forEach(p=>p.dispose());if(!merged)throw Error('Station batch failed');root.add(new T.Mesh(merged,materials[i]));});}
function createObject(scene,materials,defs,kind,template=null){const root=new T.Group(),p=new T.Vector3(),q=new T.Quaternion();const parts=defs.map(d=>{const node=new T.Group(),rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),d.roll??0);node.position.set(...d.at);node.quaternion.copy(rot);if(kind==='capital'&&template){for(const mesh of template.parts[defs.indexOf(d)].node.children)node.add(mesh.clone());root.add(node);}else if(!template){partGeometry(node,materials,d,kind==='capital');root.add(node);}return {def:d,node,at:new T.Vector3(...d.at),rot,half:d.size.map(v=>v*.5),center:new T.Vector3(),worldQ:new T.Quaternion(),inverse:new T.Quaternion()};});if(template&&kind==='station'){for(const m of template.root.children)root.add(m.clone());}else if(kind==='station')batchStation(root,materials);root.visible=false;scene.add(root);return {root,p,q,parts,active:false,id:'',kind,radius:kind==='capital'?125:185,velocity:new T.Vector3(),state:null,cd:[0,0],uid:0};}
export class Structures{
 constructor(scene,world){this.world=world;this.materials=materials();const templates=[createObject(scene,this.materials,stationDefs(0),'station'),createObject(scene,this.materials,stationDefs(1),'station')];this.stations=[templates,...Array.from({length:MAX_STATIONS-1},()=>templates.map((t,i)=>createObject(scene,this.materials,stationDefs(i),'station',t)))];const capitalTemplate=createObject(scene,this.materials,CAPITAL_MODULES,'capital');this.capitals=[capitalTemplate,...Array.from({length:MAX_CAPITALS-1},()=>createObject(scene,this.materials,CAPITAL_MODULES,'capital',capitalTemplate))];this.all=[...this.stations.flat(),...this.capitals];this.wrecks=new CapitalWrecks(scene,capitalTemplate);this.tmp=new T.Vector3();this.tmp2=new T.Vector3();this.a=new T.Vector3();this.b=new T.Vector3();this.n=new T.Vector3();this.aim=new T.Vector3();this.next=new T.Vector3();this.playerLocal=new T.Vector3();this.rand=rng(73158);this.timer=17;this.uid=0;this.destroyed=0;this.modulesDestroyed=0;this.lastCell='';this.lastCenter=new T.Vector3();this.lastTarget=null;this.refresh([0,0,0],[0,0,0]);}
 get stationCount(){return this.stations.flat().filter(s=>s.active).length;}
 get capitalCount(){return this.capitals.filter(s=>s.active).length;}
 get modules(){return this.capitals.reduce((n,s)=>n+(s.active?s.state.hp.filter(h=>h>0).length:0),0);}
 objects(){return this.all;}
 sync(s){s.root.position.copy(s.p);s.root.quaternion.copy(s.q);for(const part of s.parts){part.center.copy(part.at).applyQuaternion(s.q).add(s.p);part.worldQ.copy(s.q).multiply(part.rot);part.inverse.copy(part.worldQ).invert();}}
 hide(s){s.active=false;s.root.visible=false;}
 refresh(cell,local){const ds=visibleStations(cell,local);for(let i=0;i<this.stations.length;i++){const d=ds[i];for(const s of this.stations[i])this.hide(s);if(!d)continue;const s=this.stations[i][d.kind];s.active=true;s.root.visible=true;s.id=d.id;s.name=d.name;s.p.set(...d.pos);s.q.setFromAxisAngle(UP,d.yaw);this.sync(s);}this.lastCell=cell.join(':');this.lastCenter.set(...local);}
 maybeRefresh(cell,local){if(this.lastCell!==cell.join(':')||this.lastCenter.distanceToSquared(this.tmp.set(...local))>700**2)this.refresh(cell,local);}
 spawn(pos,yaw=0){const s=this.capitals.find(o=>!o.active);if(!s)return null;s.active=true;s.root.visible=true;s.id='capital/'+(++this.uid);s.uid=this.uid;s.name='DREADNOUGHT';s.p.copy(pos);s.q.setFromAxisAngle(UP,yaw);s.velocity.set(0,0,0);s.state=newCapitalState();s.cd=[1.8,3.2];for(const p of s.parts)p.node.visible=true;this.sync(s);return s;}
 contact(a,b,radius=0,limit=1.000001,ignore=null){let best=limit,result=null;for(const s of this.objects()){if(!s.active||s===ignore)continue;const broad=segmentSphere(a.x,a.y,a.z,b.x,b.y,b.z,s.p.x,s.p.y,s.p.z,s.radius+radius);if(broad===null||broad>best)continue;for(let i=0;i<s.parts.length;i++){if(s.kind==='capital'&&s.state.hp[i]<=0)continue;const p=s.parts[i];this.a.copy(a).sub(p.center).applyQuaternion(p.inverse);this.b.copy(b).sub(p.center).applyQuaternion(p.inverse);const h=boxContact(this.a.toArray(),this.b.toArray(),p.half,radius);if(h&&(h.t<best-1e-8||Math.abs(h.t-best)<1e-8&&(!result||h.depth<result.depth))){best=h.t;result={...h,normal:this.n.fromArray(h.normal).applyQuaternion(p.worldQ).toArray(),object:s,index:i,kind:s.kind==='station'?'SPACE STATION':'CAPITAL SHIP',velocity:s.velocity};}}}return result;}
 trace(a,b,limit=1.000001,ignore=null){return this.contact(a,b,0,limit,ignore);}
 hit(h,damage,point,weapons,playerCredit=true){const s=h.object;if(!s.active)return false;if(s.kind==='station'){weapons.fx?.impact(point.x,point.y,point.z,3);weapons.onSound?.('metal',{position:point.toArray()});return true;}const outcome=damageModule(s.state,h.index,damage);if(!outcome.changed)return false;if(playerCredit){weapons.hits++;weapons.score+=outcome.score;weapons.credits+=outcome.credits;}weapons.fx?.impact(point.x,point.y,point.z,5);if(!outcome.removed)weapons.onSound?.('metal',{position:point.toArray()});if(outcome.removed){this.wrecks.detach(s,h.index);s.parts[h.index].node.visible=false;this.modulesDestroyed++;const p=s.parts[h.index].center;weapons.fx?.explosion(p.x,p.y,p.z,23,outcome.finished?'capital':'missile');weapons.onSound?.(outcome.finished?'capital':'blast',{position:p.toArray()});if(outcome.finished){this.destroyed++;this.wrecks.begin(s,weapons.fx);this.hide(s);}}return true;}
 target(a,b){const h=this.trace(a,b);if(!h)return null;const s=h.object;return {object:s,name:s.name,part:s.parts[h.index].def.name,range:s.p.distanceTo(a),hp:s.kind==='capital'?s.state.hp[h.index]:null,max:s.parts[h.index].def.hp,remaining:s.kind==='capital'?s.state.hp.length-s.state.destroyed:null};}
 clear(pos,radius,ignore=null){for(const p of this.world.planets)if(p.descriptor&&pos.distanceToSquared(p.root.position)<(p.descriptor.r+radius+75)**2)return false;for(const s of this.objects())if(s.active&&s!==ignore&&pos.distanceToSquared(s.p)<(s.radius+radius+20)**2)return false;return !this.world.mining.contact(pos,pos,radius);}
 update(dt,player,q,arena){this.wrecks.step(dt,arena.weaponsFx);this.timer-=dt;if(this.timer<=0){this.timer=26;if(this.capitalCount<MAX_CAPITALS){for(let i=0;i<8;i++){this.tmp.set((this.rand()<.5?-1:1)*(220+this.rand()*340),(this.rand()-.5)*200,-(730+this.rand()*480)).applyQuaternion(q).add(player);if(this.clear(this.tmp,125)&&[...arena.enemies,...arena.neutrals].every(e=>!e.active||e.p.distanceToSquared(this.tmp)>145**2)){const cap=this.spawn(this.tmp,this.rand()*6.28);if(cap)arena.beginCapitalBattle(cap,player,q);break;}}}}
 for(const s of this.capitals){if(!s.active)continue;if(s.p.distanceToSquared(player)>3000**2){this.hide(s);continue;}const speed=activeEngines(s.state)*13;this.aim.set(0,0,-1).applyQuaternion(s.q).multiplyScalar(speed);this.next.copy(s.p).addScaledVector(this.aim,dt);if(speed>0&&this.clear(this.next,125,s)){s.velocity.copy(this.aim);s.p.copy(this.next);this.sync(s);}else s.velocity.set(0,0,0);
 for(const [j,index] of [5,6].entries()){if(s.state.hp[index]<=0)continue;s.cd[j]-=dt;if(s.cd[j]<=0&&s.p.distanceToSquared(player)<1100**2){const part=s.parts[index],rival=arena.nearestAlly(part.center,950),target=rival?.p??player;this.tmp.copy(target).sub(part.center).normalize();this.tmp2.copy(part.center).addScaledVector(this.tmp,Math.max(...part.half)+3);if(arena.lineClear(this.tmp2,target)&&arena.fireBolt(this.tmp2,target,16))s.cd[j]=3.4+j*.55;else s.cd[j]=.65;}}
 }}
 rebase(shift){this.wrecks.rebase(shift);for(const s of this.objects())if(s.active){s.p.x-=shift[0]*CELL;s.p.y-=shift[1]*CELL;s.p.z-=shift[2]*CELL;this.sync(s);}}
}
