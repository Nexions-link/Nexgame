import test from 'node:test';
import assert from 'node:assert/strict';
import {localToNormal} from '../spherical-pve.js';
import {acceptNorthScout as accept,chooseNorthScoutRoute as choose,armNorthScoutSignal as arm,
 clearNorthScoutCrossing as cross,recordNorthScoutRidge as read,finishNorthScout as finish,readNorthScout}
 from '../north-scout-survey.js';
import {NORTH_SCOUT_CAMP as camp,NORTH_SCOUT_FORK as fork,NORTH_SCOUT_CROSSING as bridge,
 NORTH_SCOUT_RIDGE_MARK as mark,NORTH_SCOUT_SUPPLY as supply} from '../../planet-test/north-scout-survey.js';
const ctx=(p,more={})=>({normal:localToNormal(p.x,p.z,261),radius:261,inCombat:false,...more});
const fresh=()=>({worldRadius:261,level:5,experience:0,health:170,equipment:{},gold:21,
 quests:{expedition:{stage:2,visited:[false,false,false]}}});
test('short route uses server clock and permits timing retry; reward only once',()=>{
 const old=fresh();
 assert.deepEqual(readNorthScout(old),{stage:0,route:null,armedAt:null});
 const s=accept(old,ctx(camp));
 assert.throws(()=>choose(s,ctx(supply),'crossing'),{code:'interaction_too_far'});
 const a=choose(s,ctx(fork),'crossing');
 assert.throws(()=>cross(a,ctx(bridge),123456),{code:'north_scout_wait_for_signal'});
 const b=arm(a,ctx(bridge),1000);
 assert.equal(arm(b,ctx(bridge),2000),b);
 assert.throws(()=>cross(b,ctx(bridge),3099),{code:'north_scout_wait_for_signal'});
 assert.throws(()=>cross(b,ctx(bridge),8501),{code:'north_scout_wait_for_signal'});
 const retry=arm(b,ctx(bridge),9000);
 assert.throws(()=>cross(retry,ctx(supply),11100),{code:'interaction_too_far'});
 const cleared=cross(retry,ctx(bridge),11100);
 assert.deepEqual(cleared.quests.expedition,old.quests.expedition);
 assert.throws(()=>finish(cleared,ctx(bridge)),{code:'interaction_too_far'});
 const {next,event}=finish(cleared,ctx(supply));
 assert.equal(next.quests.northScout.stage,4);assert.equal(next.gold,53);
 assert.equal(event.eventKey,'north-scout:depot:v1');
 assert.throws(()=>finish(next,ctx(supply)),{code:'north_scout_wrong_stage'});
});
test('ridge requires the right marker and symbol, and progress survives reload',()=>{
 const s=choose(accept(fresh(),ctx(camp)),ctx(fork),'ridge');
 assert.throws(()=>arm(s,ctx(bridge),100),{code:'north_scout_wrong_stage'});
 assert.throws(()=>finish(s,ctx(supply),'peak'),{code:'north_scout_wrong_stage'});
 assert.throws(()=>read(s,ctx(bridge)),{code:'interaction_too_far'});
 const seen=JSON.parse(JSON.stringify(read(s,ctx(mark))));
 assert.throws(()=>finish(seen,ctx(supply),'water'),{code:'north_scout_wrong_symbol'});
 const {next,event}=finish(seen,ctx(supply),'peak');
 assert.equal(event.xp,180);assert.equal(next.quests.northScout.route,'ridge');
});
test('legacy saves and other characters do not inherit timing or quest flags',()=>{
 const hero=fresh(),other=fresh();
 assert.throws(()=>accept({...hero,level:4},ctx(camp)),{code:'north_scout_not_available'});
 assert.throws(()=>accept(hero,ctx(camp,{inCombat:true})),{code:'untrusted_interaction_context'});
 const q=choose(accept(hero,ctx(camp)),ctx(fork),'crossing');
 assert.throws(()=>arm(q,ctx(bridge),NaN),{code:'north_scout_bad_clock'});
 assert.equal(readNorthScout(other).stage,0);
 assert.equal(hero.quests.northScout,undefined);
 assert.throws(()=>readNorthScout({...hero,quests:{northScout:{stage:3,route:'ridge',armedAt:23}}}),
  {code:'corrupt_north_scout_quest'});
});
