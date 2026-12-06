import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createCharacterAvatar} from '../character-avatar.js';
import {animateSphericalTauren} from '../tauren-animation.js';
import {FLINT_PALM_Y,FLINT_GRIP_Z,FLINT_BOW_PALM,FLINT_SOLE} from '../flintwalker-extremities.js';
import {applyEquipmentTransform,FLINT_GEAR_CONTACT} from '../equipment-grip.js';
import {AXE_TUNER_DEFAULTS} from '../../axe-tuner.js';
import {SWORD_TUNER_DEFAULTS} from '../../sword-tuner.js';
import {DAGGER_TUNER_DEFAULTS} from '../../dagger-tuner.js';
import {SHIELD_TUNER_DEFAULTS} from '../../shield-tuner.js';
const vector=(...v)=>new T.Vector3(...v);
const near=(a,b)=>assert.ok(a.distanceTo(b)<1e-6,`${a.toArray()} ≠ ${b.toArray()}`);
const create=(raceId='hornfolk',classId='warrior',remotePlayer=false)=>createCharacterAvatar(T,new T.Scene(),{raceId,classId,player:true,remotePlayer});
const triples=(mesh)=>mesh.geometry.attributes.position;
test('feet have separate heel, ankles and toes, stay planted and overlap trouser cuffs',()=>{
 for(const remote of [false,true]){
  const a=create('hornfolk','warrior',remote),scene=a.root.parent;
  animateSphericalTauren(a);
  scene.updateMatrixWorld(true);
  for(const leg of a.legs){
   const foot=leg.foot.getObjectByName('flint-foot-skin'),sole=new T.Box3().setFromObject(foot);
   const sleeve=new T.Box3().setFromObject(leg.knee.children.find(o=>o.isMesh));
   foot.geometry.computeBoundingBox();
   assert.ok(Math.abs(foot.geometry.boundingBox.min.y-FLINT_SOLE)<1e-6);
   assert.ok(triples(foot).count>(remote?180:240)&&foot.geometry.boundingBox.max.z>.31);
   assert.ok(Math.abs(sole.min.y)<.01,'sole on ground in rest pose');
   assert.ok(sole.intersectsBox(sleeve)&&sole.max.y-sleeve.min.y>.07,'ankle enters the cuff');
  }
  for(const {hand} of a.arms){
   const model=hand.getObjectByName('flint-hand-skin');
   assert.ok(model.geometry.getAttribute('color'));
   assert.ok(model.flintGripShapes.fist!==model.flintGripShapes.rest);
   assert.ok(model.flintGripShapes.bow!==model.flintGripShapes.rest);
  }
 }
});
test('all regular melee handles stay in the palm and both shield faces turn outward',()=>{
 const list={axe:AXE_TUNER_DEFAULTS,sword:SWORD_TUNER_DEFAULTS,dagger:DAGGER_TUNER_DEFAULTS,...SHIELD_TUNER_DEFAULTS};
 for(const [kind,tuning] of Object.entries(list))for(const remote of [false,true]){
  const a=create('hornfolk','warrior',remote);
  const shield=kind==='round'||kind==='kite',slot=shield?'shield':'weapon',hand=a.arms[shield?0:1].hand;
  const mesh=new T.Group();mesh.name='gear-'+kind;hand.add(mesh);
  a.root.userData.equipmentGrip={[slot]:applyEquipmentTransform(mesh,hand,{kind,slot,tuning,sourceId:2210})};
  a.root.rotation.set(1.7,-2.5,.51);a.root.position.set(17,-34,3);
  animateSphericalTauren(a,{weaponKind:shield?'none':kind});
  near(mesh.localToWorld(vector(...FLINT_GEAR_CONTACT[kind])),
   hand.localToWorld(shield?vector(...FLINT_BOW_PALM):vector(0,FLINT_PALM_Y,FLINT_GRIP_Z)));
  const facing=a.root.getWorldQuaternion(new T.Quaternion());
  if(shield){
   const front=vector(0,0,1).transformDirection(mesh.matrixWorld);
   assert.ok(front.dot(vector(0,0,1).applyQuaternion(facing))>.90);
   assert.ok(vector(0,1,0).transformDirection(mesh.matrixWorld).dot(vector(0,1,0).applyQuaternion(facing))>.9);
  }else{
   const edge=vector(0,kind==='axe'?-1:1,0).transformDirection(mesh.matrixWorld);
   assert.ok(edge.dot(vector(0,0,1).applyQuaternion(facing))>.75);
  }
  const skin=hand.getObjectByName('flint-hand-skin');
  assert.equal(skin.geometry,skin.flintGripShapes[shield?'bow':'fist']);
  hand.remove(mesh);animateSphericalTauren(a);
  assert.equal(skin.geometry,skin.flintGripShapes.rest);
 }
});
test('Flintwalker holds the bow straight, reaches the string and stows it against the back',()=>{
 for(const remote of [false,true]){
  const a=create('hornfolk','hunter',remote),bow=a.root.userData.hunterBow;bow.visible=true;
  const holdingHand=a.arms[0].hand,skin=holdingHand.getObjectByName('flint-hand-skin');
  assert.ok(bow.parent.position.z>-.56);
  animateSphericalTauren(a,{weaponKind:'bow',attack:.33});
  const handle=bow.getObjectByName('bow-grip'),arrow=bow.getObjectByName('bow-nocked-arrow');
  near(handle.getWorldPosition(vector()),holdingHand.localToWorld(vector(...FLINT_BOW_PALM)));
  assert.ok(vector(0,1,0).transformDirection(handle.matrixWorld).y>.98);
  assert.ok(vector(0,0,1).transformDirection(arrow.matrixWorld).z>.98);
  assert.equal(skin.geometry,skin.flintGripShapes.bow);
  animateSphericalTauren(a,{weaponKind:'bow'});
  assert.equal(bow.parent.name,'bow-back-anchor');
  assert.equal(skin.geometry,skin.flintGripShapes.rest);
 }
});
