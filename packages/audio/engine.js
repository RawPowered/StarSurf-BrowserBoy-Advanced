import {SAMPLE_RATE,SOUND_SPECS,MAX_VOICES,canAdmit,soundSpec,spatialCue,synthesize} from './sound-design.js';
export function createSoundBank(ctx){const bank=new Map();for(const type of Object.keys(SOUND_SPECS)){const samples=synthesize(type),buffer=ctx.createBuffer(1,samples.length,SAMPLE_RATE);buffer.copyToChannel(samples,0);bank.set(type,buffer);}return bank;}
export function connectVoice(ctx,buffer,destination,cue,level=1){
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
 source.buffer=buffer;filter.type='lowpass';filter.frequency.value=cue.cutoff;filter.Q.value=.65;pan.pan.value=cue.pan;gain.gain.value=level*cue.gain;
 source.connect(filter).connect(pan).connect(gain).connect(destination);return {source,nodes:[source,filter,pan,gain]};
}
export class EngineAudio{
 constructor(){this.ctx=null;this.enabled=true;this.voices=0;this.active=new Set();this.listener={position:[0,0,0],orientation:[0,0,0,1]};this.played=0;this.dropped=0;this.peakVoices=0;this.generation=0;this.bank=null;this.paused=true;}
 async activate(){if(!this.enabled)return;const generation=++this.generation;this.paused=false;try{
  if(!this.ctx){
   const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;if(!Audio)return;const ctx=new Audio();this.ctx=ctx;
   this.master=ctx.createGain();this.master.gain.value=.75;this.limiter=ctx.createDynamicsCompressor();this.limiter.threshold.value=-13;this.limiter.knee.value=12;this.limiter.ratio.value=8;this.limiter.attack.value=.003;this.limiter.release.value=.16;this.master.connect(this.limiter).connect(ctx.destination);
   this.bank=createSoundBank(ctx);this.gain=ctx.createGain();this.gain.gain.value=0;
   this.low=ctx.createBiquadFilter();this.low.type='lowpass';this.low.frequency.value=165;
   this.osc=ctx.createOscillator();this.osc.type='sawtooth';this.osc.frequency.value=38;this.sub=ctx.createOscillator();this.sub.type='sine';this.sub.frequency.value=28;this.subGain=ctx.createGain();this.subGain.gain.value=.65;
   this.osc.connect(this.low).connect(this.gain);this.sub.connect(this.subGain).connect(this.gain);this.gain.connect(this.master);this.osc.start();this.sub.start();
  }
  await this.ctx.resume();if(generation!==this.generation||!this.enabled){if(!this.enabled||this.paused)await this.ctx.suspend();}
 }catch{/* Missing or blocked audio must not stop flight. */if(generation===this.generation)this.paused=true;}}
 setListener(position,orientation){if(Array.isArray(position)&&position.length===3&&position.every(Number.isFinite))this.listener.position=position.slice();if(Array.isArray(orientation)&&orientation.length===4&&orientation.every(Number.isFinite))this.listener.orientation=orientation.slice();}
 update(speed,active,boost=false,damaged=false){if(!this.ctx||!this.gain)return;const t=this.ctx.currentTime,s=Number.isFinite(speed)?Math.max(0,Math.min(1000,speed)):0;this.osc.frequency.setTargetAtTime(31+s*.135+(boost?15:0),t,.08);this.sub.frequency.setTargetAtTime(23+s*.067+(boost?8:0),t,.10);this.low.frequency.setTargetAtTime((damaged?83:118)+s*.85+(boost?180:0),t,.12);this.gain.gain.setTargetAtTime(active&&this.enabled&&!this.paused?(boost?.063:.035):0,t,.055);}
 release(voice){if(!this.active.delete(voice))return;voice.source.onended=null;for(const node of voice.nodes){try{node.disconnect();}catch{}}this.voices=this.active.size;}
 effect(type,event={}){
  if(!this.enabled||this.paused||!this.ctx||this.ctx.state!=='running'||!this.bank)return false;
  const key=this.bank.has(type)?type:'metal',spec=soundSpec(key),cue=spatialCue(event,this.listener);if(cue.gain<.008)return false;
  if(!canAdmit(this.active.size,spec.priority)){const lower=spec.priority===3?[...this.active].reduce((best,v)=>v.priority<3&&(!best||v.priority<best.priority)?v:best,null):null;if(!lower){this.dropped++;return false;}this.release(lower);try{lower.source.stop();}catch{}}
  if(this.active.size>=MAX_VOICES){this.dropped++;return false;}
  try{const voice=connectVoice(this.ctx,this.bank.get(key),this.master,cue,spec.gain);voice.priority=spec.priority;this.active.add(voice);this.voices=this.active.size;this.peakVoices=Math.max(this.peakVoices,this.voices);voice.source.onended=()=>this.release(voice);try{voice.source.start();}catch(e){this.release(voice);return false;}this.played++;return true;}catch{return false;}
 }
 pause(){this.generation++;this.paused=true;if(!this.ctx)return;if(this.gain){this.gain.gain.cancelScheduledValues(this.ctx.currentTime);this.gain.gain.setValueAtTime(0,this.ctx.currentTime);}for(const voice of this.active){this.release(voice);try{voice.source.stop();}catch{}}this.ctx.suspend().catch(()=>{});}
}
// Real offline Web Audio rendering exercises the exact voice graph without autoplay.
export async function verifyAudio(){
 const ctx=new OfflineAudioContext(2,SAMPLE_RATE*2,SAMPLE_RATE),bank=createSoundBank(ctx);
 connectVoice(ctx,bank.get('shield'),ctx.destination,{pan:-.8,gain:1,cutoff:9000},.5).source.start();
 connectVoice(ctx,bank.get('rail'),ctx.destination,{pan:.8,gain:1,cutoff:9000},.5).source.start(1);
 const rendered=await ctx.startRendering(),l=rendered.getChannelData(0),r=rendered.getChannelData(1);
 let leftA=0,rightA=0,leftB=0,rightB=0,peak=0,finite=true;
 for(let i=0;i<l.length;i++){finite&&=Number.isFinite(l[i])&&Number.isFinite(r[i]);peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));if(i<SAMPLE_RATE){leftA+=l[i]*l[i];rightA+=r[i]*r[i];}else{leftB+=l[i]*l[i];rightB+=r[i]*r[i];}}
 return {bank:bank.size,left:leftA>rightA*3&&leftA>.01,right:rightB>leftB*3&&rightB>.01,finite,peak,bounded:peak<1,nonSilent:peak>.01};
}
