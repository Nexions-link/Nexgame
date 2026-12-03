import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createFishingSeat,fishingSeatFrame} from '../fishing-seat.js';

test('chair unfolds before the cast and the float travels after windup',()=>{
 assert.equal(fishingSeatFrame('seated',0,0).sit,0);
 assert.equal(fishingSeatFrame('seated',.3,.3).unfold,1);
 assert.equal(fishingSeatFrame('seated',.6,.6).sit,1);
 assert.equal(fishingSeatFrame('waiting',.17,1).flight,0);
 assert.ok(fishingSeatFrame('waiting',.17,1).windup<-.9);
 assert.equal(fishingSeatFrame('waiting',.75,1.6).flight,1);
 assert.ok(fishingSeatFrame('haul',.18,3).haul>.9);
});
test('seated pose puts rig props in scene without changing location; standing restores gear',()=>{
 const scene=new THREE.Scene(),root=new THREE.Group(),make=()=>new THREE.Group();
 scene.add(root);root.position.set(0,0,262);
 const hero={root,body:make(),chest:make(),head:make(),arms:[],legs:[]};
 root.add(hero.body);hero.body.add(hero.chest);hero.chest.add(hero.head);
 for(let i=0;i<2;i++){
  const arm={shoulder:make(),elbow:make(),hand:make()},leg={hip:make(),knee:make(),foot:make()};
  hero.chest.add(arm.shoulder);arm.shoulder.add(arm.elbow);arm.elbow.add(arm.hand);
  root.add(leg.hip);leg.hip.add(leg.knee);leg.knee.add(leg.foot);
  hero.arms.push(arm);hero.legs.push(leg);
 }
 const blade=make();blade.name='gear-sword';hero.arms[1].hand.add(blade);
 const view=createFishingSeat({THREE,scene,hero,toNormal:(x,z)=>new THREE.Vector3(x,z,261).normalize()});
 const spot={waterX:3,waterZ:4};
 view.set(spot,'seated',0);view.update(.6);
 assert.equal(hero.body.position.y,.94);
 assert.equal(blade.visible,false);
 assert.equal(scene.getObjectByName('FishingStool').visible,true);
 assert.equal(scene.getObjectByName('WillowFishingRod').visible,true);
 assert.equal(scene.getObjectByName('FishingFloat').visible,false);
 assert.deepEqual(root.position.toArray(),[0,0,262]);
 view.set(spot,'waiting',1);view.update(2);
 assert.equal(scene.getObjectByName('FishingFloat').visible,true);
 assert.equal(scene.getObjectByName('FishingLine').visible,true);
 view.set(null,'idle',3);
 for(const name of ['FishingStool','WillowFishingRod','FishingFloat','FishingLine'])
  assert.equal(scene.getObjectByName(name).visible,false);
 assert.equal(blade.visible,true);
});
