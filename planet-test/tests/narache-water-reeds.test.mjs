import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installDom} from './harness.mjs';
import {createStartZone,LAKE,LAKE_SURFACE,lakeRadius,localToNormal,normalToLocal,naracheNorthWaterReeds,startHeightAt} from '../start-zone.js';
import {fishingShore} from '../fishing-shore.js';
import {FISHING_SPOTS} from '../fishing-data.js';

test('cattail markers root in shallow visible water next to the high-carp shore, not on casting seats',()=>{
 const plants=naracheNorthWaterReeds();
 assert.equal(plants.length,13);
 for(const {x,z,h} of plants){
  const depth=LAKE_SURFACE-startHeightAt(x,z);
  assert.ok(depth>.045&&depth<.7);
  assert.ok(h*.97-depth>.62);
  assert.ok(lakeRadius(x,z)<.94);
  assert.equal(fishingShore(x,z),null);
  const shore=Array.from({length:11},(_,i)=>1+i*.012)
   .map(r=>fishingShore(LAKE.x+(x-LAKE.x)*r/lakeRadius(x,z),LAKE.z+(z-LAKE.z)*r/lakeRadius(x,z)))
   .find(Boolean);
  assert.equal(shore?.carpWeight,30);
 }
 assert.deepEqual(FISHING_SPOTS.map(({x,z})=>fishingShore(x,z)?.carpWeight),[17,30]);
 const xValues=plants.map(p=>p.x).sort((a,b)=>a-b);
 assert.ok(xValues.slice(1).filter((x,i)=>x-xValues[i]>1.8).length>=3);
});

test('one textureless reed batch keeps the submerged clusters in economy mode and across a radius rebuild',()=>{
 installDom();
 const scene=new THREE.Scene();let radius=261;
 const heightAt=n=>{const {x,z}=normalToLocal(n,radius);return startHeightAt(x,z);};
 const zone=createStartZone(THREE,scene,()=>radius,heightAt,{artRemaster:true});
 const batch=scene.getObjectByName('narache-lake-reeds'),plants=naracheNorthWaterReeds(),m=new THREE.Matrix4();
 assert.ok(batch?.isInstancedMesh);
 assert.equal(batch.material.map,null);
 assert.equal(batch.material.transparent,false);
 assert.equal(batch.castShadow,false);
 const total=batch.count;
 for(const r of [261,170,510]){
  radius=r;zone.rebuild();zone.setGraphics({detail:.15,reeds:.45,shimmer:.10,shadows:false});
  assert.equal(batch.count,Math.floor(total*.45));
  assert.ok(batch.count>=plants.length);
  for(const [i,{x,z,h}] of plants.entries()){
   batch.getMatrixAt(i,m);
   const p=new THREE.Vector3().setFromMatrixPosition(m);
   const expected=localToNormal(x,z,r).multiplyScalar(r+startHeightAt(x,z)+h/2);
   assert.ok(p.distanceTo(expected)<.00004);
  }
 }
});
