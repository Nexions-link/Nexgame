import test from 'node:test';
import assert from 'node:assert/strict';
import {SCOUT_SUPPER_ID as id,SCOUT_SUPPER_TITLE as title,SCOUT_SUPPER_RECIPIENT as scout,
 scoutSupperAvailable,scoutSupperJournal,scoutSupperObjective} from '../scout-supper.js';
import {NARACHE_FIRE,NARACHE_BROTH} from '../camp-cooking-data.js';
import {FISHING_GUIDE,FISHING_ROD,FISHING_SPOTS} from '../fishing-data.js';
import {trackedQuestMap,isAcceptedQuest} from '../starter-quest-guidance.js';
import {questProgressSummary} from '../quest-progress-panel.js';
import {createQuestTracking} from '../quest-tracking-state.js';
const state=()=>({level:4,quest:12,expedition:{stage:4,visited:[true,true,true]},fishing:{stage:2}});
test('available is not tracked, accepted is pinned, and completion automatically unpins',()=>{
 const s=state(),track=createQuestTracking({state:s});
 assert.ok(scoutSupperAvailable(s));
 assert.equal(scoutSupperJournal(s).status,'available');
 assert.equal(trackedQuestMap(id,s),null);
 assert.ok(!scoutSupperAvailable({...s,level:3}));
 assert.ok(!scoutSupperAvailable({...s,fishing:{stage:1}}));
 s.scoutSupper={stage:1};
 assert.equal(track.sync(),id);
 assert.ok(isAcceptedQuest(id,s));
 s.scoutSupper={stage:2};
 assert.equal(track.sync(),null);
 assert.equal(scoutSupperJournal(s).status,'completed');
});
test('guidance follows missing ingredients, passive cooking and verified serving inventory',()=>{
 const s={...state(),scoutSupper:{stage:1}};
 const [perch,carp]=NARACHE_BROTH.ingredients,rod={id:FISHING_ROD,qty:1};
 for(const [inventory,detail,point,ready] of [
  [[],/Взять удочку/,FISHING_GUIDE,false],
  [[rod],/окуня и камышового карпа/,FISHING_SPOTS[1],false],
  [[rod,perch],/камышового карпа/,FISHING_SPOTS[1],false],
  [[rod,carp],/нарачского окуня/,FISHING_SPOTS[1],false],
  [[perch,carp],/у костра/,NARACHE_FIRE,false],
  [[{id:NARACHE_BROTH.id,qty:1}],/Дальнему Ветру/,scout,true]
 ]){
  assert.match(scoutSupperObjective(inventory).detail,detail);
  assert.deepEqual(trackedQuestMap(id,s,inventory).points,[{x:point.x,z:point.z}]);
  const hud=questProgressSummary(id,s,inventory);
  assert.equal(hud.complete,ready);assert.equal(hud.title,title);
  assert.match(scoutSupperJournal(s,inventory).objective,detail);
 }
});
