import * as T from '../../vendor/three.module.min.js';
import {rng,visiblePlanets,rockField,RockMemory,MAX_PLANETS,MAX_ROCKS} from '../engine/core.js';
import {RockMining} from './mining.js';
const noise=`float hash(vec3 p){p=fract(p*.3183099+vec3(.17,.31,.73));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .53*n3(p)+.27*n3(p*2.11)+.13*n3(p*4.21)+.07*n3(p*8.43);}`;
const quadV=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const bakeSkyF=`varying vec2 vUv;`+noise+`
void main(){float lon=(vUv.x-.5)*6.2831853,lat=(vUv.y-.5)*3.14159265;vec3 q=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));
float tilt=abs(dot(q,normalize(vec3(.24,.91,.34))));float broad=exp(-tilt*3.8);float fine=exp(-tilt*13.);float a=fbm(q*5.+vec3(2.,4.,1.));float warp=fbm(q*9.+a*4.);float b=fbm(q*24.+vec3(warp*6.));float dust=pow(max(0.,a*.63+b*.37-.25),2.1);
vec3 violet=vec3(.19,.055,.34),cyan=vec3(.035,.30,.46),amber=vec3(.38,.12,.045);vec3 col=vec3(.005,.008,.020);col+=mix(violet,cyan,smoothstep(.25,.72,warp))*dust*broad*1.55;
float ridge=pow(max(0.,.7-abs(b-.48)*2.),3.)*fine;col+=mix(amber,vec3(.14,.32,.46),smoothstep(.35,.68,a))*ridge*.22;
float lane=smoothstep(.44,.68,fbm(q*34.+warp*5.));col*=1.-lane*fine*.60;float solar=max(0.,dot(q,normalize(vec3(-.65,.8,.25))));col+=vec3(.85,.48,.17)*pow(solar,180.)*.6+vec3(.22,.12,.055)*pow(solar,16.)*.10;
gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
const skyV=`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const skyF=`uniform sampler2D skyMap;varying vec3 d;void main(){vec3 q=normalize(d);vec2 uv=vec2(atan(q.z,q.x)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.14159265+.5);gl_FragColor=vec4(texture2D(skyMap,uv).rgb,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
function bakeSky(renderer){const rt=new T.WebGLRenderTarget(1024,512,{depthBuffer:false,stencilBuffer:false});rt.texture.wrapS=T.RepeatWrapping;rt.texture.minFilter=T.LinearFilter;rt.texture.magFilter=T.LinearFilter;const stage=new T.Scene(),geo=new T.PlaneGeometry(2,2),mat=new T.ShaderMaterial({vertexShader:quadV,fragmentShader:bakeSkyF,depthTest:false,depthWrite:false,toneMapped:false}),quad=new T.Mesh(geo,mat);quad.frustumCulled=false;stage.add(quad);const previous=renderer.getRenderTarget();try{renderer.setRenderTarget(rt);renderer.render(stage,new T.Camera());}finally{renderer.setRenderTarget(previous);geo.dispose();mat.dispose();}return rt;}
const starV=`attribute float size;attribute vec3 tint;varying vec3 vTint;uniform float pixelRatio;void main(){vTint=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*pixelRatio;}`;
const starF=`varying vec3 vTint;void main(){vec2 p=gl_PointCoord-.5;float r=length(p);float core=exp(-r*r*36.);float halo=exp(-r*r*10.)*.24;float a=(core+halo)*smoothstep(.5,.30,r);gl_FragColor=vec4(vTint,a);}`.replace('smoothstep(.5,.30,r)','(1.-smoothstep(.30,.5,r))');
const planetV=`varying vec3 local;varying vec3 worldN;varying vec3 worldP;void main(){local=position;worldN=normalize(mat3(modelMatrix)*normal);worldP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const planetF=`uniform float seed;uniform int kind;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;varying vec3 local;varying vec3 worldN;varying vec3 worldP;`+noise+`
void main(){vec3 q=normalize(local);vec3 N=normalize(worldN);vec3 V=normalize(cameraPosition-worldP);vec3 L=normalize(vec3(-.65,.8,.25));
float v=fbm(q*7.+seed*39.);float detail=fbm(q*43.+seed*21.);float fine=n3(q*110.+seed*9.);float lit=dot(N,L);float sun=smoothstep(-.10,.12,lit)*max(.08,lit);float rim=pow(1.-max(0.,dot(N,V)),3.0);vec3 col;
if(kind==0){float warp=fbm(q*9.+seed*16.);float bands=.5+.5*sin(q.y*52.+warp*9.+detail*2.4);float micro=.5+.5*sin(q.y*145.+warp*11.);col=mix(c1,c2,bands*.67+v*.33);col=mix(col,c3,smoothstep(.62,.81,v)*.65);col*=.78+.21*micro+.16*detail;float storms=smoothstep(.63,.79,fbm(q*18.+warp*3.));col=mix(col,c3,storms*.35);}
else if(kind==1){float terrain=v+detail*.13-.045;float land=smoothstep(.43,.51,terrain);vec3 shallows=mix(c1,c3,.38);col=mix(c1,shallows,smoothstep(.37,.43,terrain));col=mix(col,c2,land);col=mix(col,c3,smoothstep(.64,.78,terrain)*.8);col*=.76+.32*detail;float polar=smoothstep(.77,.96,abs(q.y)+detail*.12);col=mix(col,vec3(.72,.86,.92),polar*.9);float clouds=smoothstep(.54,.72,fbm(q*15.+vec3(seed*31.,v*3.,2.)));col=mix(col,vec3(.83,.88,.95),clouds*.78);float oceanSpec=pow(max(0.,dot(reflect(-L,N),V)),42.)*(1.-land)*(1.-clouds);col+=vec3(.50,.73,.85)*oceanSpec*.75;}
else{float crust=smoothstep(.40,.63,v);col=mix(c1,c2,crust);col=mix(col,c3,smoothstep(.59,.80,detail)*.52);col*=.69+.43*detail+.11*fine;float scars=pow(max(0.,1.-abs(n3(q*35.+v*8.)-.5)*9.),3.);col*=1.-scars*.14;}
vec3 rgb=col*(.055+.97*sun)+rim*c3*(.045+.28*max(0.,lit));gl_FragColor=vec4(rgb,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const atmosphereF=`uniform vec3 tint;uniform float strength;varying vec3 worldN;varying vec3 worldP;void main(){vec3 N=normalize(worldN),V=normalize(cameraPosition-worldP),L=normalize(vec3(-.65,.8,.25));float rim=pow(1.-abs(dot(N,V)),3.2);float light=.18+.82*smoothstep(-.25,.75,dot(N,L));gl_FragColor=vec4(tint,rim*light*strength);}`;
const ringF=`varying vec3 p;void main(){float r=length(p.xy);float phase=r*220.+sin(r*26.)*2.;float fine=.5+.5*sin(phase)*clamp(1.-fwidth(phase)/3.,0.,1.);float band=.5+.5*sin(r*41.+sin(r*13.));float gaps=(1.-smoothstep(.018,.065,abs(r-1.68)))*.78;float edge=smoothstep(1.18,1.30,r)*(1.-smoothstep(1.95,2.12,r));vec3 col=mix(vec3(.35,.43,.53),vec3(.86,.67,.43),band*.65+.22);float alpha=edge*(.18+.55*fine)*(.72+.28*band)*(1.-gaps);gl_FragColor=vec4(col,alpha);}`;
function makePlanet(geo,ringGeo){
 const material=new T.ShaderMaterial({vertexShader:planetV,fragmentShader:planetF,uniforms:{seed:{value:0},kind:{value:0},c1:{value:new T.Color()},c2:{value:new T.Color()},c3:{value:new T.Color()}}});
 const root=new T.Group(),sphere=new T.Mesh(geo,material);root.add(sphere);const atmosphere=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:planetV,fragmentShader:atmosphereF,uniforms:{tint:{value:new T.Color()},strength:{value:.65}},side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));atmosphere.scale.setScalar(1.034);root.add(atmosphere);
 const ring=new T.Mesh(ringGeo,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:ringF}));ring.rotation.x=Math.PI*.44;ring.rotation.z=.31;root.add(ring);root.visible=false;return {root,material,atmosphere,ring,descriptor:null};
}
export class World{
 constructor(scene,renderer){
  this.scene=scene;this.sky=new T.Group();scene.add(this.sky);this.skyTarget=bakeSky(renderer);const sky=new T.Mesh(new T.SphereGeometry(18000,48,28),new T.ShaderMaterial({uniforms:{skyMap:{value:this.skyTarget.texture}},side:T.BackSide,depthWrite:false,vertexShader:skyV,fragmentShader:skyF}));sky.renderOrder=-100;this.sky.add(sky);
  const rand=rng(2301),count=7600,a=new Float32Array(count*3),colors=new Float32Array(a.length),sizes=new Float32Array(count);
  for(let i=0;i<count;i++){const y=rand()*2-1,t=rand()*Math.PI*2,r=Math.sqrt(1-y*y)*15000,lum=.42+Math.pow(rand(),2)*.58,temp=rand();a.set([r*Math.cos(t),y*15000,r*Math.sin(t)],i*3);colors.set([lum*(temp>.78?1:.66+temp*.30),lum*(.78+temp*.19),lum*(temp>.78?.76:1)],i*3);sizes[i]=1.25+Math.pow(rand(),5)*4.1;}
  const stars=new T.BufferGeometry();stars.setAttribute('position',new T.BufferAttribute(a,3));stars.setAttribute('tint',new T.BufferAttribute(colors,3));stars.setAttribute('size',new T.BufferAttribute(sizes,1));this.starMat=new T.ShaderMaterial({vertexShader:starV,fragmentShader:starF,uniforms:{pixelRatio:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});const starPoints=new T.Points(stars,this.starMat);starPoints.renderOrder=-90;this.sky.add(starPoints);
  const sphere=new T.SphereGeometry(1,80,48),ring=new T.RingGeometry(1.18,2.12,128);this.planets=Array.from({length:MAX_PLANETS},()=>{const p=makePlanet(sphere,ring);scene.add(p.root);return p;});
  this.rockMemory=new RockMemory();this.mining=new RockMining(scene,this);this.rocks=this.mining.intact;this.dummy=new T.Object3D();this.lastRockCenter=new T.Vector3();this.lastCell='';this.refresh([0,0,0],[0,0,0]);
 }
 setQuality(quality,pixelRatio){this.starMat.uniforms.pixelRatio.value=pixelRatio;for(const p of this.planets)p.atmosphere.visible=quality!=='low';}
 refresh(cell,local){const ds=visiblePlanets(cell,local),palette=[['#415e91','#c69b71','#a9d6ff'],['#12385e','#4f8558','#b6cbd0'],['#4d3842','#b17455','#f2be8b']];this.planets.forEach((p,i)=>{const d=ds[i];p.descriptor=d??null;p.root.visible=Boolean(d);if(!d)return;p.root.position.set(...d.pos);p.root.scale.setScalar(d.r);p.root.rotation.set(.08,0,.17);p.ring.visible=d.kind===0;p.material.uniforms.kind.value=d.kind;p.material.uniforms.seed.value=d.seed;[p.material.uniforms.c1,p.material.uniforms.c2,p.material.uniforms.c3].forEach((u,j)=>u.value.set(palette[d.kind][j]));p.atmosphere.material.uniforms.tint.value.set(d.kind===0?'#72bfff':d.kind===1?'#72ccff':'#ffb17e');p.atmosphere.material.uniforms.strength.value=d.kind===2?.26:.68;p.atmosphere.scale.setScalar(d.kind===2?1.018:1.045);});this.refreshRocks(cell,local);}
 maybeRefreshRocks(cell,local){if(this.lastCell!==cell.join(':')||this.lastRockCenter.distanceToSquared(this.dummy.position.set(...local))>650**2)this.refreshRocks(cell,local);}
 refreshRocks(cell,local){const field=rockField(cell,local);this.rockMemory.refresh(field.resident);this.mining.refresh(field);this.lastCell=cell.join(':');this.lastRockCenter.set(...local);}

 dispose(){this.skyTarget.dispose();}
}
