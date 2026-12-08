import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptScoutSupper,finishScoutSupper,getScoutSupper} from '../scout-supper.js';
import {SCOUT_SUPPER_GIVER as giver,SCOUT_SUPPER_RECIPIENT as scout,SCOUT_SUPPER_REWARD as reward} from '../../planet-test/scout-supper.js';
import {NARACHE_BROTH,NARACHE_FIRE} from '../../planet-test/camp-cooking-data.js';
import {brewNaracheBroth} from '../camp-cooking-rules.js';
import {localToNormal} from '../spherical-pve.js';

const ctx=({x,z})=>({normal:localToNormal(x,z,261),radius:261,inCombat:false});
const fresh=()=>({level:4,gold:25,experience:0,health:150,equipment:{},worldRadius:261,
 quests:{expedition:{stage:4,visited:[true,true,true]},fishing:{stage:2,skill:3,questFish:2}},
 inventory:[...NARACHE_BROTH.ingredients.map(x=>({...x,qty:2})),...Array(10).fill(null)]});
test('scout supper is offered only after the actual lesson and expedition, at the live giver',()=>{
 const state=fresh();
 for(const [next,context,code] of [
  [{...state,level:3},ctx(giver),'scout_supper_not_available'],
  [{...state,quests:{fishing:state.quests.fishing}},ctx(giver),'scout_supper_not_available'],
  [{...state,quests:{expedition:state.quests.expedition}},ctx(giver),'scout_supper_not_available'],
  [state,ctx(scout),'interaction_too_far'],
  [state,{...ctx(giver),inCombat:true},'untrusted_interaction_context']
 ])assert.throws(()=>acceptScoutSupper(next,context),{code});
 assert.equal(getScoutSupper(state),0);
 assert.throws(()=>finishScoutSupper(state,ctx(scout)),{code:'scout_supper_not_active'});
 const accepted=acceptScoutSupper(state,ctx(giver));
 assert.equal(getScoutSupper(accepted),1);
 assert.throws(()=>finishScoutSupper(accepted,ctx(scout)),{code:'scout_supper_missing_broth'});
 assert.throws(()=>acceptScoutSupper(accepted,ctx(giver)),{code:'scout_supper_not_available'});
});
test('cooking, reconnect and hand-in consume exactly one owned serving, once',()=>{
 const accepted=acceptScoutSupper(fresh(),ctx(giver));
 const cooked=brewNaracheBroth(accepted,ctx(NARACHE_FIRE),2).next;
 const rejoined=JSON.parse(JSON.stringify(cooked));
 assert.throws(()=>finishScoutSupper(rejoined,ctx(giver)),{code:'interaction_too_far'});
 assert.throws(()=>finishScoutSupper(rejoined,{...ctx(scout),inCombat:true}),{code:'untrusted_interaction_context'});
 assert.throws(()=>finishScoutSupper({...rejoined,gold:2147483647},ctx(scout)),{code:'gold_overflow'});
 const {next,event}=finishScoutSupper(rejoined,ctx(scout));
 assert.equal(next.inventory[0].id,NARACHE_BROTH.id);
 assert.equal(next.inventory[0].qty,1);
 assert.equal(rejoined.inventory[0].qty,2);
 assert.equal(next.gold,rejoined.gold+reward.gold);
 assert.equal(next.experience,rejoined.experience+reward.xp);
 assert.equal(next.health,rejoined.health);
 assert.deepEqual(next.quests,{...rejoined.quests,scoutSupper:{stage:2}});
 assert.deepEqual(event,{eventKey:'scout-supper:narache-broth:v1',eventKind:'quest_reward',...reward});
 assert.throws(()=>finishScoutSupper(next,ctx(scout)),{code:'scout_supper_not_active'});
 assert.throws(()=>getScoutSupper({...next,quests:{scoutSupper:{stage:99}}}),{code:'corrupt_scout_supper'});
});
