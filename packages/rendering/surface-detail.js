// Deterministic appearance-only metadata. Physics and rewards remain separate.
export const ROCK_STYLES=Object.freeze([
 {name:'CARBONACEOUS',scale:[.92,.90,1.12],tint:[.56,.66,.78]},
 {name:'SILICATE',scale:[1,.68,1.12],tint:[.97,.89,.75]},
 {name:'IRON-RICH',scale:[.76,1.10,.96],tint:[.91,.97,1.12]},
 {name:'OXIDIZED',scale:[1.10,.78,.84],tint:[1.15,.70,.48]},
 {name:'BASALTIC',scale:[.68,.92,1.12],tint:[.73,.79,.84]}
].map(s=>Object.freeze({...s,scale:Object.freeze(s.scale),tint:Object.freeze(s.tint)})));
export const BASE_STYLE=Object.freeze({name:'SILICATE',scale:Object.freeze([1,.78,1.12]),tint:Object.freeze([1,.96,.92])});
export function rockStyle(id){let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);return ROCK_STYLES[(h>>>0)%ROCK_STYLES.length];}
export function appearanceFor(rock){return rock.appearance??(/\/\d+$/.test(String(rock.id))&&!/^0:0:0\/[0-3]$/.test(rock.id)?rockStyle(rock.id):BASE_STYLE);}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Add interior-only microrelief to rind triangles; preserve original boundary
// vertices and leave fracture faces planar. The convex physics proxy is unchanged.
export function surfaceTriangles(face){const out=[],a=face.vertices[0];for(let i=1;i<face.vertices.length-1;i++){const b=face.vertices[i],c=face.vertices[i+1];if(face.inside){out.push([a,b,c]);continue;}const n=cross(sub(b,a),sub(c,a)),len=Math.hypot(...n);if(len<1e-10){out.push([a,b,c]);continue;}const mid=a.map((v,j)=>(v+b[j]+c[j])/3),edge=Math.min(Math.hypot(...sub(a,b)),Math.hypot(...sub(b,c)),Math.hypot(...sub(c,a)));const inset=Math.min(.018,edge*.07)*(.4+.6*Math.abs(Math.sin(mid[0]*37+mid[1]*19+mid[2]*29)));const p=mid.map((v,j)=>v-n[j]/len*inset);out.push([a,b,p],[b,c,p],[c,a,p]);}return out;}
export const PLANET_PALETTES=Object.freeze([
 Object.freeze(['#6e5037','#b6a282','#e7d4ad']),
 Object.freeze(['#143958','#627746','#c8bd96']),
 Object.freeze(['#443b36','#927762','#d9b896'])
]);
export function planetPalette(kind,seed){if(kind===0&&seed>.55)return ['#304d6b','#83adbf','#d0d9c8'];if(kind===1&&seed>.78)return ['#193f62','#8b7745','#d9cbad'];if(kind===2&&seed<.45)return ['#303b49','#777f8a','#bcb9ac'];return PLANET_PALETTES[kind]??PLANET_PALETTES[2];}
