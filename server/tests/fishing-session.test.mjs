import test from 'node:test';
import assert from 'node:assert/strict';
import {createFishingSession} from '../fishing-session.js';

function setup(){
 let now=10000;
 const events=[],player={hp:40,lastCombatAt:0,radius:261,normal:[0,0,1],moving:false,mountState:'foot'};
 const spot={waterX:18,waterZ:22,carpWeight:17};
 const cast={origin:[...player.normal],id:'private-receipt',spot,roll:17,biteAt:13000,expiresAt:15200};
 const session=createFishingSession({player,send:event=>events.push(event),clock:()=>now});
 return {events,player,cast,spot,session,time(ms){now=ms;},
  sit(){session.prepare(spot,player.normal);now+=480;}};
}
test('bite is sent once; the caster must sit before casting and never sees private odds',()=>{
 const {session,cast,events,time,sit}=setup();
 assert.throws(()=>session.begin(cast),{code:'fishing_not_seated'});
 sit();time(10479);
 assert.throws(()=>session.begin(cast),{code:'fishing_seating'});
 time(10480);session.begin(cast);
 session.tick(12999);
 const state={type:'economyResult',kind:'fishingState',ok:true,spot:{waterX:18,waterZ:22}};
 assert.deepEqual(events,[{...state,phase:'seated'},{...state,phase:'waiting'}]);
 time(13000);session.tick();session.tick();
 assert.deepEqual(events[2],{...state,phase:'bite'});
 assert.equal(events.length,3);
 assert.deepEqual(session.take(),{cast,now:13000});
 assert.throws(()=>session.take(),{code:'fishing_no_cast'});
 session.assertCanStart(); // can recast without standing
});
test('early strike and a missed bite empty the cast, not the chair',()=>{
 const {session,cast,time,events,sit}=setup();
 sit();session.begin(cast);
 assert.throws(()=>session.take(),{code:'fishing_too_early'});
 assert.throws(()=>session.take(),{code:'fishing_no_cast'});
 session.begin(cast);
 time(15200);session.tick();
 assert.equal(events.at(-1).reason,'fishing_bite_missed');
 assert.equal(events.at(-1).phase,'seated');
 assert.throws(()=>session.take(),{code:'fishing_no_cast'});
 session.cancel();assert.equal(events.at(-1).phase,'idle');
});
test('movement, combat, mounting and disconnect discard the current seat and any cast',()=>{
 for(const [key,value,reason] of [['moving',true,'fishing_moved'],['hp',0,'fishing_combat'],['mountState','riding','fishing_mounted']]){
  const {session,player,events,sit}=setup();
  sit();player[key]=value;session.tick();
  assert.equal(events.at(-1).reason,reason);
  assert.equal(events.at(-1).phase,'idle');
  assert.throws(()=>session.take(),{code:'fishing_no_cast'});
 }
 const {session,cast,events,sit}=setup();
 sit();session.begin(cast);session.close();session.tick(13000);
 assert.equal(events.length,2);
 assert.throws(()=>session.begin(cast),{code:'fishing_session_closed'});
});
