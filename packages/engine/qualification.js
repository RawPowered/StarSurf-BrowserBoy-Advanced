import * as T from '../../vendor/three.module.min.js';
import {HALF,MAX_SECTORS,MAX_PLANETS,MAX_ROCKS} from './core.js';
import {createSystems} from '../combat/arsenal.js';
import {CLASSES,MAX_ENEMIES,MAX_NEUTRALS,MAX_HOSTILE_SHOTS,MAX_PICKUPS} from '../combat/rules.js';
import {AEGIS,CORSAIR,MAX_ALLIES} from '../combat/factions.js';
import {MAX_FIGHTER_WRECKS,MAX_FIGHTER_SEQUENCES} from '../rendering/destruction-rules.js';
import {MAX_EXPLOSIONS} from '../rendering/destruction.js';
export const QUALIFICATION_ROUNDS=12,STEPS_PER_ROUND=60;
const ensure=(ok,msg)=>{if(!ok)throw Error('Integrated qualification: '+msg);};
function topology(scene){let n=0;scene.traverse(()=>n++);return n;}
export function qualifyRuntime(g){
 const a=g.arena,w=g.weapons,fx=g.fx,r=fx.fighterWrecks,world=g.world,sys=world.structures,v=a.vitals;
 const p=new T.Vector3(),q=new T.Quaternion(),source=new T.Vector3(),target=new T.Vector3(),idle={pitch:0,yaw:0,roll:0,throttle:0,boost:false,primary:false,secondary:false};
 const peaks={},memory=[],limits={fighters:MAX_ENEMIES,allies:MAX_ALLIES,neutral:MAX_NEUTRALS,bolts:MAX_HOSTILE_SHOTS,shots:128,pickups:MAX_PICKUPS,wrecks:MAX_FIGHTER_WRECKS,sequences:MAX_FIGHTER_SEQUENCES,explosions:MAX_EXPLOSIONS,fragments:18,sparks:512,vapor:384,planets:MAX_PLANETS,rocks:MAX_ROCKS,sectors:MAX_SECTORS,capitalWrecks:18,capitalSequences:2};
 let frames=0,steps=0,rebases=0,kills=0,drawCalls=0,triangles=0;
 function counts(){
  const n={fighters:a.count,allies:a.allyCount,neutral:a.neutralCount,bolts:a.bolts.filter(b=>b.life>0).length,shots:w.activeCount,pickups:a.pickupCount,wrecks:r.activeCount,sequences:r.sequenceCount,explosions:fx.destruction.explosionCount,fragments:fx.destruction.fragmentCount,sparks:fx.activeCount,vapor:fx.trails.life.reduce((n,v)=>n+Number(v>0),0),planets:world.planets.filter(x=>x.root.visible).length,rocks:world.rocks.count,sectors:world.rockMemory.resident.size,capitalWrecks:sys.wrecks.activeCount,capitalSequences:sys.wrecks.sequenceCount};
  for(const [k,val] of Object.entries(n)){ensure(Number.isFinite(val)&&val<=limits[k],k+' '+val+'/'+limits[k]);peaks[k]=Math.max(peaks[k]??0,val);}
  ensure(g.local.every(Number.isFinite)&&g.cell.every(Number.isSafeInteger),'non-finite world state');
  ensure(world.mining.activeCount<=world.mining.capacity,'asteroid chunk capacity');
 }
 function frame(){g.updateView(1/60,1);g.renderer.render(g.scene,g.camera);frames++;drawCalls=Math.max(drawCalls,g.renderer.info.render.calls);triangles=Math.max(triangles,g.renderer.info.render.triangles);counts();}
 function replenish(){v.hull=v.maxHull;v.shield=v.maxShield;Object.assign(a.systems,createSystems());}
 function step(){replenish();g.step(1/60,idle);steps++;counts();}
 function clearCombat(){
  for(const e of [...a.enemies,...a.neutrals])a.despawn(e);
  for(const b of a.bolts){b.life=0;b.mesh.visible=false;}
  for(const shot of w.pool)w.deactivate(shot);
  for(const pickup of a.pickups){pickup.life=0;pickup.mesh.visible=false;}
 }
 g.setView('chase');g.settings.motion=false;fx.motion=false;fx.setQuality('standard',g.renderer.getPixelRatio());
 a.waveTimer=a.fleetTimer=a.neutralTimer=sys.timer=9999;w.setLoadout({...g.stats,rail:true,siege:true});
 const initialNodes=topology(g.scene);
 for(let round=0;round<QUALIFICATION_ROUNDS;round++){
  clearCombat();replenish();
  if(round%3===0){
   const before=g.cell[0];g.local[0]=HALF+120;step();ensure(g.cell[0]===before+1,'forced origin crossing');rebases++;
  }
  p.set(...g.local);q.copy(g.q);
  // Exact capacity fixture: use real spawn, fire, hit, drop and render methods.
  for(let i=0;i<MAX_ENEMIES;i++){source.set((i%6-2.5)*42,(Math.floor(i/6)-1.5)*34,-160-(i%3)*55).applyQuaternion(q).add(p);const e=a.spawnAt(i%4,source,false,i>=MAX_ENEMIES-MAX_ALLIES?AEGIS:CORSAIR);ensure(e,'fighter spawn');e.cd=999;}
  ensure(a.count===MAX_ENEMIES&&a.allyCount===MAX_ALLIES&&!a.spawnAt(0,p),'fighter pool saturation');
  for(let i=0;i<MAX_NEUTRALS;i++)ensure(a.spawnAt(0,source.set(i*40-60,80,-280).applyQuaternion(q).add(p),true),'neutral spawn');
  target.set(0,120,-800).applyQuaternion(q).add(p);
  for(let i=0;i<MAX_HOSTILE_SHOTS;i++)ensure(a.fireBolt(source.set((i%12-5.5)*12,65,-250).applyQuaternion(q).add(p),target,9,i%4===0),'bolt spawn');
  ensure(!a.fireBolt(source,target,9),'bolt overflow');
  for(let i=0;i<128;i++){const type=i%4===0?0:1;w.secondary=['missile','missile','rail','siege'][i%4];w.cool[type]=0;w.fire(type,p,q,0);}
  const fired=w.shots;w.cool[0]=0;w.fire(0,p,q,0);ensure(w.activeCount===128&&w.shots===fired,'player projectile saturation');
  v.shield=8;a.damage(12,{kind:'QUALIFICATION',zone:'PORT',direction:[-1,0,0]});
  ensure(v.shield===0&&v.hull===v.maxHull-4,'shield overflow');
  for(const e of a.enemies)if(e.active)a.hit(e,1,w,e.faction!==AEGIS,e.p,'pulse');
  frame();
  const previousScore=w.score,expected=a.enemies.reduce((n,e)=>n+(e.active&&e.faction!==AEGIS?CLASSES[e.kind].score:0),0),previousKills=a.kills,previousFaction=a.factionKills;
  for(const e of a.enemies)if(e.active){const credit=e.faction!==AEGIS;ensure(a.hit(e,999,w,credit,e.p,['pulse','missile','rail','siege'][e.kind]),'lethal hit');ensure(!a.hit(e,999,w,credit,e.p),'duplicate kill');kills++;}
  ensure(w.score===previousScore+expected&&a.kills===previousKills+MAX_ENEMIES-MAX_ALLIES&&a.factionKills===previousFaction+MAX_ALLIES,'kill ownership');
  ensure(r.activeCount===MAX_FIGHTER_WRECKS&&r.sequenceCount===MAX_FIGHTER_SEQUENCES,'wreck pool saturation');
  for(let i=0;i<MAX_PICKUPS+2;i++)a.drop(target,1);
  ensure(a.pickupCount===MAX_PICKUPS&&!a.drop(target,1),'pickup saturation');
  frame();
  for(let i=0;i<STEPS_PER_ROUND;i++){step();if(i%20===19)frame();}
  memory.push({round:round+1,geometries:g.renderer.info.memory.geometries,textures:g.renderer.info.memory.textures,nodes:topology(g.scene)});
  ensure(memory.at(-1).nodes===initialNodes,'scene topology grew');
 }
 // Expire cosmetic state independently, without wall-clock waiting or awarding rewards.
 clearCombat();fx.motion=false;fx.fighterWrecks.step(8,fx,p);fx.destruction.step(5);fx.destruction.render();
 ensure(r.activeCount===0&&r.sequenceCount===0&&fx.destruction.fragmentCount===0&&fx.destruction.explosionCount===0,'wreck cleanup');
 const warm=memory.slice(0,4),later=memory.slice(4),max=(rows,key)=>Math.max(...rows.map(x=>x[key]));
 const geometryLimit=max(warm,'geometries')+Math.max(24,Math.ceil(max(warm,'geometries')*.15)),textureLimit=max(warm,'textures')+Math.max(4,Math.ceil(max(warm,'textures')*.10));
 ensure(max(later,'geometries')<=geometryLimit&&max(later,'textures')<=textureLimit,'renderer resource growth after warmup');
 g.clock.acc=.05;g.pause();ensure(!g.active&&!g.input.enabled&&g.clock.acc===0,'pause lifecycle');
 return {passed:true,rounds:QUALIFICATION_ROUNDS,steps,frames,simulatedSeconds:steps/60,forcedRebases:rebases,scriptedKills:kills,peaks,limits,sceneNodes:initialNodes,memory,geometryLimit,textureLimit,peakDrawCalls:drawCalls,peakTriangles:triangles,cleanup:true,pause:true,scope:'scripted synthetic capacity fixture; not FPS, physical GPU, two-hour soak or actual extension install'};
}
