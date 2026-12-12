import {SMOKED_PERCH,validSmokehouseBatch} from '../planet-test/narache-smokehouse.js';
import {loadSmokehouse,collectSmokehouse,readSmokehouseJob} from './narache-smokehouse-rules.js';
import {highWatchTransition} from './high-watch-quest.js';
// Isolated server-only PostgreSQL economy. No HTTP or WebSocket routes.
// The controlling world server must authenticate/resolve the character and
// supply a validated live position, combat state and gather interaction.
import {acceptNorthScout,chooseNorthScoutRoute,armNorthScoutSignal,clearNorthScoutCrossing,
 recordNorthScoutRidge,finishNorthScout} from './north-scout-survey.js';
import {acceptScoutSupper,finishScoutSupper} from './scout-supper.js';
import {acceptForestCache,openForestCache,finishForestCache} from './forest-cache-quest.js';
import {createHash,randomUUID} from 'node:crypto';
import {acceptExpedition,arriveExpedition,discoverExpedition,finishExpedition} from './expedition-quest.js';
import {acceptForestHunt,reportForestHunt,inspectForestDen,finishForestHunt} from './forest-hunt-quest.js';
import {NARACHE_BROTH,NARACHE_DACE} from '../planet-test/camp-cooking-data.js';
import {brewNaracheBroth,eatNaracheBroth,grillNaracheDace,eatNaracheDace,eatSmokedPerch,validCampCookingBatch} from './camp-cooking-rules.js';
import {learnFishing,requireFishingShore,startFishingCast,reelFishingCast,finishFishingQuest} from './fishing-rules.js';
import {acceptMountQuest,inspectMountTracks,finishMountQuest} from './mount-quest.js';
import {createResilientPgPool} from './postgres-pool.js';
import {createProgressStore} from './progress-store.js';
import {exchangeTradeProgress} from './player-trade-rules.js';
import {acceptBanditQuest,turnInBanditQuest,acceptBanditChiefQuest,turnInBanditChiefQuest,
 acceptBanditWeaponsQuest,turnInBanditWeaponsQuest,requireBanditWeaponAvailable} from './bandit-quest.js';
