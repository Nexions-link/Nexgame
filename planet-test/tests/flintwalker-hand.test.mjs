import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {sculptFlintHand,FLINT_HAND_TRIANGLE_BUDGET} from '../flintwalker-hand.js';
import {createCharacterAvatar} from '../character-avatar.js';
import {animateSphericalTauren} from '../tauren-animation.js';

test('each pose is a closed connected anatomical surface, with a tighter LOD',()=>{
 for(const pose of ['rest','fist','bow','string'])for(const detail of [true,false]){
  const right=sculptFlintHand(T,pose,1,detail),left=sculptFlintHand(T,pose,-1,detail);
  const a=right.attributes.position,b=left.attributes.position,seen=new Map(),edges=right.index.array;
  assert.ok(edges.length/3<=FLINT_HAND_TRIANGLE_BUDGET[detail?'detail':'distant']);
  assert.ok(a.count===b.count&&a.count>120&&a.count<550);
  for(let i=0;i<a.count;i++){
   assert.ok(Math.abs(a.getX(i)+b.getX(i))<1e-6);
   assert.equal(a.getY(i),b.getY(i));assert.equal(a.getZ(i),b.getZ(i));
  }
  for(let i=0;i<edges.length;i+=3)for(let k=0;k<3;k++){
   const a=edges[i+k],b=edges[i+(k+1)%3],edge=[Math.min(a,b),Math.max(a,b)].join(':');
   seen.set(edge,(seen.get(edge)||0)+1);
  }
  assert.ok([...seen.values()].every(n=>n===2));
  // With the finger webs and thumb sewn in, a closed manifold hand has no
  // duplicate/unattached patch and the topology is a sphere (Euler = 2).
  assert.equal(a.count-seen.size+edges.length/3,2);
  assert.ok(right.attributes.normal.array.every(Number.isFinite));
  assert.ok(right.attributes.color.array.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
  assert.equal(right.userData.actorShared,true);
 }
});

test('release and stow restore relaxed fingers; the drawing hand uses its own string pose',()=>{
 for(const remotePlayer of [false,true]){
  const a=createCharacterAvatar(T,new T.Scene(),{raceId:'hornfolk',classId:'hunter',player:true,remotePlayer});
  const bow=a.root.userData.hunterBow;bow.visible=true;
  const [left,right]=a.arms.map(({hand})=>hand.getObjectByName('flint-hand-skin'));
  animateSphericalTauren(a,{weaponKind:'bow',attack:.33});
  assert.equal(left.geometry.userData.handPose,'bow');
  assert.equal(right.geometry.userData.handPose,'string');
  assert.notDeepEqual(right.geometry.attributes.position.array,right.flintGripShapes.rest.attributes.position.array);
  const grip=bow.getObjectByName('bow-grip').getWorldPosition(new T.Vector3());
  const anchor=a.arms[0].hand.localToWorld(new T.Vector3(0,-.10,.015));
  assert.ok(grip.distanceTo(anchor)<1e-6);
  animateSphericalTauren(a,{weaponKind:'bow',attack:.61});
  assert.equal(right.geometry.userData.handPose,'rest');
  animateSphericalTauren(a,{weaponKind:'bow'});
  assert.equal(left.geometry.userData.handPose,'rest');
  assert.equal(right.geometry.userData.handPose,'rest');
 }
});

test('the closed palms wrap around shafts instead of passing through their centers',()=>{
 for(const pose of ['fist','bow'])for(const detail of [true,false]){
  const mesh=sculptFlintHand(T,pose,1,detail),p=mesh.attributes.position,bow=pose==='bow';
  let min=Infinity,contact=0;
  for(let i=0;i<p.count;i++){
   const r=Math.hypot(p.getY(i)+(bow?.10:.17),bow?p.getX(i):p.getZ(i)-.074);
   min=Math.min(min,r);if(r<(bow?.067:.082))contact++;
  }
  assert.ok(min>=(bow?.0589:.0739));
  assert.ok(contact>=2,'The skin is in contact with the grip, not floating above it');
 }
});
