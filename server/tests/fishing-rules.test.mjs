import test from 'node:test';
import assert from 'node:assert/strict';
import {ITEM_CATALOG} from '../../items.js';
import {FISHING_GUIDE,FISHING_GUIDE_QUEST,FISHING_ROD,FISHING_SPOTS,FISHING_SKILL_CAP} from '../../planet-test/fishing-data.js';
import {lakeRadius,LAKE_SURFACE,startHeightAt} from '../../planet-test/start-zone.js';
import {DOLGONOG_SPAWNS,DOLGONOG_BOSS_INDEX} from '../../planet-test/mob-levels.js';
import {canWalkCamp} from '../../planet-test/sphere-physics.js';
import {arcDistance,localToNormal,SPHERE_ROAM_RADIUS} from '../spherical-pve.js';
import {FISHING_TIMING,getFishingProgress,learnFishing,startFishingCast,reelFishingCast,finishFishingQuest} from '../fishing-rules.js';

const [west,north]=FISHING_SPOTS;
const at=({x,z})=>({normal:localToNormal(x,z,261),radius:261,inCombat:false});
const player=()=>({worldRadius:261,level:2,experience:0,gold:5,inventory:Array(12).fill(null),quests:{gather:{stage:1,accepted:true}}});
const learned=()=>learnFishing(player(),at(FISHING_GUIDE));
const error=(fn,code)=>assert.throws(fn,e=>e?.code===code);
const cast=(p,spot=west,roll=0)=>startFishingCast(p,at(spot),spot.id,1000,{waitMs:2900,roll});

