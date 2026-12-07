import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createFishingScene} from '../fishing-scene.js';
import {createNaracheFishingSign} from '../narache-fishing-sign.js';
import {FISHING_GUIDE} from '../fishing-data.js';

test('one affordable opaque mesh contains the carved sign and creel',()=>{
 const mesh=createNaracheFishingSign(THREE),g=mesh.geometry;
 assert.equal(mesh.name,'narache-fishing-workshop-sign');
 assert.equal(mesh.children.length,0);
 assert.equal(mesh.castShadow,false);
 assert.equal(mesh.material.map,null);
 assert.equal(mesh.material.transparent,false);
 assert.equal(mesh.material.vertexColors,true);
 assert.ok(g.attributes.position.count/3<=760);
 for(const channel of ['position','normal','color'])
  assert.ok(g.attributes[channel].array.every(Number.isFinite));
 assert.ok(g.boundingBox.min.y<0&&g.boundingBox.max.y<1.6);
 assert.ok(g.boundingBox.max.x-g.boundingBox.min.x<1.34);
});
test('fishing sign stays at the old ground anchor and obeys the fishing scene visibility',()=>{
 const scene=new THREE.Scene(),hero=new THREE.Group(),root=new THREE.Group();
 const normal=new THREE.Vector3(.05,.998,.03).normalize(),calls=[];
 const fishing=createFishingScene({THREE,scene,hero,toNormal:(...args)=>{calls.push(args);return normal.clone();},
  heightAt:()=>1.25,createGuide:()=>({root})});
 const layer=scene.getObjectByName('starter-fishing'),sign=layer.getObjectByName('narache-fishing-workshop-sign');
 assert.equal(layer.visible,false);fishing.visible(true);assert.equal(layer.visible,true);
 assert.equal(layer.children.length,2);
 assert.deepEqual(calls,[[FISHING_GUIDE.x,FISHING_GUIDE.z,261],[FISHING_GUIDE.x-.52,FISHING_GUIDE.z+.6,261]]);
 assert.ok(sign.position.distanceTo(normal.clone().multiplyScalar(262.25))<1e-8);
 assert.ok(new THREE.Vector3(0,1,0).applyQuaternion(sign.quaternion).distanceTo(normal)<1e-8);
 assert.equal(root.parent,layer);assert.equal(sign.parent,layer);
});
