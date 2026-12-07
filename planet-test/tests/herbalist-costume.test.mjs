import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createCharacterAvatar} from '../character-avatar.js';
import {dressHerbalist} from '../herbalist-costume.js';

test('herbalist outfit follows head and chest with two small textureless batches',()=>{
 const scene=new THREE.Scene();
 const actor=createCharacterAvatar(THREE,scene,{npcStyle:'herbalist'});
 const before=[actor.head.children.length,actor.chest.children.length];
 const {scarf,pack}=dressHerbalist(THREE,actor);
 assert.equal(scarf.parent,actor.head);assert.equal(pack.parent,actor.chest);
 assert.deepEqual([actor.head.children.length,actor.chest.children.length],before.map(n=>n+1));
 for(const mesh of [scarf,pack]){
  const g=mesh.geometry,p=g.attributes.position,c=g.attributes.color;
  assert.equal(mesh.castShadow,false);assert.equal(mesh.material.transparent,false);
  assert.equal(mesh.material.map,null);assert.equal(mesh.material.vertexColors,true);
  assert.ok(p.count/3<=310);
  assert.equal(p.count,c.count);assert.ok([p,c,g.attributes.normal].every(a=>a.array.every(Number.isFinite)));
  assert.ok(g.boundingSphere.radius<.9);
 }
 const other=createCharacterAvatar(THREE,scene,{npcStyle:'vendor'});
 assert.equal(other.root.getObjectByName(scarf.name),undefined);
 assert.equal(other.root.getObjectByName(pack.name),undefined);
});
