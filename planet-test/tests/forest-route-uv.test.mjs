import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {packForestU,packForestV,unpackForestU,unpackForestV,buildPackedForestUV} from '../forest-route-uv.js';
import {buildForestGroundPixels} from '../forest-ground-texture.js';

test('packed UV preserves seam, inverse and round trip on the current sphere grid',()=>{
 for(const [pack,unpack] of [[packForestU,unpackForestU],[packForestV,unpackForestV]]){
  assert.equal(pack(0),0);assert.equal(pack(1),1);
  for(let i=-2;i<1003;i++){
   const v=i/1000;
   assert.ok(Math.abs(unpack(pack(v))-v)<1e-12);
   assert.ok(pack(v+.001)>pack(v));
  }
 }
 const g=new THREE.SphereGeometry(261,180,112);
 const vertices=g.attributes.position.array.slice(),index=g.index.array.slice(),uv=g.attributes.uv.array.slice();
 buildPackedForestUV(THREE,g);
 assert.equal(g.attributes.uv2.count,g.attributes.uv.count);
 assert.deepEqual(vertices,g.attributes.position.array);
 assert.deepEqual(index,g.index.array);
 assert.deepEqual(uv,g.attributes.uv.array);
 assert.ok(packForestU(.398)-packForestU(.320)>.25);
 assert.ok(packForestV(.52)-packForestV(.47)>.19);
});

test('packed globe data reuses the same allocation and opaque original terrain',()=>{
 const old=buildForestGroundPixels(240,112,{art:true});
 const next=buildForestGroundPixels(240,112,{art:true,packed:true});
 assert.equal(old.length,next.length);
 assert.ok(next.every((x,i)=>i%4!==3||x===255));
 assert.notDeepEqual(old,next);
});
