import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FOREST_GATE_CLIFFS,createForestGateCliff,createForestGateStoneBatch}
 from '../forest-gate-stone.js';
import {createValleyStoneGeometry} from '../valley-stone-sculpt.js';
import {VALLEY_MESAS} from '../planet-landmarks.js';
import {forestLocalPoint,forestTrailLatitude} from '../whispering-forest.js';
import {forestSunbreakLayout} from '../forest-lighting.js';

test('only the two portal-to-forest mesas get new stone work in the live scene',()=>{
 const entrance=forestLocalPoint(.397,forestTrailLatitude(.397));
 const nearest=VALLEY_MESAS.map(({x,z},i)=>[i,Math.hypot(x-entrance.x,z-entrance.z)])
  .toSorted((a,b)=>a[1]-b[1]).slice(0,2).map(([id])=>id).toSorted((a,b)=>a-b);
 assert.deepEqual(nearest,FOREST_GATE_CLIFFS);
 const sights=FOREST_GATE_CLIFFS.map(id=>createForestGateCliff(THREE,id));
 assert.notDeepEqual(sights[0].attributes.position.array,sights[1].attributes.position.array);
 for(const g of sights){
  const pos=g.attributes.position,color=g.attributes.color,normal=g.attributes.normal;
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  const ray=new THREE.Raycaster(),o=new THREE.Vector3(),dir=new THREE.Vector3();
  assert.ok(g.index.count/3<=720);
  assert.equal(pos.count,normal.count);assert.equal(pos.count,color.count);
  assert.ok(Array.from(color.array).every(v=>Number.isFinite(v)&&v>=0&&v<=1));
  assert.ok(Array.from(normal.array).every(Number.isFinite));
  for(let row=0;row<32;row++)for(let spoke=0;spoke<90;spoke++){
   const a=spoke/90*2*Math.PI;
   o.set(0,-.498+.996*row/31,0);dir.set(Math.sin(a),0,Math.cos(a));ray.set(o,dir);
   const hit=ray.intersectObject(mesh)[0];
   assert.ok(hit&&hit.distance>=.85&&hit.distance<=1,JSON.stringify({row,spoke,hit:hit?.distance}));
  }
 }
});

test('static batch keeps old stone positions, normals and tints on non-target mesas',()=>{
 const m=new THREE.MeshStandardMaterial({color:'#9b8063',vertexColors:true});
 const oldTint=m.color.clone();
 const old=createValleyStoneGeometry(THREE,'base');
 const single=createForestGateCliff(THREE,6).index.count/3;
 const b=createForestGateStoneBatch(THREE,m,VALLEY_MESAS.length);
 const g=b.mesh.geometry,oldCount=old.attributes.position.count;
 assert.ok(b.mesh.isMesh&&!b.mesh.isInstancedMesh);
 assert.equal(g.index.count/3,23*32+2*single);
 assert.equal(m.color.getHex(),0xffffff);
 const transform=new THREE.Matrix4().compose(new THREE.Vector3(22,4,-68),
  new THREE.Quaternion().setFromEuler(new THREE.Euler(.1,2.4,-.54)),new THREE.Vector3(2,7,3));
 b.setMatrixAt(1,transform);b.update();
 const q=new THREE.Vector3(),a=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(transform);
 for(let i=0;i<oldCount;i++){
  a.fromBufferAttribute(old.attributes.position,i).applyMatrix4(transform);
  assert.ok(a.distanceTo(q.fromBufferAttribute(g.attributes.position,oldCount+i))<.00001);
  a.fromBufferAttribute(old.attributes.normal,i).applyNormalMatrix(nm);
  assert.ok(a.distanceTo(q.fromBufferAttribute(g.attributes.normal,oldCount+i))<.00001);
  a.fromBufferAttribute(old.attributes.color,i).multiply(new THREE.Vector3(oldTint.r,oldTint.g,oldTint.b));
  assert.ok(a.distanceTo(q.fromBufferAttribute(g.attributes.color,oldCount+i))<.00001);
 }
});

test('the first two sunbreaks for economy are on open trail just beyond the stone faces',()=>{
 const spots=forestSunbreakLayout();
 assert.equal(spots.length,19);
 for(const [i,p] of spots.slice(0,2).entries()){
  assert.ok(p.lon>.448&&p.lon<.488&&p.trailLight>0);
  const xz=forestLocalPoint(p.lon,p.lat);
  const offset=Math.min(...VALLEY_MESAS.map(v=>Math.hypot(v.x-xz.x,v.z-xz.z)-v.radius));
  assert.ok(offset>p.radius,JSON.stringify({i,offset}));
 }
 assert.ok(spots.slice(2).every(p=>!p.trailLight));
});
