import * as T from '../../vendor/three.module.min.js';
import {rng,visiblePlanets,rockField,RockMemory,MAX_PLANETS,MAX_ROCKS} from '../engine/core.js';
import {RockMining} from './mining.js';
import {planetPalette} from './surface-detail.js';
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
const cloudNoise=noise+`
float cloudDensity(vec3 q,float seed){vec3 w=q*6.5+seed*17.;float f=fbm(w);vec3 warp=vec3(fbm(w+vec3(8.,1.,3.)),fbm(w+vec3(2.,9.,5.)),fbm(w+vec3(6.,4.,9.)));float c=fbm(q*14.+warp*3.8+seed*25.);float filament=fbm(q*39.+warp*7.+seed*8.);return smoothstep(.46,.68,c*.76+filament*.24)*smoothstep(.16,.62,f);}
`;
const planetF=`uniform float seed;uniform int kind;uniform float cloudFallback;uniform float radius;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;varying vec3 local;varying vec3 worldN;varying vec3 worldP;`+cloudNoise+`
float ridge(vec3 p){return 1.-abs(2.*fbm(p)-1.);}
void main(){vec3 q=normalize(local),N=normalize(worldN),V=normalize(cameraPosition-worldP),L=normalize(vec3(-.65,.8,.25));float ndl=dot(N,L),sun=max(0.,ndl),mu=max(0.,dot(N,V));vec3 p=q*3.8+seed*27.;
vec3 warp=vec3(fbm(p+vec3(7.,1.,8.)),fbm(p+vec3(2.,8.,3.)),fbm(p+vec3(5.,2.,7.)));float base=fbm(p+warp*1.85);float detail=fbm(q*26.+warp*3.+seed*14.);float fine=n3(q*105.+seed*19.);vec3 col;float height=0.;float water=0.;
if(kind==0){float flow=fbm(q*8.+warp*3.2+seed*16.);float latitude=q.y+.035*(flow-.5);float bands=.5+.5*sin(latitude*49.+flow*5.);float thin=.5+.5*sin(latitude*159.+flow*9.);float eddy=fbm(vec3(q.x*7.,q.y*25.,q.z*7.)+warp*4.);float ribbon=smoothstep(.38,.64,bands*.65+eddy*.35);col=mix(c1,c2,ribbon);col=mix(col,c3,smoothstep(.54,.78,eddy)*.55);col*=.82+.12*thin+.14*detail;float storms=smoothstep(.57,.80,fbm(q*15.+warp*5.));col=mix(col,c3,storms*.30);}
else if(kind==1){float coast=base*.83+detail*.17;float land=smoothstep(.49,.515,coast);water=1.-land;float shelf=smoothstep(.44,.51,coast);float elevation=max(0.,coast-.49)*3.;float mountain=ridge(q*20.+warp*3.)*smoothstep(.08,.47,elevation);float arid=smoothstep(.38,.70,fbm(q*8.+seed*11.))*smoothstep(.15,.60,1.-abs(q.y));vec3 ocean=mix(c1,c1*1.7+vec3(.008,.045,.042),shelf*.75);vec3 biome=mix(c2,c3*.72,arid*.72);biome=mix(biome,vec3(.19,.16,.13),mountain*.55);float snow=smoothstep(.68,.91,abs(q.y)+elevation*.26+mountain*.13);biome=mix(biome,vec3(.78,.85,.86),snow);col=mix(ocean,biome*(.80+detail*.40),land);height=land*(elevation*.35+mountain*.10+fine*.015);float clouds=cloudDensity(q,seed);float shadow=cloudDensity(normalize(q+L*.018),seed);col*=1.-shadow*.22;col=mix(col,vec3(.79,.85,.91),clouds*cloudFallback*.78);float spec=pow(max(0.,dot(reflect(-L,N),V)),75.)*water*(1.-clouds);col+=vec3(.72,.88,1.)*spec*.50;}
else{float crust=smoothstep(.31,.73,base);float strata=ridge(q*13.+warp*3.);float pock=0.;for(int j=0;j<8;j++){float fj=float(j)+seed*37.;vec3 center=normalize(vec3(sin(fj*12.7+1.),cos(fj*9.4+2.),sin(fj*6.3+4.)));float d=length(q-center);float rad=.08+.12*hash(vec3(fj));float basin=1.-smoothstep(rad*.58,rad,d);float rim=exp(-pow((d-rad*.90)/(rad*.15),2.));pock+=rim*.18-basin*.18;}col=mix(c1,c2,crust);col=mix(col,c3,smoothstep(.54,.77,detail)*.50);col*=.75+.22*strata+.14*fine+pock*.75;height=detail*.13+strata*.08+pock;}
float lit=ndl;if(kind!=0){vec3 sx=dFdx(worldP),sy=dFdy(worldP),r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1);vec3 bumpN=normalize(max(abs(det),.000001)*N-sign(det)*(dFdx(height)*r1+dFdy(height)*r2)*radius*.045);lit=dot(bumpN,L);}
float day=smoothstep(-.075,.15,ndl)*(.075+.925*max(0.,lit));float dusk=exp(-abs(ndl+.02)*13.);vec3 rgb=col*(.022+day*.98)+vec3(.22,.075,.018)*dusk*(kind==2?.09:.20)*(1.-mu*.45);rgb+=pow(1.-mu,3.)*vec3(.08,.17,.25)*max(0.,ndl)*.33;
gl_FragColor=vec4(max(rgb,0.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const cloudF=`uniform float seed;varying vec3 local;varying vec3 worldN;varying vec3 worldP;`+cloudNoise+`
void main(){vec3 q=normalize(local),N=normalize(worldN),L=normalize(vec3(-.65,.8,.25)),V=normalize(cameraPosition-worldP);float coverage=cloudDensity(q,seed),sun=dot(N,L);float mu=max(0.,dot(N,V));float a=coverage*.86*smoothstep(.015,.20,mu);vec3 c=mix(vec3(.055,.08,.13),vec3(.91,.94,.96),smoothstep(-.13,.42,sun));c*=.65+.35*max(0.,sun);gl_FragColor=vec4(c,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const atmosphereF=`uniform vec3 tint;uniform float strength;varying vec3 worldN;varying vec3 worldP;void main(){vec3 N=normalize(worldN),V=normalize(cameraPosition-worldP),L=normalize(vec3(-.65,.8,.25));float mu=clamp(dot(N,V),0.,1.),sun=dot(N,L),rim=pow(1.-mu,3.1);float limb=1.-exp(-rim*2.6);float day=.025+.975*smoothstep(-.25,.52,sun);float sunset=exp(-abs(sun+.025)*10.)*.22;vec3 c=mix(tint,vec3(.88,.28,.07),sunset);float a=limb*day*strength*smoothstep(0.,.13,mu);gl_FragColor=vec4(c,a);
#include <colorspace_fragment>
}`;
const ringV=`varying vec3 p;varying vec3 rel;void main(){p=position;rel=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const ringF=`varying vec3 p;varying vec3 rel;uniform vec3 tint;void main(){float r=length(p.xy),phase=r*260.+sin(r*35.)*1.5;float bandAA=clamp(1.-fwidth(phase)/3.,0.,1.);float fine=.5+.5*sin(phase)*bandAA;float band=.5+.5*sin(r*47.+sin(r*14.)*1.5);float gaps=(1.-smoothstep(.015,.049,abs(r-1.63)))*.91+(1.-smoothstep(.008,.022,abs(r-1.88)))*.63;float edge=smoothstep(1.18,1.29,r)*(1.-smoothstep(1.99,2.12,r));vec3 L=normalize(vec3(-.65,.8,.25)),dir=normalize(rel);float behind=dot(dir,L);float shadow=behind<0.?smoothstep(.90,1.06,r*sqrt(max(0.,1.-behind*behind))):1.;vec3 col=mix(tint*.37,tint,band*.62+.28)*(.09+.91*shadow);float alpha=edge*(.12+.64*fine)*(.64+.36*band)*(1.-clamp(gaps,0.,.96));gl_FragColor=vec4(col,alpha);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
function makePlanet(geo,ringGeo){
 const material=new T.ShaderMaterial({vertexShader:planetV,fragmentShader:planetF,uniforms:{seed:{value:0},kind:{value:0},radius:{value:1},cloudFallback:{value:0},c1:{value:new T.Color()},c2:{value:new T.Color()},c3:{value:new T.Color()}}});
 const root=new T.Group(),sphere=new T.Mesh(geo,material);root.add(sphere);const atmosphere=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:planetV,fragmentShader:atmosphereF,uniforms:{tint:{value:new T.Color()},strength:{value:.65}},side:T.FrontSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));atmosphere.scale.setScalar(1.034);atmosphere.renderOrder=3;root.add(atmosphere);const clouds=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:planetV,fragmentShader:cloudF,uniforms:{seed:{value:0}},transparent:true,depthWrite:false}));clouds.scale.setScalar(1.009);clouds.renderOrder=1;root.add(clouds);
 const ring=new T.Mesh(ringGeo,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:ringV,fragmentShader:ringF,uniforms:{tint:{value:new T.Color('#b8a48b')}}}));ring.rotation.x=Math.PI*.44;ring.rotation.z=.31;root.add(ring);root.visible=false;return {root,sphere,material,atmosphere,clouds,ring,descriptor:null};
}
export class World{
 constructor(scene,renderer){
  this.scene=scene;this.quality='standard';this.sky=new T.Group();scene.add(this.sky);this.skyTarget=bakeSky(renderer);const sky=new T.Mesh(new T.SphereGeometry(18000,48,28),new T.ShaderMaterial({uniforms:{skyMap:{value:this.skyTarget.texture}},side:T.BackSide,depthWrite:false,vertexShader:skyV,fragmentShader:skyF}));sky.renderOrder=-100;this.sky.add(sky);
  const rand=rng(2301),count=7600,a=new Float32Array(count*3),colors=new Float32Array(a.length),sizes=new Float32Array(count);
  for(let i=0;i<count;i++){const y=rand()*2-1,t=rand()*Math.PI*2,r=Math.sqrt(1-y*y)*15000,lum=.42+Math.pow(rand(),2)*.58,temp=rand();a.set([r*Math.cos(t),y*15000,r*Math.sin(t)],i*3);colors.set([lum*(temp>.78?1:.66+temp*.30),lum*(.78+temp*.19),lum*(temp>.78?.76:1)],i*3);sizes[i]=1.25+Math.pow(rand(),5)*4.1;}
  const stars=new T.BufferGeometry();stars.setAttribute('position',new T.BufferAttribute(a,3));stars.setAttribute('tint',new T.BufferAttribute(colors,3));stars.setAttribute('size',new T.BufferAttribute(sizes,1));this.starMat=new T.ShaderMaterial({vertexShader:starV,fragmentShader:starF,uniforms:{pixelRatio:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});const starPoints=new T.Points(stars,this.starMat);starPoints.renderOrder=-90;this.sky.add(starPoints);
  this.planetMeshes={low:new T.SphereGeometry(1,40,24),standard:new T.SphereGeometry(1,72,44),high:new T.SphereGeometry(1,96,64)};const ring=new T.RingGeometry(1.18,2.12,160);this.planets=Array.from({length:MAX_PLANETS},()=>{const p=makePlanet(this.planetMeshes.standard,ring);scene.add(p.root);return p;});
  this.rockMemory=new RockMemory();this.mining=new RockMining(scene,this);this.rocks=this.mining.intact;this.dummy=new T.Object3D();this.lastRockCenter=new T.Vector3();this.lastCell='';this.refresh([0,0,0],[0,0,0]);
 }
 setQuality(quality,pixelRatio){this.quality=quality;this.starMat.uniforms.pixelRatio.value=pixelRatio;for(const p of this.planets){const geo=this.planetMeshes[quality]??this.planetMeshes.standard;p.sphere.geometry=p.clouds.geometry=p.atmosphere.geometry=geo;p.atmosphere.visible=quality!=='low';p.clouds.visible=quality!=='low'&&p.descriptor?.kind===1;p.material.uniforms.cloudFallback.value=quality==='low'?1:0;}}
 refresh(cell,local){const ds=visiblePlanets(cell,local);this.planets.forEach((p,i)=>{const d=ds[i];p.descriptor=d??null;p.root.visible=Boolean(d);if(!d)return;p.root.position.set(...d.pos);p.root.scale.setScalar(d.r);p.root.rotation.set(.08,0,.17);p.ring.visible=d.kind===0;p.material.uniforms.kind.value=d.kind;p.material.uniforms.seed.value=d.seed;p.material.uniforms.radius.value=d.r;p.clouds.material.uniforms.seed.value=d.seed;p.clouds.visible=this.quality!=='low'&&d.kind===1;const palette=planetPalette(d.kind,d.seed);[p.material.uniforms.c1,p.material.uniforms.c2,p.material.uniforms.c3].forEach((u,j)=>u.value.set(palette[j]));p.atmosphere.material.uniforms.tint.value.set(d.kind===0?'#94bde5':d.kind===1?'#66baff':'#d9a078');p.atmosphere.material.uniforms.strength.value=d.kind===2?.14:.56;p.atmosphere.scale.setScalar(d.kind===2?1.012:1.025);});this.refreshRocks(cell,local);}
 maybeRefreshRocks(cell,local){if(this.lastCell!==cell.join(':')||this.lastRockCenter.distanceToSquared(this.dummy.position.set(...local))>650**2)this.refreshRocks(cell,local);}
 refreshRocks(cell,local){const field=rockField(cell,local);this.rockMemory.refresh(field.resident);this.mining.refresh(field);this.lastCell=cell.join(':');this.lastRockCenter.set(...local);}

 dispose(){this.skyTarget.dispose();for(const geo of Object.values(this.planetMeshes))geo.dispose();}
}
