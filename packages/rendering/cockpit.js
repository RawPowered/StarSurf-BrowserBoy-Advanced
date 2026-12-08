import * as T from '../../vendor/three.module.min.js';
import {cameraAnchor,safeInstrumentData} from '../engine/immersion-rules.js';
// Camera-local interior. Main scene remains a single WebGL context.
// No simulated glass or depth-disabled opaque overlay across the aiming window.
export class Cockpit{
 constructor(camera,ship){this.camera=camera;this.ship=ship;this.root=new T.Group();this.root.name='Functional flight cockpit';camera.add(this.root);this.root.visible=false;this.eye=new T.Vector3(...cameraAnchor(ship.id,ship.config.cockpit));this.forward=new T.Vector3();this.next=0;this.updates=0;this.last=null;
 const tint=ship.config.paint.hull??(ship.id==='bastion'?'#80705a':ship.id==='spectre'?'#627b81':'#45586e');
 const accent=ship.config.paint.trim??(ship.id==='bastion'?'#ffb662':ship.id==='spectre'?'#7af2ba':'#80dfff');
 const shell=new T.MeshStandardMaterial({color:tint,metalness:.64,roughness:.44}),dark=new T.MeshStandardMaterial({color:0x101b2a,metalness:.42,roughness:.56}),rim=new T.MeshBasicMaterial({color:accent,toneMapped:false}),glass=new T.MeshBasicMaterial({color:0x284353,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});this.accent=accent;
 const box=(mat,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);this.root.add(mesh);return mesh;};
 const beam=(a,b,width,mat)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);const m=new T.Mesh(new T.BoxGeometry(width,v.length(),width*.75),mat);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());this.root.add(m);return m;};
 const heavy=ship.id==='bastion'||ship.config.cockpit==='citadel',recon=ship.config.cockpit==='recon',width=heavy?.13:recon?.065:.085;
 for(const s of [-1,1]){
   beam([s*1.76,-.99,-2.0],[s*1.72,.58,-2.0],width,shell);beam([s*1.72,.58,-2.0],[s*1.05,1.24,-2.0],width,shell);
   beam([s*1.05,1.24,-2],[s*1.73,1.45,-2.6],width*.75,dark);beam([s*1.70,-.91,-2.0],[s*1.67,-.43,-2.0],.022,rim);
   box(dark,s*1.10,-.83,-1.92,.75,.28,.37,.14,0,s*.20);
   box(shell,s*1.10,-.69,-1.96,.74,.075,.31,.14,0,s*.20);
   for(let j=0;j<4;j++){box(rim,s*(.86+j*.13),-.66+j*.025,-1.78,.07,.018,.06);}
   box(shell,s*1.54,-1.03,-1.68,.36,.56,.65,.12,0,s*.16);
 }
 beam([-1.08,1.24,-2],[1.08,1.24,-2],width*.86,dark);
 box(shell,0,-1.01,-1.95,2.02,.42,.48,.12);box(dark,0,-.82,-1.90,1.58,.36,.19,.04);box(rim,0,-.636,-1.79,1.46,.022,.018);
 const canopy=new T.Mesh(new T.PlaneGeometry(3.35,2.15),glass);canopy.position.set(0,.15,-2.05);canopy.visible=false;this.root.add(canopy);
 this.canvas=document.createElement('canvas');this.canvas.width=768;this.canvas.height=192;this.ctx=this.canvas.getContext('2d');this.texture=new T.CanvasTexture(this.canvas);this.texture.colorSpace=T.SRGBColorSpace;this.texture.minFilter=T.LinearFilter;this.texture.magFilter=T.LinearFilter;this.texture.generateMipmaps=false;
 const monitor=new T.Mesh(new T.PlaneGeometry(1.47,.3675),new T.MeshBasicMaterial({map:this.texture,toneMapped:false}));monitor.position.set(0,-.82,-1.785);this.root.add(monitor);
 }
 setVisible(on){this.root.visible=on;if(on)this.next=0;}
 update(game,dt){if(!this.root.visible)return;this.next-=dt;if(this.next>0)return;this.next=.1;const v=game.arena.vitals,q=game.viewQ,p=game.viewPos,target=game.arena.target(p,q,.28,1600);this.forward.set(0,0,-1).applyQuaternion(q);const h=Math.atan2(this.forward.x,-this.forward.z)*180/Math.PI;
 const d=safeInstrumentData({speed:game.speed,charge:game.charge,shield:v.shield,maxShield:v.maxShield,hull:v.hull,maxHull:v.maxHull,cooldown:game.weapons.cool[1],heading:h,targetRange:target?.p.distanceTo(p)});this.last=d;this.updates++;
 const c=this.ctx;if(!c)return;c.fillStyle='#06111c';c.fillRect(0,0,768,192);c.strokeStyle='#2d6379';c.lineWidth=2;c.strokeRect(2,2,764,188);c.font='bold 17px system-ui';c.fillStyle='#a8c7d7';c.fillText(this.ship.id.toUpperCase()+' / FLIGHT COMPUTER',20,25);c.fillStyle=this.accent;c.textAlign='right';c.fillText('HDG '+String(d.heading).padStart(3,'0'),746,25);c.textAlign='left';
 c.strokeStyle='#315065';c.beginPath();c.moveTo(259,36);c.lineTo(259,176);c.moveTo(512,36);c.lineTo(512,176);c.stroke();c.fillStyle='#8fb4c7';c.font='16px system-ui';c.fillText('VELOCITY',20,52);c.fillStyle='#e6faff';c.font='bold 52px system-ui';c.fillText(String(d.speed).padStart(3,'0'),20,109);c.fillStyle='#8fb4c7';c.font='14px system-ui';c.fillText('U/S     AFTERBURNER',20,136);
 const bar=(x,y,w,r,color)=>{c.fillStyle='#23394b';c.fillRect(x,y,w,11);c.fillStyle=color;c.fillRect(x,y,w*r,11);};bar(20,149,215,d.charge,this.accent);
 c.font='bold 18px system-ui';c.fillStyle='#b9d5e6';c.fillText('SHIELD '+d.shield,280,62);bar(280,72,210,d.shieldRatio,'#71d5f7');c.fillStyle=d.hullRatio<.35?'#ff9f85':'#d9e9d9';c.fillText('HULL '+d.hull,280,121);bar(280,131,210,d.hullRatio,d.hullRatio<.35?'#ed7559':'#8dd9b5');
 c.font='bold 17px system-ui';c.fillStyle='#b6d3e5';c.fillText('SECONDARY',533,55);c.fillStyle=d.cooldown>0?'#f7d29a':'#a9f3cb';c.font='bold 27px system-ui';c.fillText(d.cooldown>0?d.cooldown.toFixed(1)+'s':'READY',533,90);c.font='16px system-ui';c.fillStyle='#9fbbcf';c.fillText('TARGET RANGE',533,127);c.fillStyle='#def3ff';c.font='bold 24px system-ui';c.fillText(d.targetRange===null?'NO LOCK':d.targetRange+' U',533,158);
 this.texture.needsUpdate=true;
 }
 dispose(){this.texture.dispose();}
}
