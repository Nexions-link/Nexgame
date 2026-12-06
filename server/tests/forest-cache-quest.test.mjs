import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptForestCache,openForestCache,finishForestCache,getForestCache} from '../forest-cache-quest.js';
import {FOREST_CACHE_SITE,FOREST_CACHE_SCOUT,FOREST_CACHE_WATCH,FOREST_CACHE_REWARD} from '../../planet-test/forest-cache-quest.js';
import {localToNormal} from '../spherical-pve.js';
import {canWalkCamp} from '../../planet-test/sphere-physics.js';
import {mountQuestOffer} from '../../planet-test/mount-quest.js';
const ctx=p=>({normal:localToNormal(p.x,p.z,261),radius:261,inCombat:false});
const fresh=()=>({worldRadius:261,level:4,experience:0,health:150,equipment:{},gold:50,quests:{
 expedition:{stage:4,visited:[true,true,true]},forestHunt:{stage:5,kills:3,traces:[true,true]},mountQuest:{stage:0,traces:[false,false]}}});
const rejoin=s=>JSON.parse(JSON.stringify(s));
test('cache requires completed expedition, living local player and ordered actions',()=>{
 const scout=ctx(FOREST_CACHE_SCOUT),chest=ctx(FOREST_CACHE_SITE);
 let s=fresh();
 for(const [fn,state,c,code] of [
  [acceptForestCache,{...s,level:3},scout,'forest_cache_not_available'],
  [acceptForestCache,{...s,quests:{...s.quests,expedition:{stage:3,visited:[true,true,true]}}},scout,'forest_cache_not_available'],
  [acceptForestCache,s,chest,'interaction_too_far'],
  [acceptForestCache,s,{...scout,inCombat:true},'untrusted_interaction_context'],
  [openForestCache,s,chest,'forest_cache_not_searching'],
  [finishForestCache,s,scout,'forest_cache_not_ready']
 ])assert.throws(()=>fn(state,c),{code});
 s=acceptForestCache(s,scout);
 assert.throws(()=>openForestCache(s,scout),{code:'interaction_too_far'});
 assert.throws(()=>openForestCache(s,{...chest,normal:[0,0,3]}),{code:'untrusted_interaction_context'});
});
test('rejoins keep the letter out of inventory and the turn-in remains once-only',()=>{
 let s=fresh();assert.equal(getForestCache(s),0);
 const old=rejoin(s.quests);
 const scout=ctx(FOREST_CACHE_SCOUT),chest=ctx(FOREST_CACHE_SITE);
 s=rejoin(acceptForestCache(s,scout)); assert.equal(getForestCache(s),1);
 assert.throws(()=>acceptForestCache(s,scout),{code:'forest_cache_not_available'});
 s=rejoin(openForestCache(s,chest)); assert.equal(getForestCache(s),2);
 assert.throws(()=>openForestCache(s,chest),{code:'forest_cache_not_searching'});
 assert.throws(()=>finishForestCache(s,chest),{code:'interaction_too_far'});
 assert.throws(()=>finishForestCache({...s,gold:2147483647},scout),{code:'gold_overflow'});
 const {next,event}=finishForestCache(s,scout);
 assert.deepEqual(event,{eventKey:'forest-cache:watch-letter:v1',eventKind:'quest_reward',...FOREST_CACHE_REWARD});
 assert.equal(next.gold,s.gold+24);assert.equal(getForestCache(rejoin(next)),3);
 assert.throws(()=>finishForestCache(rejoin(next),scout),{code:'forest_cache_not_ready'});
 assert.deepEqual(next.quests,{...old,forestCache:{stage:3}});
 const level10={level:10,expedition:old.expedition,forestHunt:old.forestHunt,mountQuest:old.mountQuest};
 assert.equal(mountQuestOffer(level10),mountQuestOffer({...level10,forestCache:next.quests.forestCache}));
});
test('cache has a walkable approach from the nearby landmark',()=>{
 for(let i=0;i<=12;i++){
  const t=i/12;
  assert.ok(canWalkCamp(FOREST_CACHE_WATCH.x+(FOREST_CACHE_SITE.x-FOREST_CACHE_WATCH.x)*t,
   FOREST_CACHE_WATCH.z+(FOREST_CACHE_SITE.z-FOREST_CACHE_WATCH.z)*t,1,261));
 }
});
