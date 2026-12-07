import * as T from '../../vendor/three.module.min.js';
import {rng} from '../engine/core.js';
// A local procedural studio/space reflection map, generated once. Linear HDR
// values give metal surfaces defined specular highlights without extra lamps.
export function createEnvironment(renderer,scene){
 const w=128,h=64,data=new Float32Array(w*h*4),sun=new T.Vector3(-.65,.8,.25).normalize(),rim=new T.Vector3(.7,-.15,-.65).normalize();
 for(let y=0;y<h;y++){const theta=(y+.5)/h*Math.PI;for(let x=0;x<w;x++){const phi=(x+.5)/w*2*Math.PI;const nx=-Math.sin(theta)*Math.cos(phi),ny=Math.cos(theta),nz=Math.sin(theta)*Math.sin(phi);const a=Math.max(0,nx*sun.x+ny*sun.y+nz*sun.z),b=Math.max(0,nx*rim.x+ny*rim.y+nz*rim.z);const key=Math.pow(a,24)*3.4,fill=Math.pow(b,7)*.8,base=.075+.08*Math.max(0,ny);const i=(y*w+x)*4;data[i]=base+key*1.0+fill*.12;data[i+1]=base*1.16+key*.85+fill*.56;data[i+2]=base*1.5+key*.66+fill;data[i+3]=1;}}
 const source=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);source.mapping=T.EquirectangularReflectionMapping;source.colorSpace=T.LinearSRGBColorSpace;source.needsUpdate=true;const pmrem=new T.PMREMGenerator(renderer);let target;try{target=pmrem.fromEquirectangular(source);scene.environment=target.texture;scene.environmentIntensity=.83;}finally{source.dispose();pmrem.dispose();}return target;
}
// Original antialiased glow map, used by thruster halos and muzzle flashes.
export function glowTexture(){const size=64,data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const r=Math.hypot((x+.5-size/2)/(size/2),(y+.5-size/2)/(size/2));const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*Math.max(0,Math.exp(-r*r*6)-Math.exp(-6))*(1-Math.min(1,r)**6));}const tex=new T.DataTexture(data,size,size,T.RGBAFormat);tex.needsUpdate=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;return tex;}
export function glowSprite(texture,color,scale,opacity=1){const s=new T.Sprite(new T.SpriteMaterial({map:texture,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));s.scale.set(scale,scale,1);return s;}
