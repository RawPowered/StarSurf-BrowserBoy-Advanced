// Original procedural sound; deterministic, offline and bounded.
export const SAMPLE_RATE=24000,MAX_VOICES=16,RESERVED_VOICES=4,AUDIO_RANGE=1250;
export const SOUND_SPECS=Object.freeze(Object.fromEntries(Object.entries({
 pulse:[.115,1050,185,.14,.15,2],missile:[.54,170,47,.65,.19,2],
 rail:[.24,2100,105,.34,.21,2],siege:[.76,115,32,.72,.23,2],
 enemy:[.18,560,100,.28,.13,0],ally:[.13,950,280,.17,.105,0],
 elite:[.28,230,62,.55,.16,1],flyby:[.27,1250,190,.76,.12,1],
 shield:[.40,740,340,.19,.22,3],hull:[.45,180,40,.70,.24,3],
 rock:[.24,135,45,.72,.14,1],metal:[.27,330,90,.48,.15,1],
 blast:[.93,89,27,.70,.24,1],capital:[1.48,61,23,.81,.27,1],
 pickup:[.20,520,1050,0,.10,2],boost:[.50,67,170,.35,.14,2]
}).map(([k,[duration,from,to,noise,gain,priority]])=>[k,Object.freeze({duration,from,to,noise,gain,priority})])));
export function soundSpec(type){return Object.hasOwn(SOUND_SPECS,type)?SOUND_SPECS[type]:SOUND_SPECS.metal;}
export const weaponSound=id=>id==='rail'?'rail':id==='siege'?'siege':id==='missile'?'missile':'pulse';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function rotateVector(v,q){
 const [x,y,z]=v,[a,b,c,w]=q,tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);
 return [x+w*tx+b*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-b*tx];
}
const valid3=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
export function spatialCue(event={},listener={position:[0,0,0],orientation:[0,0,0,1]}){
 if(valid3(event.direction)){const d=Math.hypot(...event.direction);return {pan:d>1e-6?clamp(event.direction[0]/d,-.92,.92):0,gain:1,cutoff:9000};}
 if(!valid3(event.position)||!valid3(listener.position))return {pan:0,gain:1,cutoff:9000};
 const rel=event.position.map((v,i)=>v-listener.position[i]),distance=Math.hypot(...rel),q=listener.orientation;
 const orientation=Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)?q:[0,0,0,1],local=rotateVector(rel,[-orientation[0],-orientation[1],-orientation[2],orientation[3]]);
 const ratio=clamp(distance/AUDIO_RANGE,0,1),rear=distance>0?Math.max(0,local[2]/distance):0;
 return {pan:distance>1e-6?clamp(local[0]/distance,-.92,.92):0,gain:distance>=AUDIO_RANGE?0:(1-ratio)**2/(1+distance/350),cutoff:clamp(9000/(1+distance/220)*(1-.28*rear),650,9000)};
}
export function canAdmit(total,priority){return total<MAX_VOICES&&(priority>=2||total<MAX_VOICES-RESERVED_VOICES);}
export function nearPass(a,b,center,radius=46){
 const d=b.map((x,i)=>x-a[i]),rel=a.map((x,i)=>x-center[i]),len=d.reduce((s,x)=>s+x*x,0);if(len<1e-9)return null;
 const t=-rel.reduce((s,x,i)=>s+x*d[i],0)/len;if(t<=0||t>1)return null;
 const p=a.map((x,i)=>x+d[i]*t);return Math.hypot(...p.map((x,i)=>x-center[i]))<=radius?p:null;
}
export function synthesize(type,rate=SAMPLE_RATE){
 const s=soundSpec(type),n=Math.ceil(s.duration*rate),out=new Float32Array(n);let seed=2166136261;for(const c of type)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 let phase=0,filtered=0,peak=0;
 for(let i=0;i<n;i++){
  const t=i/rate,u=i/n;seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  const noise=(seed>>>0)/2147483648-1;filtered+=((type==='capital'||type==='blast')?.075:.27)*(noise-filtered);
  phase+=2*Math.PI*s.from*(s.to/s.from)**u/rate;
  const attack=Math.min(1,t/(type==='capital'?.012:.006)),tail=(1-u)**(type==='capital'||type==='blast'?1.35:2.1);
  const ring=type==='shield'?Math.sin(phase*1.61)*.29+Math.sin(phase*2.18)*.14:type==='metal'||type==='hull'?Math.sin(phase*2.71)*.24+Math.sin(phase*4.13)*.1:Math.sin(phase*2)*.17;
  const flutter=type==='flyby'||type==='missile'||type==='siege'?(.82+.18*Math.sin(2*Math.PI*(38-17*u)*t)):1;
  const sub=(type==='capital'||type==='blast'||type==='siege')?Math.sin(phase*.5)*.28:0;
  const body=(Math.sin(phase)*.76+ring+sub)*(1-s.noise*.55)+filtered*s.noise*1.35;
  const value=(body*flutter+noise*Math.exp(-u*34)*.20)*attack*tail*Math.min(1,(n-1-i)/96);
  out[i]=value;peak=Math.max(peak,Math.abs(value));
 }
 if(peak>0)for(let i=0;i<n;i++)out[i]*=.78/peak;out[0]=out[n-1]=0;return out;
}
