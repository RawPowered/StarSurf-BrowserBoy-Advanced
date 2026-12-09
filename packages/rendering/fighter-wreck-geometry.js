import * as T from '../../vendor/three.module.min.js';
import {mergeGeometries} from '../../vendor/utils/BufferGeometryUtils.js';
import {PART_ORDER} from './destruction-rules.js';
// Preserve intact original primitives, once each; no clipped triangles.
// The live model retains its original six material batches.
export function buildWreckParts(regions,materials){
 const parts=[],color=new T.Color(),soot=new T.Color(0x35404b);
 for(const name of PART_ORDER){const entries=regions.get(name);if(!entries?.length)continue;
  const copies=entries.map(({geometry,material})=>{
   const g=geometry.clone(),count=g.attributes.position.count,colors=new Float32Array(count*3);
   color.copy(materials[material].color).lerp(soot,material===4?.12:.24);
   for(let i=0;i<count;i++){colors[i*3]=color.r;colors[i*3+1]=color.g;colors[i*3+2]=color.b;}
   g.setAttribute('color',new T.BufferAttribute(colors,3));return g;
  });
  const geometry=mergeGeometries(copies,false);for(const g of copies)g.dispose();if(!geometry)throw Error('Wreck component batch failed: '+name);
  geometry.computeBoundingBox();const center=geometry.boundingBox.getCenter(new T.Vector3());
  geometry.translate(-center.x,-center.y,-center.z);geometry.computeBoundingBox();geometry.computeBoundingSphere();
  parts.push({name,geometry,center});
 }
 return parts;
}
