import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEM_CATALOG} from '../../items.js';
import {NARACHE_BROTH,NARACHE_FIRE,CAMP_COOKING_CAP} from '../../planet-test/camp-cooking-data.js';
import {canWalkCamp} from '../../planet-test/sphere-physics.js';
import {localToNormal} from '../spherical-pve.js';
import {brewNaracheBroth,eatNaracheBroth} from '../camp-cooking-rules.js';

const at=(x=NARACHE_FIRE.x,z=NARACHE_FIRE.z)=>({normal:localToNormal(x,z,261),radius:261,inCombat:false});
const state=(qty=1)=>({worldRadius:261,gold:3,experience:12,
 inventory:[...NARACHE_BROTH.ingredients.map(row=>({...row,qty})),...Array(10).fill(null)],
 quests:{fishing:{stage:2,skill:7,questFish:2},mentor:{step:2}}});
const rejects=(fn,expected)=>assert.throws(fn,e=>e.code===expected);
test('recipe is only available after the fishing lesson at the walkable starter fire',()=>{
 assert.ok(canWalkCamp(NARACHE_FIRE.x,NARACHE_FIRE.z));
 rejects(()=>brewNaracheBroth(state(),at(9,21.5)),'interaction_too_far');
 rejects(()=>brewNaracheBroth(state(),{...at(),inCombat:true}),'untrusted_interaction_context');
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
