import {clamp} from '../engine/core.js';
// Keep the existing threat cap and wave composition; pace reinforcements using health and local contact density.
export function reinforcementDelay(hostiles,hullRatio,allies){return hullRatio<.35?12:hostiles===0?2.8:clamp(7.5+hostiles*.28-allies*.30,6,11);}
export function patrolDelay(hostiles,allies,hullRatio){return clamp(16-hostiles*.45+allies*1.0-(hullRatio<.4?4:0),7,19);}
export function combatPhase(kind,distance,breakTime){if(kind===3)return 'STANDOFF';if(breakTime>0)return 'BREAK AWAY';return distance>180?'ATTACK RUN':distance<105?'BREAK AWAY':'DOGFIGHT';}
export function attackVector(kind,distance,breakTime){const phase=combatPhase(kind,distance,breakTime);return {phase,seek:phase==='BREAK AWAY'?-.78:phase==='ATTACK RUN'?1:phase==='STANDOFF'?(distance>390?1:distance<270?-.65:.18):.30,flank:phase==='BREAK AWAY'?.92:phase==='ATTACK RUN'?.18:phase==='STANDOFF'?.46:.74};}
