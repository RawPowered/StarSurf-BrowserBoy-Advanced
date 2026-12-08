// All fighter factions share the original finite combat pools.
export const CORSAIR='corsair',AEGIS='aegis',CIVILIAN='civilian';
export const MAX_ALLIES=6,ESCORTS_PER_CAPITAL=2;
export const opposed=(a,b)=>(a===CORSAIR&&b===AEGIS)||(a===AEGIS&&b===CORSAIR);
export const playerHostile=f=>f===CORSAIR;
export function nearestOpponent(source,candidates,range=850){let best=null,dist=range*range;for(const e of candidates){if(!e.active||e===source||!opposed(source.faction,e.faction))continue;const d=source.p.distanceToSquared(e.p);if(d<dist){dist=d;best=e;}}return best;}
export function escortOffset(slot,age){const a=age*.25+(slot%2)*Math.PI;return [Math.cos(a)*180,slot%2?65:-65,Math.sin(a)*160];}

// Solve |relativePosition + targetVelocity*t| = projectileSpeed*t.
export function interceptTime(relative,velocity,speed=440,maxTime=1.2){const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);const a=dot(velocity,velocity)-speed*speed,b=2*dot(relative,velocity),c=dot(relative,relative);let t;if(Math.abs(a)<1e-8)t=Math.abs(b)<1e-8?0:-c/b;else{const disc=b*b-4*a*c;if(disc<0)return 0;const q=Math.sqrt(disc),roots=[(-b-q)/(2*a),(-b+q)/(2*a)].filter(x=>x>0);t=roots.length?Math.min(...roots):0;}return Math.max(0,Math.min(maxTime,t));}
