import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {NARACHE_HORIZON_CLIFFS,createNaracheHorizonCliff} from '../narache-horizon.js';
import {createForestGateStoneBatch} from '../forest-gate-stone.js';
import {createValleyStoneGeometry} from '../valley-stone-sculpt.js';
import {VALLEY_MESAS} from '../planet-landmarks.js';

test('skyline cliffs have closed independent silhouettes and stay in the landmark envelopes',()=>{
 const cast=new THREE.Raycaster(),o=new THREE.Vector3(),v=new THREE.Vector3();
 assert.deepEqual(NARACHE_HORIZON_CLIFFS,[12,13,14,15,20,21,22]);
 assert.throws(()=>createNaracheHorizonCliff(THREE,2),RangeError);
 const crests=[];
 for(const id of NARACHE_HORIZON_CLIFFS){
  const g=createNaracheHorizonCliff(THREE,id),seen=new Map(),vertices=g.attributes.position;
  g.computeBoundingBox();
  assert.ok(g.boundingBox.min.y>=-.51);
  assert.ok(g.boundingBox.max.y<=.5+1.65/VALLEY_MESAS[id].height);
  assert.ok(g.attributes.color.array.every(c=>Number.isFinite(c)&&c>=0&&c<=1));
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  for(let i=0;i<vertices.count;i++)
   assert.ok(Math.hypot(vertices.getX(i),vertices.getZ(i))<=1.001);
  for(let i=0;i<g.index.count;i+=3){
   const t=[g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2)];
   assert.equal(new Set(t).size,3);
   for(let j=0;j<3;j++){
    const edge=[t[j],t[(j+1)%3]].sort((a,b)=>a-b).join('/');
    seen.set(edge,(seen.get(edge)??0)+1);
   }
  }
  assert.ok([...seen.values()].every(n=>n===2));
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  for(const y of [-.40,-.22,.02,.15,.25])for(let n=0;n<64;n++){
   const a=n*Math.PI/32;cast.set(o.set(0,y,0),v.set(Math.sin(a),0,Math.cos(a)));
   const hit=cast.intersectObject(mesh)[0];
   assert.ok(hit&&hit.distance>=(y<=.15?.85:.78)&&hit.distance<=1,JSON.stringify({id,y,n,hit:hit?.distance}));
  }
  for(const [x,z] of [[0,0],[.4,.15],[-.21,.2]]){
   cast.set(o.set(x,1,z),v.set(0,-1,0));
   assert.ok(cast.intersectObject(mesh)[0]?.point.y>.19);
  }
  crests.push(g.boundingBox.max.y);
 }
 assert.ok(new Set(crests).size>=6);
});

test('seven shoulders use the original batch and add at most 2,100 net triangles',()=>{
 const rock=()=>new THREE.MeshStandardMaterial({color:'#9b8063',vertexColors:true});
 const baseline=createForestGateStoneBatch(THREE,rock(),VALLEY_MESAS.length);
 const geometry=new Map(NARACHE_HORIZON_CLIFFS.map(id=>[id,createNaracheHorizonCliff(THREE,id)]));
 const remaster=createForestGateStoneBatch(THREE,rock(),VALLEY_MESAS.length,geometry);
 const saved=NARACHE_HORIZON_CLIFFS.length*(['cap','grass'].reduce((n,k)=>n+createValleyStoneGeometry(THREE,k).index.count,0));
 const delta=(remaster.mesh.geometry.index.count-baseline.mesh.geometry.index.count-saved)/3;
 assert.ok(delta>0&&delta<=2100,delta);
 assert.ok(!remaster.mesh.material.map&&!remaster.mesh.castShadow&&!remaster.mesh.material.transparent);
});
