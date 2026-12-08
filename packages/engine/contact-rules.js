import {clamp,segmentSphere} from './core.js';
export const PLAYER_RADIUS=3.8, PLANET_BUFFER=65, PLANET_CAUTION=240;
export function impactZone(x,y,z){const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);return az>=ax&&az>=ay?(z<0?'NOSE':'AFT'):ax>=ay?(x<0?'PORT':'STARBOARD'):(y>0?'DORSAL':'VENTRAL');}
export function impactDamage(kind,closing){if(!Number.isFinite(closing)||closing<18)return 0;const factor=kind==='PLANETARY BOUNDARY'?.95:kind==='SPACECRAFT'||kind==='CAPITAL SHIP'?.65:kind==='SPACE STATION'?.82:kind==='ROCK FRAGMENT'?.36:.56;return Math.min(96,Math.round(Math.pow((closing-18)/100,1.3)*25*factor));}
// Contact with a closed sphere expanded by the player radius. Result normal
// points out of the obstacle. Starting overlaps include separation distance.
export function sphereContact(a,b,c,r){const x=a[0]-c[0],y=a[1]-c[1],z=a[2]-c[2],len=Math.hypot(x,y,z);const t=segmentSphere(...a,...b,...c,r);if(t===null)return null;let n=[x+(b[0]-a[0])*t,y+(b[1]-a[1])*t,z+(b[2]-a[2])*t],l=Math.hypot(...n);if(l<1e-7){n=a.map((v,i)=>v-b[i]);l=Math.hypot(...n);if(l<1e-7){n=[0,1,0];l=1;}}return {t,normal:n.map(v=>v/l),depth:Math.max(0,r-len)};}
// Conservative Minkowski expansion of convex planes. Each support value is
// the ship sphere radius in the object's local plane metric.
export function convexContact(a,b,planes,support){let enter=0,exit=1,enterPlane=-1,nearest=-1,minDepth=Infinity,inside=true;for(let i=0;i<planes.length;i++){const [x,y,z,d]=planes[i],metric=support[i],offset=d+metric.padding,da=x*a[0]+y*a[1]+z*a[2]-offset,db=x*b[0]+y*b[1]+z*b[2]-offset;if(da>1e-7)inside=false;const depth=-da/metric.length;if(depth<minDepth){minDepth=depth;nearest=i;}if(da>1e-7&&db>1e-7)return null;if(da<=1e-7&&db<=1e-7)continue;const t=da/(da-db);if(da>0){if(t>=enter){enter=t;enterPlane=i;}}else exit=Math.min(exit,t);if(enter>exit+1e-8)return null;}if(inside)return {t:0,index:nearest,depth:Math.max(0,minDepth)};return enterPlane<0?null:{t:clamp(enter,0,1),index:enterPlane,depth:0};}
export function steeringScale(speed,precision){return (1.30-.36*clamp(speed/420,0,1))*(precision?.46:1);}
