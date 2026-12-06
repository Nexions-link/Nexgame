import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createNaracheHearth,paintNaracheHearthGround} from '../narache-hearth-art.js';

test('Narache hearth uses two opaque meshes, without maps, lights or shadows',()=>{
 const {hearth,flame}=createNaracheHearth(THREE);
 const [bed,fire]=hearth.children;
 assert.equal(hearth.children.length,2);
 assert.equal(fire,flame);
 for(const mesh of [bed,fire]){
  assert.ok(mesh.isMesh);
  assert.equal(mesh.castShadow,false);
  assert.equal(mesh.material.transparent,false);
  assert.equal(mesh.material.map,null);
  assert.equal(mesh.material.vertexColors,true);
  const a=mesh.geometry.attributes;
  assert.equal(a.position.count,a.color.count);
  assert.ok(a.position.array.every(Number.isFinite));
  assert.ok(a.color.array.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 }
 const preCookwareTriangles=1310;
 assert.ok((bed.geometry.index.count+fire.geometry.attributes.position.count)/3<=preCookwareTriangles);
});

test('hearth keeps a compact cooking footprint and has no degenerate flame or invalid normals',()=>{
 const {hearth,flame}=createNaracheHearth(THREE);
 const [bed]=hearth.children;
 hearth.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(hearth);
 assert.ok(b.min.x>=-2.05&&b.max.x<=2.05&&b.min.z>=-2.05&&b.max.z<=2.05);
 assert.ok(b.max.y>3&&b.max.y<3.25);
 flame.geometry.computeBoundingBox();
 assert.ok(flame.geometry.boundingBox.max.y>1.3&&flame.geometry.boundingBox.max.y<1.7);
 assert.equal(bed.geometry.attributes.normal.count,bed.geometry.attributes.position.count);
 assert.ok(bed.geometry.attributes.normal.array.every(Number.isFinite));
 const positions=flame.geometry.attributes.position;
 const p=new THREE.Vector3(),q=p.clone(),r=p.clone();
 for(let i=0;i<positions.count;i+=3){
  p.fromBufferAttribute(positions,i);q.fromBufferAttribute(positions,i+1);r.fromBufferAttribute(positions,i+2);
  assert.ok(q.sub(p).cross(r.sub(p)).lengthSq()>1e-10);
 }
});

test('ash is deterministic, bounded and preserves opacity and areas outside the hearth',()=>{
 const source=[146,158,105,255];
 const center=paintNaracheHearthGround(-6,7,source);
 assert.deepEqual(center,paintNaracheHearthGround(-6,7,source));
 assert.equal(center[3],255);
 assert.ok(center[1]<source[1]&&center[0]>center[1]);
 assert.equal(paintNaracheHearthGround(-2,7,source),source);
 assert.equal(paintNaracheHearthGround(30,26,source),source);
 assert.deepEqual(source,[146,158,105,255]);
});
