import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {FOREST_CACHE_ID,FOREST_CACHE_SITE,FOREST_CACHE_WATCH,FOREST_CACHE_SCOUT,forestCacheJournal} from '../forest-cache-quest.js';
import {trackedQuestMap,isAcceptedQuest} from '../starter-quest-guidance.js';
import {createQuestTracking} from '../quest-tracking-state.js';
import {questProgressSummary} from '../quest-progress-panel.js';
import {nearbyInteractable,INTERACTION_RANGE} from '../interaction-targeting.js';
import {createForestCacheArt} from '../forest-cache-art.js';
test('journal, automatic pin and map follow current quest, not the exact hidden cache',()=>{
 const state={level:4,expedition:{stage:4,visited:[true,true,true]},forestCache:{stage:0}};
 assert.equal(forestCacheJournal(state).status,'available');
 const tracking=createQuestTracking({state});
 assert.equal(tracking.selectedId,null);
 state.forestCache={stage:1};
 assert.equal(tracking.sync(),FOREST_CACHE_ID);
 assert.equal(questProgressSummary(FOREST_CACHE_ID,state).complete,false);
 assert.deepEqual(trackedQuestMap(FOREST_CACHE_ID,state).points,[{x:FOREST_CACHE_WATCH.x,z:FOREST_CACHE_WATCH.z}]);
 state.forestCache={stage:2};
 assert.deepEqual(trackedQuestMap(FOREST_CACHE_ID,state).points,[{x:FOREST_CACHE_SCOUT.x,z:FOREST_CACHE_SCOUT.z}]);
 assert.equal(questProgressSummary(FOREST_CACHE_ID,state).complete,true);
 state.forestCache={stage:3};
 assert.equal(tracking.sync(),null);assert.equal(isAcceptedQuest(FOREST_CACHE_ID,state),false);
 assert.equal(forestCacheJournal(state).status,'completed');
});
test('a decorative watch does not steal the cache action',()=>{
 const decorative={kind:'expeditionSite',questEnabled:false,root:{visible:true},d:.1};
 const cache={kind:'forestCache',root:{visible:true},d:2};
 assert.equal(INTERACTION_RANGE.forestCache,FOREST_CACHE_SITE.range);
 assert.equal(nearbyInteractable([decorative,cache],x=>x.d,()=>true),cache);
 cache.root.visible=false;assert.equal(nearbyInteractable([decorative,cache],x=>x.d,()=>true),null);
});
test('cache uses one opaque texture-free mesh',()=>{
 const mesh=createForestCacheArt(THREE);
 assert.ok(mesh.isMesh);assert.equal(mesh.children.length,0);
 assert.equal(mesh.material.map,null);assert.equal(mesh.material.transparent,false);
 assert.equal(mesh.material.vertexColors,true);
 assert.ok(mesh.geometry.attributes.position.count/3<=300);
 assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite));
});
test('the letter is visible after finding it and the chart after handing it in',()=>{
 const state={level:4,expedition:{stage:4,visited:[true,true,true]}};
 for(const stage of [0,1,2,3]){
  const row=forestCacheJournal({...state,forestCache:{stage}});
  assert.equal(!!row.fieldNote,stage>=2);
  assert.equal(row.survey,stage===3);
  assert.equal(row.reward,'150 опыта · 24 монеты');
 }
});
