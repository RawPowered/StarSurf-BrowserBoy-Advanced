// All fighter factions share the original finite combat pools.
export const CORSAIR='corsair',AEGIS='aegis',CIVILIAN='civilian';
export const MAX_ALLIES=6,ESCORTS_PER_CAPITAL=2;
export const opposed=(a,b)=>(a===CORSAIR&&b===AEGIS)||(a===AEGIS&&b===CORSAIR);
export const playerHostile=f=>f===CORSAIR;
export function nearestOpponent(source,candidates,range=850){let best=null,dist=range*range;for(const e of candidates){if(!e.active||e===source||!opposed(source.faction,e.faction))continue;const d=source.p.distanceToSquared(e.p);if(d<dist){dist=d;best=e;}}return best;}
export function escortOffset(slot,age){const a=age*.25+(slot%2)*Math.PI;return [Math.cos(a)*180,slot%2?65:-65,Math.sin(a)*160];}
