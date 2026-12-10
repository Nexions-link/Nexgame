import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FOREST_GATE_CLIFFS,createForestGateCliff,createForestGateStoneBatch}
 from '../forest-gate-stone.js';
import {NARACHE_VALLEY_WALLS,createNaracheValleyWall} from '../narache-valley-art.js';
import {NARACHE_LAKE_BLUFFS,createNaracheLakeBluff} from '../narache-lake-bluffs.js';
import {createValleyStoneGeometry} from '../valley-stone-sculpt.js';
import {VALLEY_MESAS} from '../planet-landmarks.js';

test('lake bluffs have closed asymmetric tops within the original mesa envelopes',()=>{
 const rays=new THREE.Raycaster(),o=new THREE.Vector3(),v=new THREE.Vector3(),tested=[];
 assert.deepEqual(NARACHE_LAKE_BLUFFS,[0,1,2]);
 assert.throws(()=>createNaracheLakeBluff(THREE,6,18),RangeError);
 for(const id of NARACHE_LAKE_BLUFFS){
  const h=VALLEY_MESAS[id].height,g=createNaracheLakeBluff(THREE,id,h);
  const ceiling=.5+1.65/h;
  g.computeBoundingBox();
  assert.equal(g.boundingBox.min.y,-.5);
  assert.ok(Math.abs(g.boundingBox.max.y-ceiling)<1e-6);
  assert.ok(g.attributes.color.array.every(c=>Number.isFinite(c)&&c>=0&&c<=1));
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  for(let y=-.495;y<.34;y+=.027)for(let s=0;s<96;s++){
   const a=s/96*2*Math.PI;
   rays.set(o.set(0,y,0),v.set(Math.sin(a),0,Math.cos(a)));
   const hit=rays.intersectObject(mesh)[0];
   assert.ok(hit&&hit.distance>=.85&&hit.distance<=1,JSON.stringify({id,y,s,hit:hit?.distance}));
  }
  for(const [x,z] of [[0,0],[.5,.4],[0,-.8]]){
   rays.set(o.set(x,1,z),v.set(0,-1,0));
   assert.ok(rays.intersectObject(mesh).some(hit=>hit.point.y>.35),'closed summit');
  }
  tested.push(g.attributes.position.array);
 }
 assert.notDeepEqual(tested[0],tested[1]);
 assert.notDeepEqual(tested[2],tested[1]);
});

test('three bluffs share the opaque wall batch without changing its other surfaces',()=>{
 const rock=()=>new THREE.MeshStandardMaterial({color:'#9b8063',vertexColors:true});
 const positions=g=>g.attributes.position.count;
 const prevWalls=new Map(NARACHE_VALLEY_WALLS.map(id=>[id,createNaracheValleyWall(THREE,id)]));
 const walls=new Map(prevWalls);
 for(const id of NARACHE_LAKE_BLUFFS)walls.set(id,createNaracheLakeBluff(THREE,id,VALLEY_MESAS[id].height));
 const before=createForestGateStoneBatch(THREE,rock(),VALLEY_MESAS.length,prevWalls);
 const after=createForestGateStoneBatch(THREE,rock(),VALLEY_MESAS.length,walls);
 assert.equal(after.mesh.material.map,null);
 assert.equal(after.mesh.material.transparent,false);
 assert.equal(after.mesh.castShadow,false);
 const removedTops=3*(['cap','grass'].reduce((n,k)=>n+createValleyStoneGeometry(THREE,k).index.count,0));
 const delta=(after.mesh.geometry.index.count-before.mesh.geometry.index.count-removedTops)/3;
 assert.ok(delta>0&&delta<1400,delta);
 let prev=0,next=0;
 for(const [id,m] of VALLEY_MESAS.entries()){
  const matrix=new THREE.Matrix4().makeRotationY(m.spin).scale(new THREE.Vector3(m.radius,m.height,m.radius));
  matrix.setPosition(m.x,m.height/2-2,m.z);
  before.setMatrixAt(id,matrix);after.setMatrixAt(id,matrix);
  const original=prevWalls.get(id)??(FOREST_GATE_CLIFFS.includes(id)
   ?createForestGateCliff(THREE,id):createValleyStoneGeometry(THREE,'base'));
  const n=positions(original),count=walls.has(id)?positions(walls.get(id)):n;
  if(!NARACHE_LAKE_BLUFFS.includes(id))for(const k of ['position','normal','color']){
   const a=before.mesh.geometry.attributes[k].array,b=after.mesh.geometry.attributes[k].array;
   assert.deepEqual(a.slice(prev*3,(prev+n)*3),b.slice(next*3,(next+count)*3),`${id} ${k}`);
  }
  prev+=n;next+=count;
 }
 after.update();
 assert.ok(Number.isFinite(after.mesh.geometry.boundingSphere.radius));
});
