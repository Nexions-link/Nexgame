import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createForestDenArt} from '../forest-den-art.js';
import {FOREST_DEN_SITES} from '../forest-hunt-quest.js';
import {MOUNT_QUEST_SITES} from '../mount-quest.js';

test('hunt and mount share two lightweight, visibly distinct forest clues',()=>{
 assert.strictEqual(MOUNT_QUEST_SITES,FOREST_DEN_SITES);
 const boxes=[];
 for(const site of FOREST_DEN_SITES){
  const mesh=createForestDenArt(THREE,site.index);
  assert.ok(mesh.isMesh);assert.equal(mesh.children.length,0);
  assert.equal(mesh.material.transparent,false);
  assert.equal(mesh.material.map,null);assert.equal(mesh.material.vertexColors,true);
  const g=mesh.geometry,p=g.getAttribute('position'),c=g.getAttribute('color'),n=g.getAttribute('normal');
  assert.equal(p.count,c.count);assert.equal(p.count,n.count);
  assert.ok(p.count/3<=200);
  assert.ok([p,c,n].every(a=>a.array.every(Number.isFinite)));
  assert.ok(n.array.some((v,i)=>i%3===1&&v>.99),'visible top faces');
  g.computeBoundingBox();boxes.push(g.boundingBox);
  assert.ok(g.boundingBox.min.y>=-.2);
  assert.ok(g.boundingSphere.radius<2.25);
 }
 assert.ok(boxes[0].max.y<.8);
 assert.ok(boxes[1].max.y>1.15);
 assert.throws(()=>createForestDenArt(THREE,2),RangeError);
});
