// Deterministic visual fracture. Voronoi clipping of a convex polygonal rock.
// A cap is a new fracture face; original hull faces retain the dark rind.
export const FRACTURE_COUNTS=Object.freeze([4,7,12]);
export const FRAGMENT_SLOTS=6;
export const SHIP_FRAGMENT_VARIANTS=3;
export const FRAGMENT_CAP=(FRACTURE_COUNTS.reduce((a,b)=>a+b,0)+SHIP_FRAGMENT_VARIANTS)*FRAGMENT_SLOTS;
export const fractureTier=r=>r<13?0:r<28?1:2;
export const fractureCount=r=>FRACTURE_COUNTS[fractureTier(r)];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const EPS=1e-7;
export function fractureSites(count){return Array.from({length:count},(_,i)=>{const y=1-2*(i+.5)/count,a=i*2.399963229728653,r=Math.sqrt(1-y*y),scale=.44+.09*Math.sin(i*2.4);return [Math.cos(a)*r*scale,y*scale,Math.sin(a)*r*scale];});}
function unique(points){const out=[];for(const p of points)if(!out.some(q=>Math.hypot(...sub(p,q))<EPS*10))out.push(p);return out;}
function clip(faces,n,d){const out=[],cuts=[];for(const face of faces){const vs=face.vertices,next=[];for(let i=0;i<vs.length;i++){const a=vs[i],b=vs[(i+1)%vs.length],da=dot(n,a)-d,db=dot(n,b)-d,ina=da<=EPS,inb=db<=EPS;if(ina)next.push(a);if(ina!==inb){const p=add(a,mul(sub(b,a),da/(da-db)));next.push(p);cuts.push(p);}}const clean=unique(next);if(clean.length>=3)out.push({vertices:clean,inside:face.inside});}
 const cap=unique(cuts);if(cap.length>=3){const center=mul(cap.reduce(add,[0,0,0]),1/cap.length),axis=norm(n),u=norm(cross(Math.abs(axis[1])<.9?[0,1,0]:[1,0,0],axis)),v=cross(axis,u);cap.sort((a,b)=>Math.atan2(dot(sub(a,center),v),dot(sub(a,center),u))-Math.atan2(dot(sub(b,center),v),dot(sub(b,center),u)));out.push({vertices:cap,inside:true});}return out;}
export function partitionRock(sourceFaces,count){const sites=fractureSites(count);return sites.map((site,i)=>{let faces=sourceFaces.map(vertices=>({vertices,inside:false}));for(let j=0;j<sites.length;j++){if(j===i)continue;const n=sub(sites[j],site),d=(dot(sites[j],sites[j])-dot(site,site))*.5;faces=clip(faces,n,d);if(!faces.length)break;}const pts=unique(faces.flatMap(f=>f.vertices)),center=pts.length?mul(pts.reduce(add,[0,0,0]),1/pts.length):site;return {center,faces};});}
export function signedVolume(faces){let sum=0;for(const f of faces){const a=f.vertices[0];for(let j=1;j<f.vertices.length-1;j++)sum+=dot(a,cross(f.vertices[j],f.vertices[j+1]))/6;}return sum;}

// Construct a consistently wound irregular convex hull from seeded directions.
// The same hull is used for intact rocks, detachable cells and hit testing.
export function asteroidHull(){const points=[];const count=46;for(let i=0;i<count;i++){const y=1-2*(i+.5)/count,a=i*2.399963229728653,s=Math.sqrt(1-y*y);const r=.81+.13*Math.sin(i*12.9898)+.075*Math.cos(i*3.81);points.push([Math.cos(a)*s*r,y*r,Math.sin(a)*s*r]);}const faces=[];for(let i=0;i<count-2;i++)for(let j=i+1;j<count-1;j++)for(let k=j+1;k<count;k++){const a=points[i],b=points[j],c=points[k],n=cross(sub(b,a),sub(c,a));if(Math.hypot(...n)<1e-8)continue;let positive=false,negative=false;for(let l=0;l<count;l++){if(l===i||l===j||l===k)continue;const d=dot(n,sub(points[l],a));if(d>1e-8)positive=true;else if(d< -1e-8)negative=true;if(positive&&negative)break;}if(positive&&negative||!positive&&!negative)continue;faces.push(positive?[a,c,b]:[a,b,c]);}return faces;}
export function splitPiece(piece){const pts=unique(piece.faces.flatMap(f=>f.vertices));const extent=[0,1,2].map(i=>Math.max(...pts.map(p=>p[i]))-Math.min(...pts.map(p=>p[i])));const axis=extent.indexOf(Math.max(...extent));const n=[0,0,0];n[axis]=1;const d=piece.center[axis];return [clip(piece.faces,n,d),clip(piece.faces,mul(n,-1),-d)].map(faces=>{const p=unique(faces.flatMap(f=>f.vertices));return {faces,center:mul(p.reduce(add,[0,0,0]),1/p.length)};});}
export function piecePlanes(piece){return piece.faces.map(f=>{const a=f.vertices[0];let n=[0,0,0];for(let i=1;i<f.vertices.length-1;i++){n=cross(sub(f.vertices[i],a),sub(f.vertices[i+1],a));if(Math.hypot(...n)>1e-9)break;}n=norm(n);return [n[0],n[1],n[2],dot(n,sub(a,piece.center))];}).filter(n=>Math.hypot(n[0],n[1],n[2])>.5);}
export function segmentConvex(ax,ay,az,bx,by,bz,planes){let enter=0,exit=1;for(const [x,y,z,d] of planes){const a=x*ax+y*ay+z*az-d,b=x*bx+y*by+z*bz-d;if(a>1e-7&&b>1e-7)return null;if(a<=1e-7&&b<=1e-7)continue;const t=a/(a-b);if(a>0)enter=Math.max(enter,t);else exit=Math.min(exit,t);if(enter>exit+1e-8)return null;}return Math.max(0,enter);}
