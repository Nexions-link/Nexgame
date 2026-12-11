import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import pg from 'pg';
import {WebSocket,WebSocketServer} from 'ws';
import {createSphericalWorld} from '../spherical-world.js';
import {createEconomyStore} from '../economy-store.js';
import {createProgressStore} from '../progress-store.js';
import {requiredExperience} from '../progress-rules.js';
import {highWatchNormal} from '../high-watch-escort.js';
import {localToNormal,normalToLocal} from '../spherical-pve.js';
import {HIGH_WATCH_STOP as bend,HIGH_WATCH_DISTANCE as end,HIGH_WATCH_ROPE as rope,HIGH_WATCH_REWARD as reward} from '../../planet-test/high-watch-trail.js';
const connectionString=process.env.NGW_PROGRESS_TEST_DATABASE,R=261;
const wait=async(events,predicate)=>{
 for(let i=0;i<200;i++){
  const found=events.find(predicate);if(found)return found;
  await delay(10);
 }
 throw Error('Timed out waiting for escort integration event');
};
test('two authenticated sockets: level-up handoff, owner-only escort, bend reconnect and one reward',
 {skip:!connectionString,timeout:30000},async()=>{
 const pool=new pg.Pool({connectionString,max:5,ssl:false});
 const http=createServer(),wss=new WebSocketServer({server:http}),world=createSphericalWorld();
 const economyStore=createEconomyStore({pool}),progressStore=createProgressStore({pool});
 const ids=[],sockets=[],fixtures=new Map(),drains=[];
 try{
  for(const name of ['001_accounts_characters.sql','002_auth_rate_limits.sql','003_progress_event_ledger.sql',
   '004_economy_quests.sql','005_mentor_evidence.sql'])
   await pool.query(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
  const northScout={stage:3,route:'ridge',armedAt:null},expedition={stage:2,visited:[false,false,false]};
  for(const [role,level,experience,quests] of [
   ['guide',5,requiredExperience(5)-100,{northScout,expedition}],
   ['guest',5,0,{expedition}]]){
   const key=randomUUID().slice(0,8);
   const {id:accountId}=(await pool.query(
    "INSERT INTO ngw_accounts(username,password_hash) VALUES($1,'CI-only-test') RETURNING id",['watch'+key])).rows[0];
   ids.push(accountId);
   const nickname='Дозор '+key;
   const {id:characterId}=(await pool.query('INSERT INTO ngw_characters(account_id,nickname) VALUES($1,$2) RETURNING id',
    [accountId,nickname])).rows[0];
   await pool.query('INSERT INTO ngw_character_progress(character_id,level,experience,quests,position_normal) VALUES($1,$2,$3,$4::jsonb,$5::jsonb)',
    [characterId,level,experience,JSON.stringify(quests),JSON.stringify(highWatchNormal(0))]);
   fixtures.set('/'+role,{accountId,characterId,nickname});
  }
  wss.on('connection',async(ws,req)=>{
   try{
    const fixture=fixtures.get(req.url);
    const progress=await progressStore.load(fixture.accountId,fixture.characterId);
    drains.push(world.attach(ws,{trustedCharacter:{...fixture,progress},progressStore,economyStore}).drain);
   }catch{ws.close(1011);}
  });
  await new Promise(resolve=>http.listen(0,'127.0.0.1',resolve));
  async function connect(role){
   const ws=new WebSocket('ws://127.0.0.1:'+http.address().port+'/'+role),events=[];
   sockets.push(ws);
   ws.on('message',raw=>events.push(JSON.parse(String(raw))));
   await new Promise((resolve,reject)=>{ws.once('open',resolve);ws.once('error',reject);});
   await delay(45);
   const send=o=>ws.send(JSON.stringify(o));
   send({type:'join',normal:highWatchNormal(0),heading:0,radius:R});
   const welcome=await wait(events,e=>e.type==='welcome');
   return {ws,send,events,welcome,actor:world.players.get(welcome.id)};
  }
  const action=(conn,kind,action,extra={})=>{
   const requestId=randomUUID();
   conn.send({type:'economyAction',kind,action,requestId,...extra});
   return wait(conn.events,e=>e.type==='economyResult'&&e.requestId===requestId);
  };
  // Fixture positions speed up interaction/transaction coverage only. Browser
  // QA must still walk the route using real movement and touch controls.
  const at=(actor,n)=>Object.assign(actor,normalToLocal(n,R),{normal:n});
  function walkLeg(conn,start,stop){
   for(let i=1;i<=140;i++){
    at(conn.actor,highWatchNormal(Math.min(stop,start+2+i*.34)));
    world.tickOnce(.2);
   }
  }
  let guide=await connect('guide');
  const guest=await connect('guest');
  assert.equal((await action(guide,'highWatch','accept')).ok,false);
  assert.equal((await action(guide,'northScout','finish',{symbol:'peak'})).ok,true);
  const oldDone=await wait(guide.events,e=>e.type==='progressSaved'&&e.source==='northScout');
  assert.equal(oldDone.progress.level,6);
  assert.equal(oldDone.progress.quests.northScout.stage,4);
  assert.equal((await action(guide,'highWatch','accept')).ok,true,'No reconnect to begin after level-up');
  assert.equal((await wait(guide.events,e=>e.type==='highWatchEscort')).escort.phase,'first-leg');
  at(guest.actor,highWatchNormal(12));
  assert.equal((await action(guest,'highWatch','release-rope',{escortPhase:'checkpoint'})).ok,false);
  assert.equal((await action(guide,'highWatch','release-rope',{escortPhase:'checkpoint',context:{normal:localToNormal(rope.x,rope.z,R)}})).reason,'high_watch_scout_not_at_bend');
  at(guide.actor,highWatchNormal(12));
  world.tickOnce(.2);
  assert.ok((await wait(guide.events,e=>e.escort?.waiting)).escort.meters<=1.35);
  walkLeg(guide,0,bend);
  await wait(guide.events,e=>e.escort?.phase==='checkpoint');
  assert.equal((await action(guide,'highWatch','release-rope')).reason,'interaction_too_far');
  at(guide.actor,localToNormal(rope.x,rope.z,R));
  assert.equal((await action(guide,'highWatch','release-rope')).ok,true);
  await wait(guide.events,e=>e.escort?.phase==='second-leg');
  assert.ok(guest.events.some(e=>e.type==='snapshot'&&e.players.some(p=>p.id===guide.welcome.id)));
  assert.equal(guest.events.some(e=>e.type==='highWatchEscort'),false);
  const closed=new Promise(resolve=>guide.ws.once('close',resolve));
  guide.ws.close();await closed;
  await drains[0]();
  guide=await connect('guide');
  assert.equal(guide.welcome.progress.quests.highWatch.stage,2);
  assert.deepEqual((await wait(guide.events,e=>e.type==='highWatchEscort')).escort.normal,highWatchNormal(bend));
  assert.equal((await action(guide,'highWatch','finish',{escortPhase:'arrived'})).ok,false);
  walkLeg(guide,bend,end);
  await wait(guide.events,e=>e.escort?.phase==='arrived');
  const receipts=await Promise.all([action(guide,'highWatch','finish'),action(guide,'highWatch','finish')]);
  assert.equal(receipts.filter(x=>x.ok).length,1);
  const owner=fixtures.get('/guide'),saved=await progressStore.load(owner.accountId,owner.characterId);
  assert.equal(saved.gold,oldDone.progress.gold+reward.gold);
  assert.equal(saved.quests.highWatch.stage,3);
  assert.deepEqual(saved.quests.expedition,expedition);
  assert.equal(saved.quests.northScout.stage,4);
  assert.equal((await pool.query("SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key='high-watch:shelter:v1'",[owner.characterId])).rowCount,1);
  const other=fixtures.get('/guest');
  assert.deepEqual((await progressStore.load(other.accountId,other.characterId)).quests,{expedition});
 }finally{
  for(const ws of sockets)ws.terminate();
  await new Promise(resolve=>wss.close(resolve));
  http.close();world.close();
  await Promise.all(drains.map(drain=>drain()));
  try{if(ids.length)await pool.query('DELETE FROM ngw_accounts WHERE id=ANY($1::uuid[])',[ids]);}
  finally{await pool.end();}
 }
});
