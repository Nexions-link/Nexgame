import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createCharacterAvatar} from '../character-avatar.js';

const mesh=(actor,name)=>{let selected;actor.root.traverse(o=>{if(o.isMesh&&o.name==='flint-'+name)selected=o});return selected;};
const programs=(actor,name)=>mesh(actor,name).material.customProgramCacheKey();

test('outfit sculpt uses the original atlas and cloth-only shaders for the local Flintwalker',()=>{
 const scene=new THREE.Scene();
 const player=createCharacterAvatar(THREE,scene,{player:true});
 const preview=createCharacterAvatar(THREE,scene,{player:false});
 const remote=createCharacterAvatar(THREE,scene,{player:true,remotePlayer:true});
 const set=[['jacket-and-cross-body-sash',1],['belt-and-trouser-hips',2],['trouser-thigh--1',3],
  ['forearm-stone-plate--1',4],['forearm-stone-plate-1',5],['head',0]];
 for(const [name,mode] of set){
  assert.equal(programs(player,name).endsWith('-tailored'),mode>0);
  assert.equal(programs(preview,name),programs(remote,name));
  assert.ok(!programs(remote,name).endsWith('-tailored'));
  assert.equal(mesh(preview,name).geometry,mesh(remote,name).geometry);
  assert.equal(mesh(player,name).material.map,mesh(remote,name).material.map);
  const shader={uniforms:{},vertexShader:'#include <uv_vertex>',fragmentShader:'#include <map_fragment>'};
  mesh(player,name).material.onBeforeCompile(shader);
  assert.equal(shader.fragmentShader.includes('#define NGW_TAILORED_CLOTH'),mode>0);
  assert.equal(shader.uniforms.flintTailored?.value,mode||undefined);
  assert.equal(shader.fragmentShader.match(/texture2D\(/g)?.length,2);
  assert.ok(mesh(player,name).geometry.attributes.position.array.every(Number.isFinite));
 }
});

test('both stone cuff meshes still end on the same wrists and share stock grip geometry',()=>{
 const scene=new THREE.Scene();
 const a=createCharacterAvatar(THREE,scene,{player:true,classId:'hunter'});
 const b=createCharacterAvatar(THREE,scene,{player:true,classId:'hunter'});
 for(let i=0;i<2;i++){
  const h=a.arms[i].hand,palm=h.getObjectByName('flint-hand-skin');
  assert.deepEqual(h.position.toArray(),b.arms[i].hand.position.toArray());
  assert.deepEqual(Object.keys(palm.flintGripShapes),['rest','fist','bow','string']);
  assert.equal(palm.flintGripShapes.bow,b.arms[i].hand.getObjectByName('flint-hand-skin').flintGripShapes.bow);
  const cuff=mesh(a,'forearm-stone-plate-'+(i?1:-1));
  assert.equal(cuff.parent,h.parent);
  const pos=cuff.geometry.attributes.position;
  assert.ok(Object.is(pos.getY(0),pos.getY(28)));
  for(let j=0;j<pos.count;j++)assert.ok(pos.getY(j)<=pos.getY(0));
 }
});
