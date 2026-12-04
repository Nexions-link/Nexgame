import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createSphericalMeadow,meadowGrassBladeData} from '../sphere-meadow.js';

test('live Narache grass has six distinct bent blades with consistent smooth normals',()=>{
 const old=meadowGrassBladeData({r2:true}),next=meadowGrassBladeData({r2:true,artRemaster:true});
 assert.equal(next.bladeCount,6);
 assert.equal(next.positions.length,old.positions.length);
 assert.equal(next.colors.length,old.colors.length);
 assert.equal(next.normals.length,next.positions.length);
 assert.notDeepEqual(next.positions,old.positions);
 assert.deepEqual(next,meadowGrassBladeData({r2:true,artRemaster:true}));
 const heights=[];
 for(let b=0;b<next.bladeCount;b++){
  const start=b*27;
  const vec=(field,k)=>new THREE.Vector3().fromArray(next[field+'s'],start+k*3);
  assert.deepEqual(vec('position',1),vec('position',4));
  assert.deepEqual(vec('normal',1),vec('normal',4));
  assert.deepEqual(vec('normal',4),vec('normal',6));
  heights.push(vec('position',7).y);
  for(let f=0;f<3;f++){
   const k=f*3,p=vec('position',k);
   const cp=vec('position',k+1).sub(p).cross(vec('position',k+2).sub(p));
   assert.ok(cp.length()>.005,'no degenerate shade faces');
   for(let j=k;j<k+3;j++){
    const n=vec('normal',j),q=vec('position',j);
    assert.ok(Math.abs(n.length()-1)<1e-10);
    assert.ok(n.dot(cp)>0,'custom smooth normal follows face winding');
    assert.ok(q.y>=0&&q.y<=.72&&Math.hypot(q.x,q.z)<.64);
   }
  }
 }
 assert.equal(new Set(heights).size,6);
 assert.deepEqual(meadowGrassBladeData({artRemaster:true}),meadowGrassBladeData(),'the old vegetation toggle still selects the native fallback');
 assert.equal(meadowGrassBladeData().normals,undefined,'portal still uses original geometry and shading');
});

test('Narache keeps the previous visible meadow anchors, batches and geometry buffers',()=>{
 const make=(artRemaster)=>{
  const scene=new THREE.Scene();
  const result=createSphericalMeadow(THREE,{scene,getRadius:()=>87,
   toNormal:(x,z,r)=>new THREE.Vector3(x,z,r).normalize(),heightAt:()=>0,
   accept:(x,z)=>Math.abs(x+z*.3)>2,r2Vegetation:true,artRemaster});
  result.applyDensity({grass:.68,flowers:.7,shrubs:.65,pebbles:.6});
  return {scene,result};
 };
 const old=make(false),next=make(true);
 assert.deepEqual(next.result.counts,old.result.counts);
 assert.equal(next.scene.children.length,old.scene.children.length);
 // Old live art used R2 geometry with 1.14× render size; extract
 // parent positions separately to confirm the art is not redistributing anchors.
 const a=old.scene.getObjectByName('NaracheMeadowGrass');
 const b=next.scene.getObjectByName('NaracheMeadowGrass');
 assert.equal(a.count,b.count);
 assert.equal(a.material.type,b.material.type);
 assert.equal(a.material.map,b.material.map);
 assert.equal(a.castShadow,b.castShadow);
 assert.equal(a.receiveShadow,b.receiveShadow);
 for(const key of ['position','normal','color'])
  assert.equal(a.geometry.getAttribute(key).array.byteLength,b.geometry.getAttribute(key).array.byteLength);
 for(let i=0;i<a.count;i++){
  const left=a.instanceMatrix.array.subarray(i*16+12,i*16+15);
  const right=b.instanceMatrix.array.subarray(i*16+12,i*16+15);
  assert.deepEqual(right,left);
 }
 assert.equal(b.geometry.attributes.position.count/3,18);
});
