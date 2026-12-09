import test from 'node:test';import assert from 'node:assert/strict';
import {SOUND_SPECS,SAMPLE_RATE,MAX_VOICES,RESERVED_VOICES,synthesize,spatialCue,canAdmit,weaponSound,nearPass} from '../packages/audio/sound-design.js';
test('procedural samples are deterministic, distinct, finite, non-silent and bounded',()=>{assert.equal(Object.keys(SOUND_SPECS).length,16);let total=0;const keys=new Set();for(const [type,s] of Object.entries(SOUND_SPECS)){const a=synthesize(type);assert.equal(a.length,Math.ceil(s.duration*SAMPLE_RATE));let peak=0,energy=0;for(const x of a){assert.ok(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));energy+=x*x;}assert.ok(peak>.5&&peak<.8&&energy>1);assert.equal(a[0],0);assert.ok(Math.abs(a.at(-1))===0);total+=a.byteLength;keys.add(a.slice(100,110).join(','));}assert.equal(keys.size,16);assert.ok(total<1024*1024);assert.deepEqual(synthesize('shield'),synthesize('shield'));});
test('stereo direction follows orientation and remains stable across origin shifts',()=>{const l={position:[0,0,0],orientation:[0,0,0,1]};assert.ok(spatialCue({position:[100,0,0]},l).pan>.8);assert.ok(spatialCue({position:[-100,0,0]},l).pan<-.8);assert.equal(spatialCue({position:[1300,0,0]},l).gain,0);assert.ok(spatialCue({position:[100,0,0]},l).gain>spatialCue({position:[500,0,0]},l).gain);assert.ok(spatialCue({position:[100,0,0]},{...l,orientation:[0,1,0,0]}).pan<-.8);assert.deepEqual(spatialCue({position:[100,0,0]},l),spatialCue({position:[-5900,0,0]},{...l,position:[-6000,0,0]}));assert.ok(spatialCue({direction:[-2,1,0]}).pan<-.8);});
test('incidental sounds cannot consume reserved player alert capacity',()=>{assert.equal(MAX_VOICES,16);assert.equal(RESERVED_VOICES,4);assert.equal(canAdmit(11,0),true);assert.equal(canAdmit(12,0),false);assert.equal(canAdmit(15,3),true);assert.equal(canAdmit(16,3),false);});
test('weapon signatures and near-pass geometry are distinct',()=>{assert.deepEqual(['pulse','missile','rail','siege'].map(weaponSound),['pulse','missile','rail','siege']);assert.deepEqual(nearPass([-8,15,0],[8,15,0],[0,0,0]),[0,15,0]);assert.equal(nearPass([-8,60,0],[8,60,0],[0,0,0]),null);assert.equal(nearPass([8,0,0],[12,0,0],[0,0,0]),null);});

test('runtime voice admission, preemption, natural release and pause cleanup',async()=>{
 const {EngineAudio}=await import('../packages/audio/engine.js');
 const param=()=>({value:0,cancelScheduledValues(){},setValueAtTime(){},setTargetAtTime(){}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),pan:param(),connect(next){return next;},disconnect(){this.disconnected=true;}});
 const source=()=>({...node(),start(){this.started=true;},stop(){this.stopped=true;}});
 const audio=new EngineAudio();audio.paused=false;audio.ctx={state:'running',currentTime:0,createBufferSource:source,createBiquadFilter:node,createGain:node,createStereoPanner:node,suspend(){this.state='suspended';return Promise.resolve();}};audio.master=node();audio.gain=node();audio.bank=new Map(Object.keys(SOUND_SPECS).map(k=>[k,{}]));
 for(let i=0;i<12;i++)assert.equal(audio.effect('enemy'),true);assert.equal(audio.effect('enemy'),false);
 for(let i=0;i<4;i++)assert.equal(audio.effect('pulse'),true);assert.equal(audio.voices,16);
 const first=[...audio.active][0];assert.equal(audio.effect('hull'),true);assert.equal(audio.voices,16);assert.equal(first.source.stopped,true);assert.ok(first.nodes.every(n=>n.disconnected));
 const ended=[...audio.active][0];ended.source.onended();assert.equal(audio.voices,15);assert.ok(ended.nodes.every(n=>n.disconnected));
 const pending=[...audio.active];audio.pause();assert.equal(audio.voices,0);assert.ok(pending.every(v=>v.source.stopped&&v.nodes.every(n=>n.disconnected)));assert.equal(audio.effect('shield'),false);
});
