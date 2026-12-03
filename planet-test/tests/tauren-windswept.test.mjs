import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installDom} from './harness.mjs';
import {createTauren} from '../start-zone.js';

const name='ngw-windswept-mane';
const joints=a=>[a.root,a.body,a.chest,a.head,a.neck,a.tail,...a.braids,
 ...a.legs.flatMap(leg=>[leg.hip,leg.knee,leg.foot]),
 ...a.arms.flatMap(arm=>[arm.shoulder,arm.elbow,arm.hand])];
const triangles=a=>{
 let total=0;
 a.root.traverseVisible(mesh=>{
  if(mesh.isMesh)total+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3*
    (mesh.isInstancedMesh?mesh.count:1);
 });
 return total;
};
test('windswept actors replace heavy overlays with a shared cosmetic mane, preserving their rig',()=>{
 installDom();
 const scene=new THREE.Scene(),classic=createTauren(THREE,scene,{player:true});
 const style={artStyle:'windswept'};
 const player=createTauren(THREE,scene,{player:true,...style});
 const remote=createTauren(THREE,scene,{remotePlayer:true,...style});
 const guide=createTauren(THREE,scene,{costume:'quiet-reed'});
 const mane=player.root.getObjectByName(name);
 assert.ok(mane&&mane.parent===player.chest&&mane.userData.cosmeticOnly);
 assert.equal(mane.geometry,remote.root.getObjectByName(name).geometry);
 assert.ok(mane.geometry.attributes.position.array.every(Number.isFinite));
 assert.ok(mane.geometry.attributes.normal.array.every(Number.isFinite));
 assert.equal(classic.root.getObjectByName(name),undefined);
 assert.equal(guide.root.getObjectByName(name),undefined);
 assert.equal(joints(classic).length,joints(player).length);
 joints(classic).forEach((joint,i)=>assert.ok(joint.position.equals(joints(player)[i].position)));
 for(const q of [.15,.68,1]){
  player.visualDetails.setQuality(q);classic.visualDetails.setQuality(q);
  assert.equal(player.visualDetails.counts.fur,0);
  assert.ok(triangles(player)<triangles(classic));
 }
});