import {BANDIT_WEAPON_CAST_SECONDS,BANDIT_WEAPON_RESPAWN_SECONDS,banditWeaponNode} from '../planet-test/bandit-weapons.js';
import {GATHER_CAST_SECONDS,GATHER_RESPAWN_SECONDS} from '../planet-test/gather-world.js';
import {assertCharacterId,validateKillCredit,ProgressError} from './progress-rules.js';
import {creatureById,creatureKillReward} from '../planet-test/creature-registry.js';
import {CORPSE_COIN_ID,isValidCorpseCoins} from '../planet-test/creature-types.js';
import {CORPSE_LOOT_RANGE} from '../planet-test/interaction-targeting.js';
import {
 ECONOMY_CHEST_ID,ECONOMY_CHEST,ECONOMY_HERBALIST,
 ECONOMY_VENDOR,
 getGatherQuest,acceptGatherQuest,gatherNode,requireGatherAvailable,
 acceptMentorQuest,certifyMentorKill,certifyMentorInteraction,turnInMentorQuest,
 requireServerProximity,addOwnedStacks,buyFromMerchant,sellToMerchant,discardInventoryStack,
 turnInGatherQuest,moveSharedChest
} from './economy-rules.js';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail=(code,status=409)=>{throw new ProgressError(code,status)};
const revision= (state,expected)=>{
 if(state.revision!==expected)fail('stale_revision');
};
export function createEconomyStore({pool:externalPool,
 connectionString=process.env.DATABASE_URL,worldRunId=randomUUID(),northScoutNow=Date.now,smokehouseNow=Date.now}={}){
 if(!externalPool&&!connectionString)throw Error('Economy store requires DATABASE_URL');
 const pool=externalPool||createResilientPgPool({
  connectionString,connectionTimeoutMillis:6000,idleTimeoutMillis:30000,
  max:3,ssl:{rejectUnauthorized:true}
 },{label:'economy'});
 const progress=createProgressStore({pool});
 const transaction=(args,handler)=>progress.trustedTransaction(
  args.accountId,args.characterId,args.expectedRevision,handler);
 async function ping(){await pool.query('SELECT 1 AS ok');return true}
 async function exchangePlayers({participants,offers,validate}){
  return progress.trustedPairTransaction(participants,async({states})=>{
   validate?.();
   return {next:exchangeTradeProgress(states,offers),beforeCommit:validate};
  });
 }
 async function ready(){
  const {rows}=await pool.query(
   "SELECT to_regclass('public.ngw_shared_chests') IS NOT NULL AS chest,"+
   "to_regclass('public.ngw_economy_receipts') IS NOT NULL AS receipts,"+
   "to_regclass('public.ngw_gather_nodes') IS NOT NULL AS nodes,"+
   "to_regclass('public.ngw_gather_casts') IS NOT NULL AS casts,to_regclass('public.ngw_mentor_kill_evidence') IS NOT NULL AS mentor");
  return Object.values(rows[0]||{}).every(Boolean);
 }
 function receiptDetails(args,kind,payload){
  if(typeof args.requestId!=='string'||!UUID.test(args.requestId))
   fail('invalid_request_id',400);
  return {kind,digest:createHash('sha256').update(JSON.stringify({kind,payload})).digest()};
 }
 async function executeReceipt(args,kind,payload,perform){
  const {digest}=receiptDetails(args,kind,payload);
  return transaction(args,async({client,state,save})=>{
   const prior=await client.query(
    'SELECT action_kind,payload_digest FROM ngw_economy_receipts WHERE character_id=$1 AND request_id=$2',
    [args.characterId,args.requestId]);
   if(prior.rowCount){
    const known=prior.rows[0];
    if(known.action_kind!==kind||!known.payload_digest.equals(digest))
     fail('idempotency_key_conflict');
    return {applied:false,reason:'duplicate',progress:state};
   }
   revision(state,args.expectedRevision);
   const operation=await perform({client,state});
   await client.query(
    'INSERT INTO ngw_economy_receipts(character_id,request_id,action_kind,payload_digest) VALUES($1,$2,$3,$4)',
    [args.characterId,args.requestId,kind,digest]);
   const saved=await save(operation.next);
   return {applied:true,progress:saved,...operation.result};
  });
 }
 // Corpse rewards live only for the current server-world epoch and mob life.
 // The :corpse suffix excludes older kills already auto-granted to inventory.
 function corpseKey({mobId,life,radius}){
  const spec=creatureById(mobId);
  if(!spec)fail('unknown_mob');
  return validateKillCredit({type:'killCredit',mobId,life,
   xp:creatureKillReward(spec).xp,gold:0,loot:[]},radius,worldRunId).eventKey+':corpse';
 }
 function checkCorpse(state,args){
  const corpse=args.corpse;
  if(!corpse||corpse.radius!==state.worldRadius)fail('corpse_unavailable');
  requireServerProximity(state,{...args.context,inCombat:false},corpse,CORPSE_LOOT_RANGE);
  return corpseKey(corpse);
 }
 async function readCorpseLoot(args){
  const state=await progress.load(args.accountId,args.characterId);
  const key=checkCorpse(state,args);
  const {rows}=await pool.query(
   'SELECT loot FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
   [args.characterId,key]);
  return {loot:rows[0]?.loot||[]};
 }
 async function takeCorpseLoot(args){
  const key=corpseKey(args.corpse),itemId=args.itemId??null;
  if(itemId!==null&&typeof itemId!=='string')fail('invalid_loot_item');
  return transaction(args,async({client,state,save})=>{
   checkCorpse(state,args);
   const {rows}=await client.query(
    'SELECT loot FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2 FOR UPDATE',
    [args.characterId,key]);
   if(!rows.length)fail('corpse_not_owned');
   // The locked transaction removes pending stacks and grants inventory
   // together. A retried command cannot grant the same stack twice.
   if(!rows[0].loot.length||(itemId!==null&&!rows[0].loot.some(row=>row.id===itemId)))
    return {applied:false,progress:state,loot:rows[0].loot,taken:[]};
   revision(state,args.expectedRevision);
   let inventory=state.inventory,remaining=[],taken=[],gold=state.gold;
   for(const row of rows[0].loot){
    if(itemId!==null&&row.id!==itemId){remaining.push(row);continue;}
    try{
     if(row.id===CORPSE_COIN_ID){
      if(!isValidCorpseCoins(row))fail('invalid_loot_item');
      if(gold>2147483647-row.qty)fail('gold_overflow');
      gold+=row.qty;taken.push(row);
     }else{inventory=addOwnedStacks(inventory,[row]);taken.push(row)}
    }
    catch(error){if(error.code!=='inventory_full')throw error;remaining.push(row)}
   }
   if(!taken.length)fail(rows[0].loot.length?'inventory_full':'corpse_empty');
   await client.query(
    'UPDATE ngw_progress_events SET loot=$3::jsonb,gold_granted=gold_granted+$4 WHERE character_id=$1 AND event_key=$2',
    [args.characterId,key,JSON.stringify(remaining),gold-state.gold]);
   return {applied:true,progress:await save({...state,inventory,gold}),loot:remaining,taken};
  });
 }
 async function buy(args){
  const {itemId,qty,context}=args;
  return executeReceipt(args,'merchant_buy',{itemId,qty},async({state})=>({
   next:buyFromMerchant(state,{itemId,qty},context)
  }));
 }
 async function sell(args){
  const {bagSlot,qty,context}=args;
  return executeReceipt(args,'merchant_sell',{bagSlot,qty},async({state})=>({
   next:sellToMerchant(state,{bagSlot,qty},context)
  }));
 }
 async function discard(args){
  const {bagSlot,itemId,qty}=args;
  // The trusted progress revision serializes deletes and rejects replays.
  // No production receipt-table migration is needed.
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {applied:true,progress:await save(discardInventoryStack(state,{bagSlot,itemId,qty}))};
  });
 }
 async function readChest({accountId,characterId,context}){
  assertCharacterId(accountId);assertCharacterId(characterId);
  const state=await progress.load(accountId,characterId);
  requireServerProximity(state,context,ECONOMY_CHEST,ECONOMY_CHEST.range);
  const {rows}=await pool.query(
   'SELECT revision,slots FROM ngw_shared_chests WHERE chest_id=$1',[ECONOMY_CHEST_ID]);
  if(!rows.length)fail('shared_chest_missing',503);
  return {revision:Number(rows[0].revision),slots:rows[0].slots};
 }
 async function readChestStatus(){
   // Public occupancy only. Inventory item IDs remain on the protected route.
   const {rows}=await pool.query(
    'SELECT revision,slots FROM ngw_shared_chests WHERE chest_id=$1',[ECONOMY_CHEST_ID]);
   if(!rows.length)fail('shared_chest_missing',503);
   return {revision:Number(rows[0].revision),
    occupied:rows[0].slots.filter(Boolean).length,total:ECONOMY_CHEST.slots};
  }
  async function moveChest(args){
  const {action,slot,context}=args;
  const kind=action==='deposit'?'chest_deposit':
   action==='withdraw'?'chest_withdraw':null;
  if(!kind)fail('invalid_chest_action',400);
  return executeReceipt(args,kind,{action,slot},async({client,state})=>{
   const result=await client.query(
    'SELECT revision,slots FROM ngw_shared_chests WHERE chest_id=$1 FOR UPDATE',
    [ECONOMY_CHEST_ID]);
   if(!result.rowCount)fail('shared_chest_missing',503);
   const original=result.rows[0];
   const moved=moveSharedChest(state,original.slots,{action,slot},context);
   const updated=await client.query(
    "UPDATE ngw_shared_chests SET slots=$2::jsonb,revision=revision+1,updated_at=now() WHERE chest_id=$1 RETURNING revision",
    [ECONOMY_CHEST_ID,JSON.stringify(moved.slots)]);
   return {next:moved.next,result:{
    chest:{revision:Number(updated.rows[0].revision),slots:moved.slots},
    item:moved.item
   }};
  });
 }
 async function acceptGather(args){
  const {context}=args;
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   requireServerProximity(state,context,ECONOMY_HERBALIST,ECONOMY_HERBALIST.range);
   const next=acceptGatherQuest(state);
   return {progress:await save(next)};
  });
 }
 async function startGather(args){
  const {stage,index,context}=args;
  const node=gatherNode(stage,index);
  return transaction(args,async({client,state})=>{
   revision(state,args.expectedRevision);
   requireGatherAvailable(state,node,context);
   await client.query(
    'INSERT INTO ngw_gather_nodes(node_id) VALUES($1) ON CONFLICT DO NOTHING',
    [node.nodeId]);
   const {rows}=await client.query(
    "SELECT ready_at<=now() AS ready FROM ngw_gather_nodes WHERE node_id=$1 FOR UPDATE",
    [node.nodeId]);
   if(!rows[0]?.ready)fail('gather_node_respawning');
   await client.query(
    ["INSERT INTO ngw_gather_casts(character_id,node_id,started_at,expires_at)",
     "VALUES($1,$2,now(),now()+INTERVAL '20 seconds')",
     "ON CONFLICT(character_id) DO UPDATE SET node_id=$2,started_at=now(),",
     "expires_at=now()+INTERVAL '20 seconds'"].join(' '),
    [args.characterId,node.nodeId]);
   return {started:true,nodeId:node.nodeId,castMs:GATHER_CAST_SECONDS*1000};
  });
 }
 async function finishGather(args){
  const {stage,index,context}=args;
  const node=gatherNode(stage,index);
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   requireGatherAvailable(state,node,context);
   const casting=await client.query(
    ["SELECT node_id,now()>=started_at+($2::double precision * INTERVAL '1 second') AS finished,",
     "expires_at>now() AS active FROM ngw_gather_casts",
     "WHERE character_id=$1 FOR UPDATE"].join(' '),
    [args.characterId,GATHER_CAST_SECONDS]);
   if(!casting.rowCount||casting.rows[0].node_id!==node.nodeId)
    fail('gather_cast_not_started');
   if(!casting.rows[0].active)fail('gather_cast_expired');
   if(!casting.rows[0].finished)fail('gather_cast_in_progress');
   const ready=await client.query(
    'SELECT ready_at<=now() AS ready FROM ngw_gather_nodes WHERE node_id=$1 FOR UPDATE',
    [node.nodeId]);
   if(!ready.rows[0]?.ready)fail('gather_node_respawning');
   const inventory=addOwnedStacks(state.inventory,[{id:node.itemId,qty:1}]);
   await client.query(
    "UPDATE ngw_gather_nodes SET ready_at=now()+($2::int*INTERVAL '1 second'),updated_at=now() WHERE node_id=$1",
    [node.nodeId,GATHER_RESPAWN_SECONDS]);
   await client.query('DELETE FROM ngw_gather_casts WHERE character_id=$1',[args.characterId]);
   const saved=await save({...state,inventory});
   return {progress:saved,item:{id:node.itemId,qty:1},nodeId:node.nodeId};
  });
 }
 async function turnInGather(args){
  const {context}=args;
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event}=turnInGatherQuest(state,context);
   const existing=await client.query(
    'SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(existing.rowCount)fail('quest_already_rewarded');
   await client.query(
    ["INSERT INTO ngw_progress_events",
     "(character_id,event_key,event_kind,xp_granted,gold_granted,loot)",
     "VALUES($1,$2,$3,$4,$5,'[]'::jsonb)"].join(' '),
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   const saved=await save(next);
   return {progress:saved,reward:{xp:event.xp,gold:event.gold},
    nextStage:getGatherQuest(saved).stage};
  });
 }
 // The authenticated session retains its server-generated cast privately.
 // The locked character row is the durable, monotonic receipt: no schema update.
 function fishingReceipt(state){
  const receipt=state.quests?.fishingCatch;
  if(receipt===undefined)return {serial:0,id:null};
  if(!receipt||!Number.isSafeInteger(receipt.serial)||receipt.serial<1||
     typeof receipt.id!=='string'||!UUID.test(receipt.id))fail('corrupt_fishing_receipt');
  return receipt;
 }
 async function learnLakeFishing(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(learnFishing(state,args.context))};
  });
 }
 async function inspectLakeShore(args){
  return transaction(args,async({state})=>{
   revision(state,args.expectedRevision);
   return requireFishingShore(state,args.context).spot;
  });
 }
 async function startLakeFishing(args,{now}){
  return transaction(args,async({state})=>{
   revision(state,args.expectedRevision);
   const cast=startFishingCast(state,args.context,now);
   const serial=fishingReceipt(state).serial+1;
   if(!Number.isSafeInteger(serial))fail('fishing_sequence_exhausted');
   return Object.freeze({...cast,serial,accountId:args.accountId,characterId:args.characterId});
  });
 }
 async function landLakeFish(args,{cast,now}){
  if(!cast)fail('fishing_no_cast');
  if(cast.accountId!==args.accountId||cast.characterId!==args.characterId)fail('fishing_cast_owner_mismatch',403);
  return transaction(args,async({state,save})=>{
   const prior=fishingReceipt(state);
   if(prior.id===cast.id&&prior.serial===cast.serial)return {applied:false,progress:state};
   if(cast.serial!==prior.serial+1)fail('fishing_cast_stale');
   revision(state,args.expectedRevision);
   const {next,item,skill}=reelFishingCast(state,args.context,cast,now);
   const progress=await save({...next,quests:{...next.quests,fishingCatch:{id:cast.id,serial:cast.serial}}});
   return {applied:true,progress,item,skill};
  });
 }
 async function turnInLakeFishing(args){
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event}=finishFishingQuest(state,args.context);
   const recorded=await client.query(
    ["INSERT INTO ngw_progress_events",
     "(character_id,event_key,event_kind,xp_granted,gold_granted,loot)",
     "VALUES($1,$2,$3,$4,$5,'[]'::jsonb) ON CONFLICT DO NOTHING"].join(' '),
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   if(!recorded.rowCount)fail('fishing_quest_already_rewarded');
   return {progress:await save(next),reward:{xp:event.xp,gold:event.gold}};
  });
 }
 // The generic SQL receipt table has a fixed action-kind constraint.
 // Use the same monotonic per-character JSON receipt pattern as fishing:
 // old attempts stay stale forever without growing the row on each meal.
 async function executeCooking(args,kind,food,perform){
  const {requestId,serial,batch=1}=args;
  if(!validCampCookingBatch(batch)||(kind==='eat'&&args.batch!==undefined))fail('invalid_cooking_batch',400);
  if(typeof requestId!=='string'||!UUID.test(requestId)||
     !Number.isSafeInteger(serial)||serial<1)fail('invalid_cooking_request',400);
  return transaction(args,async({state,save})=>{
   const prior=state.quests?.campCookingReceipt;
   if(prior!==undefined&&(!prior||!Number.isSafeInteger(prior.serial)||prior.serial<1||
      typeof prior.id!=='string'||!UUID.test(prior.id)||
      !['brew','eat'].includes(prior.kind)||
      (prior.food!==undefined&&prior.food!==NARACHE_DACE.id&&!(prior.kind==='eat'&&prior.food===SMOKED_PERCH.id))||
      (prior.batch!==undefined&&(!validCampCookingBatch(prior.batch)||prior.kind!=='brew'))))fail('corrupt_cooking_receipt');
   if(serial===prior?.serial&&requestId===prior.id&&kind===prior.kind&&food===(prior.food??NARACHE_BROTH.id)&&batch===(prior.batch??1))
    return {applied:false,progress:state};
   if(serial!==(prior?.serial??0)+1||requestId===prior?.id)fail('stale_cooking_request');
   revision(state,args.expectedRevision);
   const {next,...result}=perform(state,args.liveContext(),batch);
   const progress=await save({...next,quests:{
    ...next.quests,campCookingReceipt:{serial,id:requestId,kind,...(food===NARACHE_BROTH.id?{}:{food}),...(batch===1?{}:{batch})}
   }});
   return {applied:true,progress,...result};
  });
 }
 async function cookNaracheBroth(args){
  return executeCooking(args,'brew',NARACHE_BROTH.id,brewNaracheBroth);
 }
 async function cookNaracheDace(args){
  return executeCooking(args,'brew',NARACHE_DACE.id,grillNaracheDace);
 }
 function consumeCookedFood(args,food,eat){
  return executeCooking(args,'eat',food,(state,context)=>{
   const next=eat(state,context);
   return {next,healed:Math.max(0,next.health-context.currentHp)};
  });
 }
 const consumeNaracheBroth=args=>consumeCookedFood(args,NARACHE_BROTH.id,eatNaracheBroth);
 const consumeNaracheDace=args=>consumeCookedFood(args,NARACHE_DACE.id,eatNaracheDace);
 const consumeSmokedPerch=args=>consumeCookedFood(args,SMOKED_PERCH.id,eatSmokedPerch);
 async function naracheSmokehouseAction(args){
  const {requestId,serial,action,qty}=args;
  if((action==='load'?!validSmokehouseBatch(qty):action!=='collect'||qty!==undefined)||
     typeof requestId!=='string'||!UUID.test(requestId)||!Number.isSafeInteger(serial)||serial<1)
   fail('invalid_smoking_request',400);
  return transaction(args,async({state,save})=>{
   const prior=state.quests?.naracheSmokehouseReceipt;
   if(prior!==undefined&&(!prior||!UUID.test(prior.id)||!Number.isSafeInteger(prior.serial)||prior.serial<1||
      (prior.action==='load'?!validSmokehouseBatch(prior.qty):prior.action!=='collect'||prior.qty!==undefined)))
    fail('corrupt_smoking_receipt');
   const now=smokehouseNow();
   if(serial===prior?.serial&&requestId===prior.id&&action===prior.action&&qty===prior.qty)
    return {applied:false,progress:state,serverNow:now,job:readSmokehouseJob(state)};
   if(serial!==(prior?.serial??0)+1||requestId===prior?.id)fail('stale_smoking_request');
   revision(state,args.expectedRevision);
   const context=args.liveContext();
   const {next,...result}=action==='load'?loadSmokehouse(state,context,qty,now):collectSmokehouse(state,context,now);
   const progress=await save({...next,quests:{...next.quests,
    naracheSmokehouseReceipt:{serial,id:requestId,action,...(action==='load'?{qty}:{})}}});
   return {applied:true,progress,serverNow:now,...result};
  });
 }
 async function startBanditQuest(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(acceptBanditQuest(state,args.context))};
  });
 }
 async function finishBanditQuest(args){
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event}=turnInBanditQuest(state,args.context);
   const already=await client.query(
    'SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(already.rowCount)fail('bandit_quest_already_paid');
   await client.query(
    ["INSERT INTO ngw_progress_events",
     "(character_id,event_key,event_kind,xp_granted,gold_granted,loot)",
     "VALUES($1,$2,$3,$4,$5,'[]'::jsonb)"].join(' '),
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   return {progress:await save(next),reward:{xp:event.xp,gold:event.gold}};
  });
 }
 async function startBanditWeaponsQuest(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(acceptBanditWeaponsQuest(state,args.context))};
  });
 }
 async function finishBanditWeaponsQuest(args){
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event}=turnInBanditWeaponsQuest(state,args.context);
   const already=await client.query(
    'SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(already.rowCount)fail('bandit_weapons_quest_already_paid');
   await client.query(
    ["INSERT INTO ngw_progress_events",
     "(character_id,event_key,event_kind,xp_granted,gold_granted,loot)",
     "VALUES($1,$2,$3,$4,$5,'[]'::jsonb)"].join(' '),
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   return {progress:await save(next),reward:{xp:event.xp,gold:event.gold}};
  });
 }
 // Uses the same persistent 1.5-second server cast and node-cooldown tables
 // as the herbalist; browser clients cannot supply their own coordinates.
 async function startBanditWeaponGather(args){
  const {index,context}=args,node=banditWeaponNode(index);
  if(!node)fail('unknown_bandit_weapon_node');
  return transaction(args,async({client,state})=>{
   revision(state,args.expectedRevision);
   requireBanditWeaponAvailable(state,index,context);
   await client.query(
    'INSERT INTO ngw_gather_nodes(node_id) VALUES($1) ON CONFLICT DO NOTHING',
    [node.nodeId]);
   const ready=await client.query(
    'SELECT ready_at<=now() AS ready FROM ngw_gather_nodes WHERE node_id=$1 FOR UPDATE',
    [node.nodeId]);
   if(!ready.rows[0]?.ready)fail('gather_node_respawning');
   await client.query(
    ["INSERT INTO ngw_gather_casts(character_id,node_id,started_at,expires_at)",
     "VALUES($1,$2,now(),now()+INTERVAL '20 seconds')",
     "ON CONFLICT(character_id) DO UPDATE SET node_id=$2,started_at=now(),",
     "expires_at=now()+INTERVAL '20 seconds'"].join(' '),
    [args.characterId,node.nodeId]);
   return {started:true,nodeId:node.nodeId,castMs:BANDIT_WEAPON_CAST_SECONDS*1000};
  });
 }
 async function finishBanditWeaponGather(args){
  const {index,context}=args,node=banditWeaponNode(index);
  if(!node)fail('unknown_bandit_weapon_node');
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   requireBanditWeaponAvailable(state,index,context);
   const casting=await client.query(
    ["SELECT node_id,now()>=started_at+($2::double precision * INTERVAL '1 second') AS finished,",
     "expires_at>now() AS active FROM ngw_gather_casts",
     "WHERE character_id=$1 FOR UPDATE"].join(' '),
    [args.characterId,BANDIT_WEAPON_CAST_SECONDS]);
   if(!casting.rowCount||casting.rows[0].node_id!==node.nodeId)
    fail('gather_cast_not_started');
   if(!casting.rows[0].active)fail('gather_cast_expired');
   if(!casting.rows[0].finished)fail('gather_cast_in_progress');
   const ready=await client.query(
    'SELECT ready_at<=now() AS ready FROM ngw_gather_nodes WHERE node_id=$1 FOR UPDATE',
    [node.nodeId]);
   if(!ready.rows[0]?.ready)fail('gather_node_respawning');
   const inventory=addOwnedStacks(state.inventory,[{id:node.itemId,qty:1}]);
   await client.query(
    "UPDATE ngw_gather_nodes SET ready_at=now()+($2::int*INTERVAL '1 second'),updated_at=now() WHERE node_id=$1",
    [node.nodeId,BANDIT_WEAPON_RESPAWN_SECONDS]);
   await client.query('DELETE FROM ngw_gather_casts WHERE character_id=$1',[args.characterId]);
   const saved=await save({...state,inventory});
   return {progress:saved,item:{id:node.itemId,qty:1},nodeId:node.nodeId};
  });
 }
 async function startBanditChiefQuest(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(acceptBanditChiefQuest(state,args.context))};
  });
 }
 async function finishBanditChiefQuest(args){
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event}=turnInBanditChiefQuest(state,args.context,args.rewardItemId);
   const inventory=addOwnedStacks(next.inventory,[{id:args.rewardItemId,qty:1}]);
   const already=await client.query(
    'SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(already.rowCount)fail('bandit_chief_quest_already_paid');
   await client.query(
    ["INSERT INTO ngw_progress_events",
     "(character_id,event_key,event_kind,xp_granted,gold_granted,loot)",
     "VALUES($1,$2,$3,$4,$5,'[]'::jsonb)"].join(' '),
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   return {progress:await save({...next,inventory}),reward:{xp:event.xp,gold:event.gold,itemId:args.rewardItemId}};
  });
 }
 async function expeditionAccept(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(acceptExpedition(state,args.context))};
  });
 }
 async function expeditionArrive(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(arriveExpedition(state,args.context))};
  });
 }
 async function expeditionDiscover(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(discoverExpedition(state,args.context,args.index))};
  });
 }
 async function expeditionTurnIn(args){
  return transaction(args,async({state,save,client})=>{
   revision(state,args.expectedRevision);
   const {next,event}=finishExpedition(state,args.context);
   const already=await client.query('SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(already.rowCount)fail('expedition_already_paid');
   await client.query(["INSERT INTO ngw_progress_events",
    "(character_id,event_key,event_kind,xp_granted,gold_granted,loot)",
    "VALUES($1,$2,$3,$4,$5,'[]'::jsonb)"].join(' '),
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   return {progress:await save(next),reward:{xp:event.xp,gold:event.gold}};
  });
 }
 async function highWatchAction(args){
  return transaction(args,async({state,save,client})=>{
   revision(state,args.expectedRevision);
   const {next,event}=highWatchTransition(state,args.context,args.action,args.escortPhase);
   if(!event)return {progress:await save(next)};
   const prior=await client.query('SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(prior.rowCount)fail('high_watch_already_paid');
   await client.query(["INSERT INTO ngw_progress_events",
    "(character_id,event_key,event_kind,xp_granted,gold_granted,loot)",
    "VALUES($1,$2,$3,$4,$5,'[]'::jsonb)"].join(' '),
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   return {progress:await save(next),reward:{xp:event.xp,gold:event.gold}};
  });
 }
 async function northScoutAction(args){
  return transaction(args,async({state,save,client})=>{
   revision(state,args.expectedRevision);
   const {context}=args;
   let next,event;
   switch(args.action){
    case 'accept':next=acceptNorthScout(state,context);break;
    case 'choose':next=chooseNorthScoutRoute(state,context,args.route);break;
    case 'arm':next=armNorthScoutSignal(state,context,northScoutNow());break;
    case 'cross':next=clearNorthScoutCrossing(state,context,args.receivedAt??northScoutNow());break;
    case 'read':next=recordNorthScoutRidge(state,context);break;
    case 'finish':({next,event}=finishNorthScout(state,context,args.symbol));break;
    default:fail('north_scout_invalid_action',400);
   }
   if(args.action==='arm'){
    const progress=next===state?state:await save(next);
    return {progress,applied:next!==state,signal:{armedAt:progress.quests.northScout.armedAt,serverNow:northScoutNow()}};
   }
   if(!event)return {progress:await save(next)};
   const prior=await client.query('SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(prior.rowCount)fail('north_scout_already_paid');
   await client.query(["INSERT INTO ngw_progress_events",
    "(character_id,event_key,event_kind,xp_granted,gold_granted,loot)",
    "VALUES($1,$2,$3,$4,$5,'[]'::jsonb)"].join(' '),
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   return {progress:await save(next),reward:{xp:event.xp,gold:event.gold}};
  });
 }
 async function forestCacheAccept(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(acceptForestCache(state,args.context))};
  });
 }
 async function forestCacheOpen(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(openForestCache(state,args.context))};
  });
 }
 async function forestCacheTurnIn(args){
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event}=finishForestCache(state,args.context);
   const inserted=await client.query(
    "INSERT INTO ngw_progress_events(character_id,event_key,event_kind,xp_granted,gold_granted,loot) VALUES($1,$2,$3,$4,$5,'[]'::jsonb) ON CONFLICT(character_id,event_key) DO NOTHING RETURNING event_key",
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   if(!inserted.rowCount)fail('forest_cache_already_paid');
   return {progress:await save(next),reward:{xp:event.xp,gold:event.gold}};
  });
 }
 async function scoutSupperAccept(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(acceptScoutSupper(state,args.context))};
  });
 }
 async function scoutSupperTurnIn(args){
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event}=finishScoutSupper(state,args.context);
   const inserted=await client.query(
    "INSERT INTO ngw_progress_events(character_id,event_key,event_kind,xp_granted,gold_granted,loot) VALUES($1,$2,$3,$4,$5,'[]'::jsonb) ON CONFLICT(character_id,event_key) DO NOTHING RETURNING event_key",
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   if(!inserted.rowCount)fail('scout_supper_already_paid');
   return {progress:await save(next),reward:{xp:event.xp,gold:event.gold}};
  });
 }
 async function mountQuestAccept(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(acceptMountQuest(state,args.context))};
  });
 }
 async function mountQuestInspect(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(inspectMountTracks(state,args.context,args.index))};
  });
 }
 async function mountQuestTurnIn(args){
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event,mountId}=finishMountQuest(state,args.context);
   const existing=await client.query(
    'SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(existing.rowCount)fail('mount_quest_already_paid');
   await client.query(
    "INSERT INTO ngw_progress_events(character_id,event_key,event_kind,xp_granted,gold_granted,loot) VALUES($1,$2,$3,$4,$5,'[]'::jsonb)",
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   return {progress:await save(next),reward:{mountId}};
  });
 }
 async function forestHuntAccept(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(acceptForestHunt(state,args.context))};
  });
 }
 async function forestHuntReport(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(reportForestHunt(state,args.context))};
  });
 }
 async function forestHuntInspect(args){
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(inspectForestDen(state,args.context,args.index))};
  });
 }
 async function forestHuntTurnIn(args){
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event}=finishForestHunt(state,args.context);
   const exists=await client.query(
    'SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(exists.rowCount)fail('forest_hunt_already_paid');
   await client.query(
    "INSERT INTO ngw_progress_events(character_id,event_key,event_kind,xp_granted,gold_granted,loot) VALUES($1,$2,$3,$4,$5,'[]'::jsonb)",
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   return {progress:await save(next),reward:{xp:event.xp,gold:event.gold}};
  });
 }
 async function startMentor(args){
  const {context}=args;
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(acceptMentorQuest(state,context))};
  });
 }
 async function mentorInteract(args){
  const {kind,context}=args;
  return transaction(args,async({state,save})=>{
   revision(state,args.expectedRevision);
   return {progress:await save(certifyMentorInteraction(state,kind,context))};
  });
 }
 async function recordMentorKill(args){
  const {serverCredit}=args;
  return transaction(args,async({client,state,save})=>{
   // Check the durable ledger before testing a potentially already-advanced
   // quest state, so repeated PvE packets never increment objective counts.
   const credit=validateKillCredit(serverCredit,state.worldRadius,worldRunId);
   const existing=await client.query(
    'SELECT 1 FROM ngw_mentor_kill_evidence WHERE character_id=$1 AND event_key=$2',
    [args.characterId,credit.eventKey]);
   if(existing.rowCount)return {applied:false,reason:'duplicate',progress:state};
   revision(state,args.expectedRevision);
   const {next,evidence}=certifyMentorKill(state,serverCredit,worldRunId);
   await client.query(
    'INSERT INTO ngw_mentor_kill_evidence(character_id,event_key,quest_step) VALUES($1,$2,$3)',
    [args.characterId,evidence.eventKey,evidence.questStep]);
   return {applied:true,progress:await save(next)};
  });
 }
 async function turnInMentor(args){
  const {context}=args;
  return transaction(args,async({client,state,save})=>{
   revision(state,args.expectedRevision);
   const {next,event}=turnInMentorQuest(state,context);
   const existing=await client.query(
    'SELECT 1 FROM ngw_progress_events WHERE character_id=$1 AND event_key=$2',
    [args.characterId,event.eventKey]);
   if(existing.rowCount)fail('mentor_reward_already_paid');
   await client.query(
    ["INSERT INTO ngw_progress_events",
     "(character_id,event_key,event_kind,xp_granted,gold_granted,loot)",
     "VALUES($1,$2,$3,$4,$5,'[]'::jsonb)"].join(' '),
    [args.characterId,event.eventKey,event.eventKind,event.xp,event.gold]);
   return {progress:await save(next),
    reward:{xp:event.xp,gold:event.gold}};
  });
 }
 return {
  ping,schemaReady:ready,buy,sell,discard,exchangePlayers,readCorpseLoot,takeCorpseLoot,readChest,readChestStatus,moveChest,
  acceptGather,startGather,finishGather,turnInGather,
  learnLakeFishing,inspectLakeShore,startLakeFishing,landLakeFish,turnInLakeFishing,cookNaracheBroth,consumeNaracheBroth,cookNaracheDace,consumeNaracheDace,consumeSmokedPerch,naracheSmokehouseAction,
  startMentor,mentorInteract,recordMentorKill,turnInMentor,
  expeditionAccept,expeditionArrive,expeditionDiscover,expeditionTurnIn,northScoutAction,highWatchAction,
  forestHuntAccept,forestHuntReport,forestHuntInspect,forestHuntTurnIn,
  mountQuestAccept,mountQuestInspect,mountQuestTurnIn,forestCacheAccept,forestCacheOpen,forestCacheTurnIn,
  scoutSupperAccept,scoutSupperTurnIn,startBanditQuest,finishBanditQuest,
   startBanditWeaponsQuest,finishBanditWeaponsQuest,startBanditWeaponGather,finishBanditWeaponGather,
   startBanditChiefQuest,finishBanditChiefQuest,
  close:()=>externalPool?Promise.resolve():pool.end()
 };
}
