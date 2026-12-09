import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createNaracheTrees,NARACHE_TREE_ANCHORS} from '../narache-tree-art.js';
import {createStartZone,localToNormal,startHeightAt} from '../start-zone.js';
import {graphicsDensity} from '../graphics-quality.js';
import {installDom} from './harness.mjs';

const near=(a,b,tol=4e-5)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
test('river ash uses two closed opaque indexed batches with deterministic geometry',()=>{
 function build(){
  return createNaracheTrees(THREE,{scene:new THREE.Scene(),getRadius:()=>261,
   toNormal:(x,z,R)=>new THREE.Vector3(x,z,R).normalize(),heightAt:()=>0});
 }
 const a=build(),b=build();
 for(const kind of ['stem','crown']){
  const m=a[kind],g=m.geometry;
  assert.ok(m.isInstancedMesh);
  assert.equal(m.count,NARACHE_TREE_ANCHORS.length);
  assert.equal(m.material.map,null);
  assert.equal(m.material.transparent,false);
  assert.equal(m.material.vertexColors,true);
  assert.ok(g.index.count>0 && g.index.count/3<=396);
  assert.deepEqual(g.attributes.position.array,b[kind].geometry.attributes.position.array);
  assert.deepEqual(g.attributes.color.array,b[kind].geometry.attributes.color.array);
  const vectors=g.attributes.position.array;
  assert.ok(vectors.every(Number.isFinite));
  assert.ok(g.attributes.color.array.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  const edges=new Map();
  for(let i=0;i<g.index.count;i+=3){
   const [x,y,z]=g.index.array.slice(i,i+3);
   for(const [a,b] of [[x,y],[y,z],[z,x]]){
    const k=a<b?`${a}/${b}`:`${b}/${a}`;
    edges.set(k,(edges.get(k)||0)+1);
   }
  }
  assert.ok([...edges.values()].every(n=>n===2));
 }
 assert.ok(a.crown.geometry.boundingSphere.radius>2.7 && a.crown.geometry.boundingSphere.radius<4.2);
});
test('start zone swaps old tree layers when remastered, anchors on sphere and respects shadows',()=>{
 installDom();
 const scene=new THREE.Scene();
 let R=261;
 const sample=n=>startHeightAt(n.x*R,n.y*R);
 const zone=createStartZone(THREE,scene,()=>R,sample,{artRemaster:true});
 const treeKinds=scene.children.filter(g=>g.name.startsWith('narache-riverash'));
 assert.equal(treeKinds.length,2);
 assert.equal(scene.getObjectByName('nexgameworld-tree-crown-detail'),undefined);
 const [stem,crown]=treeKinds,mat=new THREE.Matrix4(),position=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 const rot=new THREE.Quaternion(),scale=new THREE.Vector3();
 for(const newR of [261,170,510,261]){
  R=newR;zone.rebuild();
  for(const [i,[x,z,s]] of NARACHE_TREE_ANCHORS.entries()){
   const n=localToNormal(x,z,R),expected=n.clone().multiplyScalar(R+sample(n)+.06);
   stem.getMatrixAt(i,mat);mat.decompose(position,rot,scale);
   position.toArray().forEach((v,k)=>near(v,expected.getComponent(k)));
   near(1,up.clone().applyQuaternion(rot).dot(n));
   assert.ok(scale.toArray().every(v=>v>s*.88&&v<s*1.1));
   assert.ok(crown.boundingSphere.containsPoint(expected));
   const other=new THREE.Matrix4();crown.getMatrixAt(i,other);assert.deepEqual(mat.elements,other.elements);
  }
  for(const [preset,shadow] of [['economy',false],['high',true],['balanced',true],['economy',false]]){
   zone.setGraphics({...graphicsDensity(preset),shadows:shadow});
   assert.equal(crown.castShadow,shadow);
   assert.equal(stem.castShadow,false);
   assert.equal(crown.count,9);
  }
 }
 const old=new THREE.Scene(),legacy=createStartZone(THREE,old,()=>261,()=>0,{artRemaster:false});
 legacy.setGraphics({detail:1,shadows:true});
 assert.equal(old.getObjectByName('nexgameworld-tree-crown-detail')?.count,36);
 assert.ok(old.children.every(m=>!m.name.startsWith('narache-riverash')));
});
