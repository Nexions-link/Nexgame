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
import {localToNormal} from '../spherical-pve.js';
import {NARACHE_SMOKEHOUSE as at,SMOKED_PERCH as food,SMOKEHOUSE_DURATION as duration} from '../../planet-test/narache-smokehouse.js';
const connectionString=process.env.NGW_PROGRESS_TEST_DATABASE;
const wait=async(events,predicate)=>{
 for(let i=0;i<200;i++){
  const found=events.find(predicate);if(found)return found;
  await delay(10);
 }
 throw Error('Timed out waiting for smokehouse result');
};
test('smokehouse uses shared world but private resumable jobs and monotonic receipts',
 {skip:!connectionString,timeout:24000},async()=>{
 const target=new URL(connectionString);
 assert.ok(['127.0.0.1','localhost','[::1]'].includes(target.hostname)&&/test|ci/i.test(target.pathname));
 const pool=new pg.Pool({connectionString,max:5,ssl:false});
 const http=createServer(),wss=new WebSocketServer({server:http}),world=createSphericalWorld();
 let now=10_000;
 const economyStore=createEconomyStore({pool,smokehouseNow:()=>now}),progressStore=createProgressStore({pool});
 const fixtures=new Map(),ids=[],sockets=[],drains=[];
 const normal=localToNormal(at.x,at.z,261);
 const quests={fishing:{stage:2,skill:8,questFish:2},campCooking:{skill:3},highWatch:{stage:3}};
 try{
  for(const name of ['001_accounts_characters.sql','002_auth_rate_limits.sql','003_progress_event_ledger.sql',
   '004_economy_quests.sql','005_mentor_evidence.sql'])
   await pool.query(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
  for(const role of ['/owner','/neighbor']){
   const key=randomUUID().slice(0,8);
   const {id:accountId}=(await pool.query(
    "INSERT INTO ngw_accounts(username,password_hash) VALUES($1,'CI-only-test') RETURNING id",['smoke'+key])).rows[0];
   ids.push(accountId);
   const nickname='Окунь '+key;
   const {id:characterId}=(await pool.query('INSERT INTO ngw_characters(account_id,nickname) VALUES($1,$2) RETURNING id',
    [accountId,nickname])).rows[0];
   const inventory=[{id:food.ingredient,qty:4},...Array(11).fill(null)];
   await pool.query('INSERT INTO ngw_character_progress(character_id,level,health,quests,inventory,position_normal) VALUES($1,6,90,$2::jsonb,$3::jsonb,$4::jsonb)',
    [characterId,JSON.stringify(quests),JSON.stringify(inventory),JSON.stringify(normal)]);
   fixtures.set(role,{accountId,characterId,nickname});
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
   const ws=new WebSocket('ws://127.0.0.1:'+http.address().port+role),events=[];
   sockets.push(ws);
   ws.on('message',raw=>events.push(JSON.parse(String(raw))));
   await new Promise((resolve,reject)=>{ws.once('open',resolve);ws.once('error',reject);});
   await delay(45);
   const send=o=>ws.send(JSON.stringify(o));
   send({type:'join',normal,radius:261,heading:0});
   const welcome=await wait(events,e=>e.type==='welcome');
   return {ws,send,events,welcome};
  }
  async function invoke(conn,args){
   const requestId=args.requestId??randomUUID(),after=conn.events.length;
   conn.send({type:'economyAction',kind:'naracheSmokehouse',...args,requestId});
   for(let i=0;i<200;i++){
    const found=conn.events.slice(after).find(e=>e.type==='economyResult'&&e.requestId===requestId);
    if(found)return found;
    await delay(10);
   }
   throw Error('Timed out waiting for action acknowledgement');
  }
  const neighbor=await connect('/neighbor');
  let owner=await connect('/owner');
  const load={action:'load',qty:3,serial:1,requestId:randomUUID()},take={action:'collect',serial:2,requestId:randomUUID()};
  assert.equal((await invoke(owner,load)).job.readyAt,now+duration);
  assert.equal((await invoke(owner,load)).applied,false);
  assert.equal((await invoke(neighbor,{action:'collect',serial:1})).reason,'smokehouse_empty');
  const early=await invoke(owner,{...take,readyAt:1,serverNow:1e12});
  assert.equal(early.reason,'smokehouse_not_ready');
  assert.equal(neighbor.events.some(e=>e.progress?.quests?.naracheSmokehouse||e.job),false);
  const closed=new Promise(resolve=>owner.ws.once('close',resolve));
  owner.ws.close();await closed;await drains[1]();
  now+=duration;
  owner=await connect('/owner');
  assert.deepEqual(owner.welcome.progress.quests.naracheSmokehouse,{readyAt:now,qty:3});
  const result=await invoke(owner,take);
  assert.equal(result.ok,true);
  assert.deepEqual(result.item,{id:food.id,qty:3});
  assert.equal((await invoke(owner,take)).applied,false);
  assert.equal((await invoke(owner,load)).reason,'stale_smoking_request');
  const responseId=randomUUID();
  owner.send({type:'economyAction',kind:'eatSmokedPerch',serial:1,requestId:responseId});
  assert.equal((await wait(owner.events,e=>e.type==='economyResult'&&e.requestId===responseId)).ok,true);
  const f=fixtures.get('/owner'),saved=await progressStore.load(f.accountId,f.characterId);
  assert.equal(saved.quests.naracheSmokehouse,undefined);
  assert.deepEqual(saved.quests.fishing,quests.fishing);
  assert.deepEqual(saved.quests.highWatch,quests.highWatch);
  assert.equal(saved.quests.campCooking.skill,4);
  assert.equal(saved.inventory.find(x=>x?.id===food.ingredient).qty,1);
  assert.equal(saved.inventory.find(x=>x?.id===food.id).qty,2);
  assert.ok(saved.health>=122);
 }finally{
  for(const ws of sockets)ws.terminate();
  await new Promise(resolve=>wss.close(resolve));
  http.close();world.close();
  await Promise.all(drains.map(drain=>drain()));
  try{if(ids.length)await pool.query('DELETE FROM ngw_accounts WHERE id=ANY($1::uuid[])',[ids]);}
  finally{await pool.end();}
 }
});
