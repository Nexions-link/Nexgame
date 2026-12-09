import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createNaracheTent} from '../narache-tent-art.js';
import {canWalkCamp} from '../sphere-physics.js';
import {readFileSync} from 'node:fs';

test('four tailored shelters use two batches and the existing hide map, with bounded geometry',()=>{
 const map=new THREE.Texture(),sizes=[4.2,3.8,3.4,3];
 const palettes=new Set();
 for(const [i,r] of sizes.entries()){
  const {canvas,frame}=createNaracheTent(THREE,r,map,i);
  assert.equal(canvas.material.map,map);
  assert.equal(frame.material.map,null);
  assert.equal(canvas.material.transparent,false);
  assert.equal(frame.material.transparent,false);
  assert.equal(canvas.geometry.index.count/3,210);
  assert.ok(frame.geometry.index.count/3<=252);
  for(const g of [canvas.geometry,frame.geometry]){
   assert.ok(g.attributes.position.array.every(Number.isFinite));
   assert.ok(g.attributes.normal.array.every(Number.isFinite));
   assert.ok(g.boundingBox.min.y>=0&&g.boundingBox.max.y<1.61*r);
   assert.ok(g.boundingBox.min.x>=-1.05*r&&g.boundingBox.max.x<=1.05*r);
   assert.ok(g.boundingBox.min.z>=-1.05*r&&g.boundingBox.max.z<=1.05*r);
  }
  palettes.add(frame.geometry.attributes.color.array.join(','));
 }
 assert.equal(palettes.size,4);
});

test('from the front there is a cutout in the hide and a recessed non-black vestibule',()=>{
 const r=4.2,{canvas,frame}=createNaracheTent(THREE,r,new THREE.Texture());
 const front=y=>new THREE.Raycaster(new THREE.Vector3(0,y*r,2*r),new THREE.Vector3(0,0,-1),0,3*r);
 const opening=front(.29);
 const rimHit=opening.intersectObject(canvas)[0];
 assert.ok(!rimHit||rimHit.point.z<0,'no cloth in front of actual opening');
 const pocket=opening.intersectObject(frame)[0];
 assert.ok(pocket&&pocket.point.z/r>.51&&pocket.point.z/r<.74);
 assert.ok(front(1.09).intersectObject(canvas).some(h=>h.point.z>0),'hide closes above the doorway');
});

test('the art is gated to the playable start zone and the original tent footprints stay blocked',()=>{
 for(const [x,z,r] of [[11,-7,4.2],[-15,12,3.8],[13,16,3.4],[-23,-15,3]]){
  assert.equal(canWalkCamp(x,z),false);
  assert.equal(canWalkCamp(x+r*.60,z),false);
 }
 const source=readFileSync(new URL('../start-zone.js',import.meta.url),'utf8');
 assert.match(source,/if\(artRemaster\)\{\s*const \{canvas,frame\}=createNaracheTent\(/);
 assert.match(source,/shadowCasters.push\(canvas\);return;/);
 assert.match(source,/villageVisuals.addTent\(g,r\)/);
});
