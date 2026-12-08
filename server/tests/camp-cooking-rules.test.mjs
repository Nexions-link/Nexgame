import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEM_CATALOG} from '../../items.js';
import {NARACHE_BROTH,NARACHE_DACE,NARACHE_FIRE,SCOUT_FIRE,CAMP_COOKING_CAP} from '../../planet-test/camp-cooking-data.js';
import {canWalkCamp} from '../../planet-test/sphere-physics.js';
import {localToNormal} from '../spherical-pve.js';
import {brewNaracheBroth,eatNaracheBroth,grillNaracheDace,eatNaracheDace} from '../camp-cooking-rules.js';

const at=(x=NARACHE_FIRE.x,z=NARACHE_FIRE.z)=>({normal:localToNormal(x,z,261),radius:261,inCombat:false});
const state=(qty=1)=>({worldRadius:261,gold:3,experience:12,
 inventory:[...NARACHE_BROTH.ingredients.map(row=>({...row,qty})),...Array(10).fill(null)],
 quests:{fishing:{stage:2,skill:7,questFish:2},mentor:{step:2}}});
const rejects=(fn,expected)=>assert.throws(fn,e=>e.code===expected);
test('recipe remains gated by the fishing lesson, distance and combat at the starter fire',()=>{
 assert.ok(canWalkCamp(NARACHE_FIRE.x,NARACHE_FIRE.z));
 rejects(()=>brewNaracheBroth(state(),at(9,21.5)),'interaction_too_far');
 rejects(()=>brewNaracheBroth(state(),{...at(),inCombat:true}),'cooking_requires_rest');
 rejects(()=>brewNaracheBroth({...state(),quests:{}},at()),'cooking_requires_fishing_lesson');
 rejects(()=>brewNaracheBroth(state(0),at()),'cooking_missing_fish');
});
test('one batch consumes exactly the two fish, makes one broth and preserves other progress',()=>{
 const base=state();
 const {next,item,skill}=brewNaracheBroth(base,at());
 assert.deepEqual(next.inventory.slice(0,2),[{id:NARACHE_BROTH.id,qty:1},null]);
 assert.deepEqual(item,{id:NARACHE_BROTH.id,qty:1});
 assert.equal(skill,1);assert.equal(next.quests.campCooking.skill,1);
 assert.deepEqual(next.quests.mentor,base.quests.mentor);
 assert.deepEqual(next.quests.fishing,base.quests.fishing);
 assert.equal(next.gold,base.gold);assert.equal(next.experience,base.experience);
 assert.deepEqual(base.inventory.slice(0,2),NARACHE_BROTH.ingredients);
 assert.ok(ITEM_CATALOG[item.id]);
});
test('full bags leave fish untouched unless consuming ingredients frees room; skill caps',()=>{
 const full=qty=>({...state(qty),inventory:[...state(qty).inventory.slice(0,2),
  ...Array.from({length:10},()=>({id:'feather',qty:20}))]});
 const blocked=full(2),before=structuredClone(blocked);
 rejects(()=>brewNaracheBroth(blocked,at()),'inventory_full');assert.deepEqual(blocked,before);
 const p=full(1);p.quests.campCooking={skill:CAMP_COOKING_CAP};
 assert.equal(brewNaracheBroth(p,at()).skill,CAMP_COOKING_CAP);
});
test('broth spends one owned portion, caps health, and cannot be used in combat or at full health',()=>{
 const p=brewNaracheBroth(state(),at()).next;
 const ctx={currentHp:62.6,maxHp:100,inCombat:false};
 const result=eatNaracheBroth(p,ctx);
 assert.equal(result.health,100);assert.equal(result.inventory[0],null);
 assert.equal(eatNaracheBroth(p,{...ctx,currentHp:10}).health,55);
 assert.equal(p.inventory[0].qty,1);
 rejects(()=>eatNaracheBroth(p,{...ctx,inCombat:true}),'food_requires_rest');
 rejects(()=>eatNaracheBroth(p,{...ctx,currentHp:100}),'food_not_needed');
 rejects(()=>eatNaracheBroth(result,ctx),'item_not_owned');
});
test('ember dace unlocks at cooking 3 and turns one rare fish into two small portions',()=>{
 const p={...state(),inventory:[{id:'silverfinDace',qty:1},...Array(11).fill(null)]};
 rejects(()=>grillNaracheDace(p,at()),'cooking_skill_too_low');
 p.quests.campCooking={skill:2};
 rejects(()=>grillNaracheDace(p,at()),'cooking_skill_too_low');
 p.quests.campCooking={skill:3};
 rejects(()=>grillNaracheDace(p,at(10,20)),'interaction_too_far');
 rejects(()=>grillNaracheDace(p,{...at(),inCombat:true}),'cooking_requires_rest');
 rejects(()=>grillNaracheDace({...p,quests:{campCooking:{skill:3}}},at()),'cooking_requires_fishing_lesson');
 const {next,item,skill}=grillNaracheDace(p,at());
 assert.deepEqual(item,{id:NARACHE_DACE.id,qty:2});assert.equal(skill,4);
 assert.deepEqual(next.inventory[0],item);assert.equal(p.inventory[0].qty,1);
 rejects(()=>grillNaracheDace(next,at()),'cooking_missing_fish');
 assert.ok(ITEM_CATALOG[item.id].sell*item.qty<=ITEM_CATALOG.silverfinDace.sell);
 const meal={currentHp:12,maxHp:100,inCombat:false};
 const ate=eatNaracheDace(next,meal);
 assert.equal(ate.health,37);assert.equal(ate.inventory[0].qty,1);
 assert.equal(eatNaracheDace(ate,{...meal,currentHp:95}).health,100);
 rejects(()=>eatNaracheDace(next,{...meal,inCombat:true}),'food_requires_rest');
 rejects(()=>eatNaracheDace(next,{...meal,currentHp:0}),'food_not_needed');
 rejects(()=>eatNaracheBroth(next,meal),'item_not_owned');
});
test('a batch consumes exact quantities across stacks, caps skill and is all or nothing',()=>{
 const p={...state(),inventory:[
  {id:'naracheLakePerch',qty:3},{id:'naracheLakePerch',qty:4},{id:'reedCarp',qty:5},...Array(9).fill(null)]};
 p.quests.campCooking={skill:8};
 const snapshot=structuredClone(p);
 const {next,item,skill}=brewNaracheBroth(p,at(),5);
 assert.equal(skill,10);
 assert.deepEqual(item,{id:NARACHE_BROTH.id,qty:5});
 assert.deepEqual(next.inventory.slice(0,3),[item,{id:'naracheLakePerch',qty:2},null]);
 assert.deepEqual(p,snapshot);
 for(const invalid of [-1,0,1.5,6,1234567,'3',null,NaN])
  rejects(()=>brewNaracheBroth(p,at(),invalid),'invalid_cooking_batch');
 const scarce=state(4),scarceBefore=structuredClone(scarce);
 rejects(()=>brewNaracheBroth(scarce,at(),5),'cooking_missing_fish');
 assert.deepEqual(scarce,scarceBefore);
 const full={...state(),inventory:[{id:'silverfinDace',qty:6},
  ...Array.from({length:11},()=>({id:'feather',qty:20}))]};
 full.quests.campCooking={skill:3};
 const fullBefore=structuredClone(full);
 rejects(()=>grillNaracheDace(full,at(),5),'inventory_full');
 assert.deepEqual(full,fullBefore);
 full.inventory[0].qty=5;
 assert.deepEqual(grillNaracheDace(full,at(),5).item,{id:NARACHE_DACE.id,qty:10});
});

test('the forest fire authorizes the same owned fish, skill and batch rules',()=>{
 const near=at(SCOUT_FIRE.x+2.6,SCOUT_FIRE.z),far=at(SCOUT_FIRE.x+5,SCOUT_FIRE.z);
 const old=state(2);
 assert.deepEqual(brewNaracheBroth(old,near,2),brewNaracheBroth(old,at(),2));
 rejects(()=>brewNaracheBroth(old,far),'interaction_too_far');
 rejects(()=>brewNaracheBroth(old,{...near,inCombat:true}),'cooking_requires_rest');
 rejects(()=>brewNaracheBroth(old,{...near,normal:[0,0,2]}),'untrusted_interaction_context');
 rejects(()=>brewNaracheBroth({...old,quests:{}},near),'cooking_requires_fishing_lesson');
 const dace={...old,inventory:[{id:'silverfinDace',qty:2},...Array(11).fill(null)],
  quests:{...old.quests,campCooking:{skill:3}}};
 assert.deepEqual(grillNaracheDace(dace,near,2),grillNaracheDace(dace,at(),2));
});
