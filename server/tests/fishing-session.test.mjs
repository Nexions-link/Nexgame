import test from 'node:test';
import assert from 'node:assert/strict';
import {createFishingSession} from '../fishing-session.js';

function setup(){
 let now=10000;
 const events=[],player={hp:40,lastCombatAt:0,radius:261,normal:[0,0,1],moving:false,mountState:'foot'};
 const cast={origin:[...player.normal],id:'private-receipt',spotId:'west-reeds',roll:17,biteAt:13000,expiresAt:15200};
 const session=createFishingSession({player,send:event=>events.push(event),clock:()=>now});
 return {events,player,cast,session,time(ms){now=ms;}};
}
test('bite is sent once at the moment it happens; packet never discloses roll, timing or receipt',()=>{
 const {session,cast,events,time}=setup();
 session.begin(cast);
 session.tick(12999);
 assert.deepEqual(events,[{type:'economyResult',kind:'fishingState',ok:true,phase:'waiting',spotId:'west-reeds'}]);
 time(13000);session.tick();session.tick();
 assert.equal(events.length,2);
 assert.deepEqual(events[1],{...events[0],phase:'bite'});
 assert.deepEqual(session.take(),{cast,now:13000});
 assert.throws(()=>session.take(),{code:'fishing_no_cast'});
});
test('early strike and the end of the bite window never grant a catch',()=>{
 const {session,cast,time,events}=setup();
 session.begin(cast);
 assert.throws(()=>session.take(),{code:'fishing_too_early'});
 assert.throws(()=>session.take(),{code:'fishing_no_cast'});
 session.begin(cast);
 time(15200);session.tick();
 assert.equal(events.at(-1).reason,'fishing_bite_missed');
 assert.throws(()=>session.take(),{code:'fishing_no_cast'});
});
test('movement, combat, and disconnect discard the current private cast',()=>{
 for(const [key,value,reason] of [['moving',true,'fishing_moved'],['hp',0,'fishing_combat'],['mountState','riding','fishing_mounted']]){
  const {session,cast,player,events}=setup();
  session.begin(cast);player[key]=value;session.tick();
  assert.equal(events.at(-1).reason,reason);
  assert.throws(()=>session.take(),{code:'fishing_no_cast'});
 }
 const {session,cast,events}=setup();
 session.begin(cast);session.close();session.tick(13000);
 assert.equal(events.length,1);
 assert.throws(()=>session.begin(cast),{code:'fishing_session_closed'});
});
