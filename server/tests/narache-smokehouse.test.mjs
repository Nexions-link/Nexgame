import test from 'node:test';
import assert from 'node:assert/strict';
import {loadSmokehouse,collectSmokehouse,readSmokehouseJob} from '../narache-smokehouse-rules.js';
import {eatSmokedPerch} from '../camp-cooking-rules.js';
import {localToNormal} from '../spherical-pve.js';
import {resolveSphereWalk} from '../world-movement.js';
import {canWalkCamp} from '../../planet-test/sphere-physics.js';
import {fishingShore} from '../../planet-test/fishing-shore.js';
import {FISHING_SPOTS} from '../../planet-test/fishing-data.js';
import {NARACHE_SMOKEHOUSE as at,SMOKED_PERCH as food,SMOKEHOUSE_DURATION as duration,smokehouseView} from '../../planet-test/narache-smokehouse.js';
const p=(x,z)=>localToNormal(x,z,261),clock=50000;
const context={normal:p(at.x,at.z),radius:261,inCombat:false};
const sample=()=>({worldRadius:261,level:5,health:90,inventory:[{id:food.ingredient,qty:4},...Array(11).fill(null)],
 quests:{fishing:{stage:2,skill:8,questFish:2},campCooking:{skill:3},highWatch:{stage:3}}});
test('a dry walkable lakeside station does not affect the nearby carp bank',()=>{
 assert.equal(fishingShore(at.x,at.z),null);
 for(const a of Array.from({length:16},(_,i)=>i*Math.PI/8))
  assert.equal(canWalkCamp(at.x+1.25*Math.cos(a),at.z+1.25*Math.sin(a),.65),true);
 // Sample the whole interaction disk, not just the published fishing spot.
 for(let x=-2.9;x<=2.9;x+=.2)for(let z=-2.9;z<=2.9;z+=.2)
  if(Math.hypot(x,z)<=at.range)assert.equal(fishingShore(at.x+x,at.z+z),null);
 const spot=FISHING_SPOTS[1];
 assert.equal(resolveSphereWalk(context.normal,p(spot.x,spot.z),261,.65).blocked,false);
 assert.ok(Math.hypot(at.x-spot.x,at.z-spot.z)>at.range+spot.range);
});
test('a durable private batch spends owned ordinary perch, then pays once when ready',()=>{
 const state=sample();
 const {next:s,job}=loadSmokehouse(state,context,3,clock);
 assert.deepEqual(job,{qty:3,readyAt:clock+duration});
 assert.deepEqual(s.inventory[0],{id:food.ingredient,qty:1});
 assert.deepEqual(state.inventory[0],{id:food.ingredient,qty:4});
 assert.deepEqual(smokehouseView(job,clock+1),{phase:'smoking',seconds:45,portions:3});
 assert.throws(()=>loadSmokehouse(s,context,1,clock),{code:'smokehouse_busy'});
 const rejoined=JSON.parse(JSON.stringify(s));
 assert.throws(()=>collectSmokehouse(rejoined,context,clock+duration-1),{code:'smokehouse_not_ready'});
 assert.deepEqual(smokehouseView(readSmokehouseJob(rejoined),clock+duration),{phase:'ready',seconds:0,portions:3});
 const {next,skill}=collectSmokehouse(rejoined,context,clock+duration);
 assert.equal(skill,4);
 assert.deepEqual(next.inventory[1],{id:food.id,qty:3});
 assert.deepEqual(next.quests.highWatch,state.quests.highWatch);
 assert.equal(readSmokehouseJob(next),null);
 assert.throws(()=>collectSmokehouse(next,context,clock+duration+30000),{code:'smokehouse_empty'});
});
test('a full bag keeps the ready batch, no offsite or combat cooking',()=>{
 const {next:s}=loadSmokehouse(sample(),context,1,clock);
 s.inventory=Array(12).fill({id:'healingPotion',qty:1});
 assert.throws(()=>collectSmokehouse(s,context,clock+duration),{code:'inventory_full'});
 assert.equal(readSmokehouseJob(s).qty,1);
 assert.throws(()=>collectSmokehouse(s,{...context,normal:p(30,18)},clock+duration),{code:'interaction_too_far'});
 assert.throws(()=>loadSmokehouse(sample(),{...context,inCombat:true},1,clock),{code:'smoking_requires_rest'});
 const novice=sample();novice.quests.campCooking.skill=2;
 assert.throws(()=>loadSmokehouse(novice,context,1,clock),{code:'cooking_skill_too_low'});
});
test('a smoked portion heals 32 out of combat and does not waste food at full health',()=>{
 const {next:s}=loadSmokehouse(sample(),context,1,clock);
 const {next}=collectSmokehouse(s,context,clock+duration);
 const hp={currentHp:90,maxHp:180,inCombat:false};
 assert.throws(()=>eatSmokedPerch(next,{...hp,inCombat:true}),{code:'food_requires_rest'});
 assert.throws(()=>eatSmokedPerch(next,{...hp,currentHp:hp.maxHp}),{code:'food_not_needed'});
 assert.equal(eatSmokedPerch(next,hp).health,122);
});
