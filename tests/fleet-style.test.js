import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetIndex,FLEET_MODEL_COUNT,MAX_FLEET_BATCHES,MAX_FLEET_TRIANGLES} from '../packages/rendering/fleet-style.js';
test('faction model lookup preserves legacy class order and selects four distinct Aegis hulls',()=>{
 const corsair=[0,1,2,3].map(k=>fleetIndex(k,'corsair')),aegis=[0,1,2,3].map(k=>fleetIndex(k,'aegis'));
 assert.deepEqual(corsair,[0,1,2,4]);assert.deepEqual(aegis,[5,6,7,8]);assert.equal(new Set([...corsair,...aegis,fleetIndex(0,'civilian',true)]).size,FLEET_MODEL_COUNT);
});
test('civilian overrides faction; invalid class falls back without expanding model pool',()=>{
 for(const f of ['corsair','aegis','civilian'])assert.equal(fleetIndex(99,f,true),3);
 for(const k of [-1,4,NaN,null,1.5]){assert.equal(fleetIndex(k,'corsair'),0);assert.equal(fleetIndex(k,'aegis'),5);}
 assert.equal(MAX_FLEET_BATCHES,6);assert.equal(MAX_FLEET_TRIANGLES,16000);
});
