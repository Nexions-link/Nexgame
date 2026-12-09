import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createCharacterAvatar} from '../character-avatar.js';

const asset=(actor,name)=>{
 const list=[];
 actor.root.traverse(o=>{if(o.isMesh&&o.name===name)list.push(o);});
 assert.equal(list.length,1);
 return list[0];
};

test('swept crown reuses the head mesh and atlas only on the detailed Flintwalker',()=>{
 const scene=new THREE.Scene();
 const player=createCharacterAvatar(THREE,scene,{player:true});
 const second=createCharacterAvatar(THREE,scene,{player:true,classId:'hunter'});
 const remote=createCharacterAvatar(THREE,scene,{player:true,remotePlayer:true});
 const npc=createCharacterAvatar(THREE,scene,{player:false});
 const assets=[player,second,remote,npc].map(a=>asset(a,'flint-head'));
 assert.equal(assets[0].geometry,assets[1].geometry);
 assert.equal(assets[2].geometry,assets[3].geometry);
 assert.equal(scene.children.length,4);
 for(const [i,head] of assets.entries()){
  assert.equal(assets[0].material.map,head.material.map);
  const shader={uniforms:{},vertexShader:'#include <uv_vertex>',fragmentShader:'#include <map_fragment>'};
  head.material.onBeforeCompile(shader);
  assert.equal(shader.fragmentShader.includes('#define NGW_SCULPTED_HEAD'),i<2);
  assert.equal(head.material.customProgramCacheKey().endsWith('-sculpted-head'),i<2);
  assert.equal(shader.fragmentShader.match(/texture2D\(/g).length,2);
  assert.equal(head.parent.children.filter(o=>o.isMesh).length,3,'no additional crown or cheek meshes');
 }
});

test('sculpted head keeps the detailed topology, no split at the wrap seam, and existing rig',()=>{
 const a=createCharacterAvatar(THREE,new THREE.Scene(),{player:true});
 const h=asset(a,'flint-head'), {position,normal,clothCoord}=h.geometry.attributes;
 assert.equal(position.count,41*45);
 assert.equal(h.geometry.index.count,40*44*6);
 assert.ok(h.geometry.index.array.every(i=>i<position.count));
 assert.equal(h.parent,a.head);
 assert.deepEqual(a.head.position.toArray(),[0,.19,.015]);
 assert.deepEqual(a.neck.position.toArray(),[0,.89,.01]);
 for(const attr of [position,normal])for(let q=0;q<41;q++){
  const i=q*45,j=i+44;
  assert.ok([attr.getX(i),attr.getY(i),attr.getZ(i)].every(Number.isFinite));
  assert.ok(Math.hypot(attr.getX(i)-attr.getX(j),attr.getY(i)-attr.getY(j),attr.getZ(i)-attr.getZ(j))<1e-6);
 }
 for(let j=1;j<45;j++){
  assert.deepEqual([position.getX(j),position.getY(j),position.getZ(j)],
   [position.getX(0),position.getY(0),position.getZ(0)]);
  assert.ok(Math.abs(Math.hypot(normal.getX(j),normal.getY(j),normal.getZ(j))-1)<1e-6);
 }
 assert.equal(clothCoord.getY(0),16);
 assert.equal(clothCoord.getY(position.count-1),151);
 assert.ok(position.getY(0)-position.getY(45*8)>.065,'the crown tapers upward instead of being a flat ridge');
});
