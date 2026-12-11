import test from 'node:test';
import assert from 'node:assert/strict';
import {createAccountEconomyDispatcher} from '../account-economy-dispatch.js';

test('northScout crosses with trusted receipt time and position even after queue wait',async t=>{
 let now=50_000, runQueued;
 t.mock.method(Date,'now',()=>now);
 const player={accountId:'owner',characterId:'hero',savedRevision:5,
  normal:[0,0,1],radius:261,hp:100,lastCombatAt:0};
 let received;
 const published=[],events=[];
 const d=createAccountEconomyDispatcher({player,progressStore:{},
  economyStore:{northScoutAction:async args=>{received=args;return {progress:{revision:7}}}},
  queueSave:work=>new Promise((resolve,reject)=>{runQueued=()=>work().then(resolve,reject)}),
  publishProgress:(r,kind)=>published.push([r.progress.revision,kind]),send:e=>events.push(e)});
 const pending=d.invoke('northScout',{action:'cross',receivedAt:999999,
  context:{normal:[1,0,0]},accountId:'forged',characterId:'other',expectedRevision:99,requestId:'A'});
 now+=20_000;player.normal=[0,1,0];player.savedRevision=6;
 await runQueued();await pending;
 assert.equal(received.receivedAt,50_000);
 assert.equal(received.accountId,'owner');assert.equal(received.characterId,'hero');
 assert.equal(received.expectedRevision,6);assert.deepEqual(received.context.normal,[0,0,1]);
 assert.deepEqual(published,[[7,'northScout']]);
 assert.deepEqual(events,[{type:'economyResult',ok:true,kind:'northScout',requestId:'A',signal:null}]);
});

test('northScout arm resurfaces server window without another progress update',async()=>{
 const events=[];
 const d=createAccountEconomyDispatcher({player:{accountId:'a',characterId:'b',normal:[0,0,1],radius:261,hp:90},
  progressStore:{},economyStore:{northScoutAction:async ()=>
    ({progress:{revision:3},applied:false,signal:{armedAt:10_000,serverNow:12_103}})},
  queueSave:work=>work(),publishProgress:()=>assert.fail('read-only window refresh'),send:e=>events.push(e)});
 await d.invoke('northScout',{action:'arm'});
 assert.equal(events[0].ok,true);
 assert.deepEqual(events[0].signal,{armedAt:10_000,serverNow:12_103});
 await d.invoke('northScout',{action:'fallback'});
 assert.equal(events[1].reason,'north_scout_invalid_action');
});