test('both starter fishing spots are real walkable banks next to visible lake water',()=>{
 for(const site of [FISHING_GUIDE,...FISHING_SPOTS]){
  assert.ok(canWalkCamp(site.x,site.z));
  assert.ok(startHeightAt(site.x,site.z)>LAKE_SURFACE);
 }
 for(const s of FISHING_SPOTS){
  assert.ok(lakeRadius(s.waterX,s.waterZ)<1);
  assert.ok(startHeightAt(s.waterX,s.waterZ)+0.3<LAKE_SURFACE);
  assert.ok(Math.hypot(s.waterX-s.x,s.waterZ-s.z)<=3);
  assert.ok(lakeRadius(s.x,s.z)<1);
  assert.ok(arcDistance(at(s).normal,at(FISHING_GUIDE).normal,261)>s.range+FISHING_GUIDE.range);
 }
});
test('normal starter mob wandering cannot put the trainer or cast radius in idle aggro range',()=>{
 for(const site of [FISHING_GUIDE,...FISHING_SPOTS]){
  for(const [index,[x,z]] of DOLGONOG_SPAWNS.entries()){
   const aggro=index===DOLGONOG_BOSS_INDEX?9:7;
   assert.ok(Math.hypot(site.x-x,site.z-z)>aggro+SPHERE_ROAM_RADIUS+site.range,
    'dangerous fishing placement near starter mob '+index);
  }
 }
});
test('a nearby teacher grants one rod and preserves other quests',()=>{
 const base=player();
 assert.deepEqual(getFishingProgress(base),{stage:0,skill:0,questFish:0});
 error(()=>learnFishing(base,at(north)),'interaction_too_far');
 const p=learned();
 assert.deepEqual(p.quests.gather,base.quests.gather);
 assert.deepEqual(p.inventory[0],{id:FISHING_ROD,qty:1});
 assert.equal(p.quests.fishing.skill,1);
 assert.equal(base.inventory[0],null);
 assert.ok(!ITEM_CATALOG[FISHING_ROD].slot);
 error(()=>learnFishing(p,at(FISHING_GUIDE)),'fishing_already_learned');
 const replaced=learnFishing({...p,inventory:Array(12).fill(null)},at(FISHING_GUIDE));
 assert.deepEqual(replaced.quests,p.quests);
 assert.equal(replaced.inventory[0].id,FISHING_ROD);
});
test('casts require a rod, trusted position, a known spot and no combat',()=>{
 const p=learned();
 error(()=>cast(player()),'fishing_rod_required');
 error(()=>startFishingCast(p,at(west),'constructor',1000),'unknown_fishing_spot');
 error(()=>startFishingCast(p,at(west),north.id,1000),'interaction_too_far');
 error(()=>startFishingCast(p,{...at(west),inCombat:true},west.id,1000),'untrusted_interaction_context');
 error(()=>startFishingCast(p,{...at(west),radius:87},west.id,1000),'untrusted_interaction_context');
});
test('learning does not unlock casting at the trainer or the old inland spot',()=>{
 const p=learned();
 for(const spot of FISHING_SPOTS){
  error(()=>startFishingCast(p,at(FISHING_GUIDE),spot.id,1000),'interaction_too_far');
 }
 error(()=>startFishingCast(p,at({x:10.4,z:23.5}),west.id,1000),'interaction_too_far');
 const pond={x:west.x+1.4,z:west.z};
 assert.ok(startHeightAt(pond.x,pond.z)<LAKE_SURFACE);
 error(()=>startFishingCast(p,at(pond),west.id,1000),'fishing_requires_dry_land');
 assert.ok(cast(p,west));
 assert.ok(cast(p,north));
});
test('authoritative bite window has exact inclusive opening and exclusive expiry',()=>{
 const p=learned(),c=cast(p);
 assert.equal(c.biteAt,3900);
 assert.equal(c.expiresAt,c.biteAt+FISHING_TIMING.strikeMs);
 assert.ok(Object.isFrozen(c)&&Object.isFrozen(c.origin));
 error(()=>reelFishingCast(p,at(west),null,c.biteAt),'fishing_no_cast');
 error(()=>reelFishingCast(p,at(west),c,c.biteAt-1),'fishing_too_early');
 error(()=>reelFishingCast(p,at(west),c,c.expiresAt),'fishing_bite_missed');
 assert.equal(reelFishingCast(p,at(west),c,c.biteAt).item.id,FISHING_GUIDE_QUEST.item);
 assert.equal(reelFishingCast(p,at(west),c,c.expiresAt-1).skill,2);
});
test('moving within the shore interaction radius or starting combat can invalidate a cast',()=>{
 const p=learned(),c=cast(p);
 error(()=>reelFishingCast(p,at({x:west.x-1.45,z:west.z}),c,c.biteAt),'fishing_moved');
 error(()=>reelFishingCast(p,{...at(west),inCombat:true},c,c.biteAt),'untrusted_interaction_context');
});
test('north bank improves carp odds and high skill unlocks a more valuable catch',()=>{
 const novice=learned();
 for(const [spot,roll,want] of [[west,75,FISHING_GUIDE_QUEST.item],[north,75,'reedCarp'],[north,99,'reedCarp']]){
  const c=cast(novice,spot,roll);
  assert.equal(reelFishingCast(novice,at(spot),c,c.biteAt).item.id,want);
 }
 const skilled={...novice,quests:{...novice.quests,fishing:{...novice.quests.fishing,skill:FISHING_SKILL_CAP}}};
 const c=cast(skilled,north,99),result=reelFishingCast(skilled,at(north),c,c.biteAt);
 assert.equal(result.item.id,'silverfinDace');
 assert.equal(result.skill,FISHING_SKILL_CAP);
 assert.ok(ITEM_CATALOG[result.item.id].sell>ITEM_CATALOG.reedCarp.sell);
});
test('full bags do not advance fishing skill or the quest',()=>{
 const p=learned();
 p.inventory.fill({id:'feather',qty:20},1);
 const c=cast(p);
 error(()=>reelFishingCast(p,at(west),c,c.biteAt),'inventory_full');
 assert.equal(p.quests.fishing.skill,1);
 assert.equal(p.quests.fishing.questFish,0);
});
test('the first catch quest needs personal catches and hand-in fish; it pays once',()=>{
 let p=learned();
 const bought={...p,inventory:p.inventory.map((slot,i)=>i===1?{id:FISHING_GUIDE_QUEST.item,qty:2}:slot)};
 error(()=>finishFishingQuest(bought,at(FISHING_GUIDE)),'fishing_quest_not_ready');
 for(let i=0;i<2;i++){
  const c=cast(p);p=reelFishingCast(p,at(west),c,c.biteAt).next;
 }
 assert.deepEqual(p.quests.fishing,{stage:1,skill:3,questFish:2});
 error(()=>finishFishingQuest(p,at(north)),'interaction_too_far');
 const {next,event}=finishFishingQuest(p,at(FISHING_GUIDE));
 assert.equal(next.quests.fishing.stage,2);
 assert.equal(next.inventory[1],null);
 assert.equal(next.experience,30);
 assert.equal(next.gold,9);
 assert.equal(event.eventKey,'fishing:first-bite:v1');
 error(()=>finishFishingQuest(next,at(FISHING_GUIDE)),'fishing_quest_not_ready');
});
