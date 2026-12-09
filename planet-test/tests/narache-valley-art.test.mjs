import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FOREST_GATE_CLIFFS,createForestGateCliff,createForestGateStoneBatch}
 from '../forest-gate-stone.js';
import {NARACHE_VALLEY_WALLS,createNaracheValleyWall} from '../narache-valley-art.js';
import {createValleyStoneGeometry} from '../valley-stone-sculpt.js';
import {VALLEY_MESAS} from '../planet-landmarks.js';

test('south-road cliffs are distinct, bounded and do not intersect the .85 collision rim',()=>{
 assert.deepEqual(NARACHE_VALLEY_WALLS,[9,10,11]);
 const rays=new THREE.Raycaster(),o=new THREE.Vector3(),v=new THREE.Vector3();
 const geometries=NARACHE_VALLEY_WALLS.map(id=>createNaracheValleyWall(THREE,id));
 assert.throws(()=>createNaracheValleyWall(THREE,FOREST_GATE_CLIFFS[0]),RangeError);
 for(const [i,g] of geometries.entries()){
  assert.equal(g.index.count/3,480);
  assert.notDeepEqual(g.attributes.position.array,geometries[(i+1)%3].attributes.position.array);
  const a=g.attributes.color.array;
  assert.ok(a.every(c=>Number.isFinite(c)&&c>=0&&c<=1));
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  g.computeBoundingBox();
  assert.equal(g.boundingBox.min.y,-.5);
  assert.equal(g.boundingBox.max.y,.5);
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  for(let y=-.495;y<.5;y+=.024)for(let spoke=0;spoke<96;spoke++){
   const a=spoke/96*2*Math.PI;
   o.set(0,y,0);v.set(Math.sin(a),0,Math.cos(a));rays.set(o,v);
   const hit=rays.intersectObject(mesh)[0];
   assert.ok(hit&&hit.distance>=.85&&hit.distance<=1,JSON.stringify({i,y,spoke,hit:hit?.distance}));
  }
 }
});

test('one opaque body draw preserves every previously existing non-target surface exactly',()=>{
 const material=()=>new THREE.MeshStandardMaterial({color:'#9b8063',vertexColors:true});
 const old=createValleyStoneGeometry(THREE,'base').attributes.position.count;
 const gate=createForestGateCliff(THREE,6).attributes.position.count;
 const extras=new Map(NARACHE_VALLEY_WALLS.map(id=>[id,createNaracheValleyWall(THREE,id)]));
 const prev=createForestGateStoneBatch(THREE,material(),VALLEY_MESAS.length);
 const next=createForestGateStoneBatch(THREE,material(),VALLEY_MESAS.length,extras);
 assert.ok(next.mesh.isMesh&&!next.mesh.isInstancedMesh);
 assert.equal(next.mesh.material.map,null);
 assert.equal(next.mesh.geometry.index.count-prev.mesh.geometry.index.count,1344*3);
 const mat=new THREE.Matrix4(),axis=new THREE.Vector3(0,1,0),q=new THREE.Quaternion();
 let iPrev=0,iNext=0;
 for(const [i,m] of VALLEY_MESAS.entries()){
  mat.compose(new THREE.Vector3(m.x,m.height/2-2,m.z),q.setFromAxisAngle(axis,m.spin),new THREE.Vector3(m.radius,m.height,m.radius));
  prev.setMatrixAt(i,mat);next.setMatrixAt(i,mat);
  const n=FOREST_GATE_CLIFFS.includes(i)?gate:old;
  const delta=extras.get(i)?.attributes.position.count??n;
  if(!extras.has(i)){
   for(const name of ['position','normal','color']){
    const a=prev.mesh.geometry.attributes[name].array,b=next.mesh.geometry.attributes[name].array;
    assert.deepEqual(a.slice(iPrev*3,(iPrev+n)*3),b.slice(iNext*3,(iNext+n)*3),`${i} ${name}`);
   }
  }
  iPrev+=n;iNext+=delta;
 }
 prev.update();next.update();
 assert.ok(Number.isFinite(next.mesh.geometry.boundingSphere.radius));
});
