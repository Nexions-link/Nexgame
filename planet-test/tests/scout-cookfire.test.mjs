import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {campCookingFireAt,nearestCookingFire,NARACHE_FIRE,SCOUT_FIRE} from '../camp-cooking-data.js';
import {FOREST_CAMP_FIRE_PROP,forestCampPoint,forestLocalPoint} from '../whispering-forest.js';
import {SCOUT_SUPPER_ID} from '../scout-supper.js';
import {questWaypoint} from '../starter-quest-guidance.js';
import {canWalkCamp} from '../sphere-physics.js';
import {createScoutCookpot} from '../scout-cookpot.js';
import {localToNormal} from '../../server/spherical-pve.js';

test('cooking uses the visible forest fire anchor, walkable from a proper radius',()=>{
 const p=forestCampPoint(FOREST_CAMP_FIRE_PROP.dx,FOREST_CAMP_FIRE_PROP.dz);
 assert.deepEqual({x:SCOUT_FIRE.x,z:SCOUT_FIRE.z},forestLocalPoint(p.lon,p.lat));
 assert.ok(canWalkCamp(SCOUT_FIRE.x+2.6,SCOUT_FIRE.z,1,261));
 assert.equal(nearestCookingFire({x:-6,z:10}),NARACHE_FIRE);
 assert.equal(nearestCookingFire({x:SCOUT_FIRE.x+5,z:SCOUT_FIRE.z}),SCOUT_FIRE);
 const state={scoutSupper:{stage:1}},bag=[{id:'naracheLakePerch',qty:1},{id:'reedCarp',qty:1}];
 assert.equal(questWaypoint(SCOUT_SUPPER_ID,state,bag,{x:SCOUT_FIRE.x+5,z:SCOUT_FIRE.z}).title,SCOUT_FIRE.name);
 assert.equal(questWaypoint(SCOUT_SUPPER_ID,state,bag,{x:0,z:0}).title,NARACHE_FIRE.name);
});
test('client detection agrees on the sphere across both fire boundaries',()=>{
 for(const fire of [NARACHE_FIRE,SCOUT_FIRE]){
  const center=localToNormal(fire.x,fire.z,261),unit=new THREE.Vector3(...center);
  const a=new THREE.Vector3(0,1,0).cross(unit).normalize(),b=unit.clone().cross(a).normalize();
  for(let i=0;i<32;i++)for(const delta of [-.04,.04]){
   const t=i*Math.PI/16,theta=(fire.range+delta)/261;
   const n=unit.clone().multiplyScalar(Math.cos(theta)).addScaledVector(a,Math.sin(theta)*Math.cos(t)).addScaledVector(b,Math.sin(theta)*Math.sin(t));
   assert.equal(campCookingFireAt(n.x,n.y,n.z),delta<0?fire:null);
  }
 }
});
test('forest cast iron cookware adds one compact opaque geometry without textures',()=>{
 const pot=createScoutCookpot(THREE),g=pot.geometry;
 assert.equal(pot.children.length,0);assert.equal(pot.material.map,null);
 assert.equal(pot.material.transparent,false);assert.equal(g.groups.length,0);
 assert.ok(g.attributes.position.count/3<=445);
 g.computeBoundingBox();
 assert.ok(g.boundingBox.min.x>=-1.05&&g.boundingBox.max.x<=1.05);
 assert.ok(g.boundingBox.min.z>=-1.05&&g.boundingBox.max.z<=1.05);
 assert.ok(g.boundingBox.max.y<2.9);
});
