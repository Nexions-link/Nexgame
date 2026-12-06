import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createExpeditionLandmarkArt,expeditionLandmarkData} from '../expedition-landmark-art.js';
import {EXPEDITION_SITES} from '../expedition-quest.js';

test('forest quest has three readable sculptures instead of identical pillars',()=>{
 const oldTriangles=28+36+36;
 const shapes=EXPEDITION_SITES.map(site=>createExpeditionLandmarkArt(THREE,site.index));
 assert.equal(new Set(shapes.map(x=>x.name)).size,3);
 let budget=0;
 for(const mesh of shapes){
  assert.ok(mesh.isMesh);assert.equal(mesh.children.length,0);
  assert.equal(mesh.material.map,null);assert.equal(mesh.material.transparent,false);
  const a=mesh.geometry.attributes;
  assert.equal(a.position.count,a.color.count);
  assert.equal(a.position.count%3,0);
  assert.ok(a.position.array.every(Number.isFinite));
  assert.ok(a.color.array.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
  assert.ok(a.normal.array.every(Number.isFinite));
  mesh.geometry.computeBoundingBox();
  assert.ok(mesh.geometry.boundingBox.min.y<-.15);
  assert.ok(mesh.geometry.boundingBox.max.y<4.2,'original marker still clears its silhouette');
  assert.ok(a.position.count/3<=oldTriangles);budget+=a.position.count/3;
 }
 assert.ok(budget<3*oldTriangles);
 const [stone,roots,watch]=shapes.map(x=>x.geometry.boundingBox.getSize(new THREE.Vector3()));
 assert.ok(stone.y>stone.x&&roots.z>roots.y&&watch.y>watch.z);
 assert.notDeepEqual(expeditionLandmarkData(0),expeditionLandmarkData(2));
 assert.throws(()=>expeditionLandmarkData(3),/Unknown/);
});

test('same quest entity, original placement and state gate',()=>{
 const src=readFileSync(new URL('../offline-rpg.js',import.meta.url),'utf8');
 assert.match(src,/EXPEDITION_SITES\.map\(site=>/);
 assert.match(src,/root\.add\(createExpeditionLandmarkArt\(THREE,site\.index\)\)/);
 assert.match(src,/x:site\.x,z:site\.z,root,radius:1\.1,yaw:\.1/);
 assert.match(src,/site\.root\.visible=q\.stage>=1&&q\.stage<4&&!q\.visited\[site\.index\]/);
});
