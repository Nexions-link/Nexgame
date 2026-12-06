import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createCharacterAvatar} from '../character-avatar.js';
import {sculptFlintHand,FLINT_REST_FLEX,FLINT_STRING_CONTACT} from '../flintwalker-hand.js';
import {animateSphericalTauren} from '../tauren-animation.js';
import {bowDrawingContact,bowShotPose} from '../bow-pose.js';
import {syncForestWolfMount} from '../mount-visual.js';
import {HUNTER_ARROW_NOCK_Z,HUNTER_ARROW_TIP_Z} from '../hunter-arrow.js';

test('Flintwalker fingers are modelled with palmward flex rather than reverse-bent joints',()=>{
 for(const chain of FLINT_REST_FLEX){
  assert.equal(chain.length,3);assert.ok(chain.every(a=>a>0));
  assert.ok(chain.reduce((sum,v)=>sum+v,0)<75);
 }
 for(const detail of [true,false]){
  for(const side of [1,-1]){
   const mesh=sculptFlintHand(T,'rest',side,detail),position=mesh.attributes.position;
   const {fingerTips,fingerBases}=mesh.userData;
   assert.equal(fingerTips.length,4);
   fingerTips.forEach((tip,i)=>{
    const [,baseY,baseZ]=fingerBases[i];
    assert.ok(position.getY(tip)<baseY-.075,'fingers remain extended below their knuckle');
    assert.ok(position.getZ(tip)>baseZ+.027,'distal fingers finish on the palm side of their knuckle');
   });
  }
 }
});

test('drawing hand stays thumb-up, touches the real nock and releases without a wrist flip',()=>{
 for(const mounted of [false,true])for(const remotePlayer of [false,true]){
  const actor=createCharacterAvatar(T,new T.Scene(),{raceId:'hornfolk',classId:'hunter',player:true,remotePlayer});
  const bow=actor.root.userData.hunterBow,drawHand=actor.arms[1].hand;
  const skin=drawHand.getObjectByName('flint-hand-skin');
  const contact=bowDrawingContact(actor);
  assert.deepEqual(contact,FLINT_STRING_CONTACT);
  bow.visible=true;actor.root.rotation.set(.38,-.76,.2);
  let prev=null,contacts=0;
  for(let n=0;n<=100;n++){
   const attack=n/100,phase=bowShotPose(attack),time=n/60;
   animateSphericalTauren(actor,{weaponKind:'bow',combat:true,attack,time,phase:n*.07,walk:mounted?.55:0});
   if(mounted)syncForestWolfMount(T,actor,{riding:true,time,travelled:.02,heading:.01});
   actor.root.updateMatrixWorld(true);
   const frame=drawHand.getWorldQuaternion(new T.Quaternion());
   if(prev)assert.ok(frame.angleTo(prev)<.95,'no frame-to-frame wrist roll snap at '+attack);
   prev=frame;
   if(!phase.contact)continue;
   contacts++;
   const up=new T.Vector3(0,1,0).transformDirection(actor.root.matrixWorld);
   const forward=new T.Vector3(0,0,1).transformDirection(actor.root.matrixWorld);
   const thumbUp=new T.Vector3(-1,0,0).transformDirection(drawHand.matrixWorld);
   const palmward=new T.Vector3(0,0,1).transformDirection(drawHand.matrixWorld);
   assert.ok(thumbUp.dot(up)>.97&&palmward.dot(forward)>.97,'thumb points up and palm faces the string');
   assert.equal(skin.geometry.userData.handPose,'string');
   const knot=bow.getObjectByName('bow-nock').getWorldPosition(new T.Vector3());
   assert.ok(drawHand.localToWorld(new T.Vector3(...contact)).distanceTo(knot)<.002,'the fingers reach the knot at '+attack);
  }
  assert.ok(contacts>30);
 }
});

test('the actual Flintwalker head clears the nocked shaft throughout the new approach',()=>{
 const actor=createCharacterAvatar(T,new T.Scene(),{raceId:'hornfolk',classId:'hunter',player:true});
 const bow=actor.root.userData.hunterBow;bow.visible=true;
 const {arms}=actor,anchor=bow.getObjectByName('bow-grip'),arrow=bow.getObjectByName('bow-nocked-arrow');
 const materials=new Map();
 actor.head.traverse(node=>{
  for(const material of node.material?[node.material].flat():[]){
   if(!materials.has(material))materials.set(material,material.side);
   material.side=T.DoubleSide;
  }
 });
 try{
  for(const attack of Array.from({length:36},(_,i)=>(i+8)/100)){
   animateSphericalTauren(actor,{weaponKind:'bow',combat:true,attack,time:1.04});
   actor.root.updateMatrixWorld(true);
   const from=arrow.localToWorld(new T.Vector3(0,0,HUNTER_ARROW_NOCK_Z));
   const to=arrow.localToWorld(new T.Vector3(0,0,HUNTER_ARROW_TIP_Z));
   const sight=new T.Raycaster(from,to.clone().sub(from).normalize(),.0001,from.distanceTo(to));
   assert.equal(sight.intersectObject(actor.head,true).length,0,'shaft must stay outside the head at '+attack);
   const grip=arms[0].hand.localToWorld(new T.Vector3(0,-.10,.015));
   assert.ok(anchor.getWorldPosition(new T.Vector3()).distanceTo(grip)<1e-6);
  }
 }finally{for(const [material,side] of materials)material.side=side;}
});
