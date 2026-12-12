// NexGameWorld authenticated-only action dispatcher.
import {MOUNT_STATE} from './mount-rules.js';
import {createFishingSession} from './fishing-session.js';
import {isUnsafeDatabaseFailure} from './database-failures.js';
// This module never accepts client-supplied ownership, position or revisions.
export function createAccountEconomyDispatcher({
 player,economyStore,progressStore,queueSave,publishProgress,send,
 corpseContext=()=>{throw Object.assign(Error('corpse_unavailable'),{code:'corpse_unavailable'})},
 broadcastChest=()=>{}
}){
 if(!player.accountId||!player.characterId||!economyStore||!progressStore)
  throw Error('Authenticated player and both stores required');
 const fishing=createFishingSession({player,send});
 let chestOpen=false,chestEpoch=0;
 const closeChest=()=>{chestEpoch++;chestOpen=false;player.accountChestOpen=false};
 const invoke=(kind,message={})=>{
  const requestedEpoch=chestEpoch;
  // Check timing when the player's action reaches this connection, not after
  // a queued save. Sample the actor as well, so moving into position later
  // cannot make a too-distant action count.
  const northScoutArrival=kind==='northScout'&&message.action==='cross'?
   {at:Date.now(),normal:[...player.normal],radius:player.radius}:null;
  let struck=null;
  // Sample the receipt time and consume the active attempt upon arrival,
  // not later when an unrelated save frees the queue.
  if(kind==='fishingReel'){
   try{struck=fishing.take();}
   catch(error){
    send({type:'economyResult',kind,ok:false,reason:error.code});
    return Promise.resolve();
   }
  }
  return queueSave(async()=>{
  const params={accountId:player.accountId,characterId:player.characterId,
   expectedRevision:player.savedRevision};
  const context={normal:[...player.normal],radius:player.radius,
   inCombat:player.hp<=0||Date.now()-(player.lastCombatAt||0)<5000};
  try{
   let result;
   if(kind==='fishingCancel'){fishing.cancel();return;}
   if(kind==='fishingPrepare'){
    fishing.assertCanPrepare();
    const spot=await economyStore.inspectLakeShore({...params,context});
    fishing.prepare(spot,context.normal);
    return;
   }
   if(kind==='fishingCast'){
    fishing.assertCanStart();
    const cast=await economyStore.startLakeFishing({...params,context},{now:Date.now()});
    fishing.begin(cast);
    return;
   }
   if(kind==='fishingLearn'||kind==='fishingReel'||kind==='fishingTurnIn'){
    const args={...params,context};
    result=kind==='fishingLearn'?await economyStore.learnLakeFishing(args):
     kind==='fishingTurnIn'?await economyStore.turnInLakeFishing(args):
     await economyStore.landLakeFish(args,struck);
    if(result?.progress&&result.applied!==false)publishProgress(result,kind);
    send({type:'economyResult',ok:true,kind,applied:result.applied!==false,
     item:result.item??null,skill:result.skill??null});
    return;
   }
   if(kind==='naracheSmokehouse'){
    const {action,qty,requestId,serial}=message;
    result=await economyStore.naracheSmokehouseAction({...params,action,qty,requestId,serial,
     liveContext:()=>({normal:[...player.normal],radius:player.radius,
      inCombat:player.hp<=0||Date.now()-(player.lastCombatAt||0)<5000})});
    if(result.applied)publishProgress(result,kind);
    send({type:'economyResult',ok:true,kind,requestId,applied:result.applied,
     serverNow:result.serverNow,job:result.job??null,item:result.item??null});
    return;
   }
   if(['cookNaracheBroth','eatNaracheBroth','cookNaracheDace','eatNaracheDace','eatSmokedPerch'].includes(kind)){
    const eating=kind==='eatNaracheBroth'||kind==='eatNaracheDace'||kind==='eatSmokedPerch';
    const args={...params,requestId:message.requestId,serial:message.serial,batch:message.batch,liveContext:()=>({
     normal:[...player.normal],radius:player.radius,currentHp:player.hp,maxHp:player.maxHp,
     inCombat:player.hp<=0||Date.now()-(player.lastCombatAt||0)<5000})};
    const handlers={cookNaracheBroth:economyStore.cookNaracheBroth,eatNaracheBroth:economyStore.consumeNaracheBroth,
     cookNaracheDace:economyStore.cookNaracheDace,eatNaracheDace:economyStore.consumeNaracheDace,eatSmokedPerch:economyStore.consumeSmokedPerch};
    result=await handlers[kind](args);
    if(result.applied){
     // An incoming hit while SQL committed must not be overwritten by the
     // saved health snapshot, and a meal cannot resurrect a dead player.
     if(eating&&player.hp>0)
      player.hp=Math.min(player.maxHp,player.hp+result.healed);
     publishProgress(result,kind);
     if(eating)
      send({type:'playerVitals',hp:player.hp,maxHp:player.maxHp,resource:player.resource});
    }
    send({type:'economyResult',ok:true,kind,requestId:message.requestId,
     applied:result.applied,item:result.item??null,skill:result.skill??null});
    return;
   }
   if(['lootOpen','lootInspect','lootTake'].includes(kind)){
    const corpse=corpseContext(message);
    if(kind==='lootTake'){
     result=await economyStore.takeCorpseLoot({...params,context,corpse,
      itemId:message.itemId,requestId:message.requestId});
     if(result.progress)publishProgress(result,kind);
    }
    const snapshot=await economyStore.readCorpseLoot({...params,context,corpse});
    send({type:'economyResult',ok:true,kind,mobId:corpse.mobId,life:corpse.life,
     loot:snapshot.loot,taken:result?.taken||[],requestId:message.requestId||null});
    return;
   }
   if(kind==='chestOpen'){
    if(requestedEpoch!==chestEpoch)return;
    const chest=await economyStore.readChest({...params,context});
    if(requestedEpoch!==chestEpoch)return;
    chestOpen=true;
    player.accountChestOpen=true;
    send({type:'chestState',...chest,inventory:player.savedInventory});
    return;
   }
   if(kind==='chestMove'){
    if(!chestOpen||requestedEpoch!==chestEpoch)
     throw Object.assign(Error('chest_not_open'),{code:'chest_not_open'});
    result=await economyStore.moveChest({...params,context,
     action:message.action,slot:message.slot,requestId:message.requestId});
   }else if(kind==='merchantBuy')result=await economyStore.buy({...params,context,
    itemId:message.itemId,qty:message.qty,requestId:message.requestId});
   else if(kind==='merchantSell')result=await economyStore.sell({...params,context,
    bagSlot:message.bagSlot,qty:message.qty,requestId:message.requestId});
   else if(kind==='inventoryDiscard')result=await economyStore.discard({...params,
    bagSlot:message.bagSlot,itemId:message.itemId,qty:message.qty,
    requestId:message.requestId});
   else if(kind==='hotbarSet')result=await progressStore.saveActionBarSlot({...params,slot:message.slot,entry:message.entry});
   else if(kind==='usePotion'){
    const now=Date.now();
    if(now-(player.lastPotionUseAt||0)<1500)
     throw Object.assign(Error('potion_cooldown'),{code:'potion_cooldown'});
    result=await progressStore.useHealingPotion({...params,
     currentHp:player.hp,maxHp:player.maxHp});
    player.lastPotionUseAt=now;
    player.hp=result.progress.health;
    send({type:'playerVitals',hp:player.hp,maxHp:player.maxHp,resource:player.resource});
   }else if(kind==='equip'){
    if(context.inCombat&&message.equipmentSlot!=='weapon')throw Object.assign(Error('equipment_combat_restricted'),{code:'equipment_combat_restricted'});
    result=await progressStore.equipInventoryItem({...params,
     bagSlot:message.bagSlot,equipmentSlot:message.equipmentSlot});
   }else if(kind==='unequip'){
    if(context.inCombat&&message.equipmentSlot!=='weapon')throw Object.assign(Error('equipment_combat_restricted'),{code:'equipment_combat_restricted'});
    result=await progressStore.unequipInventoryItem({...params,
     bagSlot:message.bagSlot,equipmentSlot:message.equipmentSlot});
   }else if(kind==='gatherAccept')result=await economyStore.acceptGather({...params,context});
   else if(kind==='gatherStart')result=await economyStore.startGather({...params,context,
    stage:message.stage,index:message.index});
   else if(kind==='gatherFinish')result=await economyStore.finishGather({...params,context,
    stage:message.stage,index:message.index});
   else if(kind==='gatherTurnIn')result=await economyStore.turnInGather({...params,context});
   else if(kind==='banditAccept')result=await economyStore.startBanditQuest({...params,context});
   else if(kind==='banditTurnIn')result=await economyStore.finishBanditQuest({...params,context});
   else if(kind==='banditWeaponsAccept')result=await economyStore.startBanditWeaponsQuest({...params,context});
   else if(kind==='banditWeaponsTurnIn')result=await economyStore.finishBanditWeaponsQuest({...params,context});
   else if(kind==='banditWeaponStart')result=await economyStore.startBanditWeaponGather({...params,context,index:message.index});
   else if(kind==='banditWeaponFinish')result=await economyStore.finishBanditWeaponGather({...params,context,index:message.index});
   else if(kind==='banditChiefAccept')result=await economyStore.startBanditChiefQuest({...params,context});
   else if(kind==='banditChiefTurnIn')result=await economyStore.finishBanditChiefQuest({...params,context,rewardItemId:message.rewardItemId});
   else if(kind==='expeditionAccept')result=await economyStore.expeditionAccept({...params,context});
   else if(kind==='expeditionArrive')result=await economyStore.expeditionArrive({...params,context});
   else if(kind==='expeditionDiscover')result=await economyStore.expeditionDiscover({...params,context,index:message.index});
   else if(kind==='expeditionTurnIn')result=await economyStore.expeditionTurnIn({...params,context});
   else if(kind==='highWatch'){
    const action=message.action;
    if(!['accept','release-rope','finish'].includes(action)||!player.highWatchSession)
     throw Object.assign(Error('high_watch_invalid_action'),{code:'high_watch_invalid_action'});
    if(player.mountState!==MOUNT_STATE.FOOT||context.inCombat)
     throw Object.assign(Error('high_watch_on_foot'),{code:'high_watch_on_foot'});
    result=await economyStore.highWatchAction({...params,context,action,escortPhase:player.highWatchSession.phase()});
   }
   else if(kind==='northScout'){
    const {action,route,symbol}=message;
    if(!['accept','choose','arm','cross','read','finish'].includes(action))
     throw Object.assign(Error('north_scout_invalid_action'),{code:'north_scout_invalid_action'});
    if(context.inCombat)throw Object.assign(Error('interaction_in_combat'),{code:'interaction_in_combat'});
    const interactionContext=northScoutArrival?
     {...context,normal:northScoutArrival.normal,radius:northScoutArrival.radius}:context;
    result=await economyStore.northScoutAction({...params,context:interactionContext,action,route,symbol,
     receivedAt:northScoutArrival?.at});
    if(result?.progress&&result.applied!==false)publishProgress(result,kind);
    send({type:'economyResult',ok:true,kind,requestId:message.requestId??null,
     signal:result.signal??null});
    return;
   }
   else if(kind==='forestHuntAccept')result=await economyStore.forestHuntAccept({...params,context});
   else if(kind==='forestHuntReport')result=await economyStore.forestHuntReport({...params,context});
   else if(kind==='forestHuntInspect')result=await economyStore.forestHuntInspect({...params,context,index:message.index});
   else if(kind==='forestHuntTurnIn')result=await economyStore.forestHuntTurnIn({...params,context});
   else if(kind==='scoutSupperAccept')result=await economyStore.scoutSupperAccept({...params,context});
   else if(kind==='scoutSupperTurnIn')result=await economyStore.scoutSupperTurnIn({...params,context});
   else if(kind==='forestCacheAccept')result=await economyStore.forestCacheAccept({...params,context});
   else if(kind==='forestCacheOpen')result=await economyStore.forestCacheOpen({...params,context});
   else if(kind==='forestCacheTurnIn')result=await economyStore.forestCacheTurnIn({...params,context});
   else if(kind==='mountQuestAccept')result=await economyStore.mountQuestAccept({...params,context});
   else if(kind==='mountQuestInspect')result=await economyStore.mountQuestInspect({...params,context,index:message.index});
   else if(kind==='mountQuestTurnIn')result=await economyStore.mountQuestTurnIn({...params,context});
   else if(kind==='mentorAccept')result=await economyStore.startMentor({...params,context});
   else if(kind==='mentorInteract')result=await economyStore.mentorInteract({...params,context,
    kind:message.interaction});
   else if(kind==='mentorTurnIn')result=await economyStore.turnInMentor({...params,context});
   else throw Object.assign(Error('unsupported_economy_action'),{code:'unsupported_economy_action'});
   if(result?.progress)publishProgress(result,kind);
   if(kind==='chestMove'){
    const snapshot=result.chest||await economyStore.readChest({...params,context});
    send({type:'chestResult',ok:true,requestId:message.requestId,
     revision:snapshot.revision,slots:snapshot.slots,
     inventory:result.progress.inventory,action:message.action,
     applied:result.applied!==false});
    if(result.applied!==false)broadcastChest(snapshot);
   }else send({type:'economyResult',ok:true,kind,requestId:message.requestId||null,
    applied:result?.applied!==false,castMs:result?.castMs||null});
  }catch(error){
   // A lost PostgreSQL connection may mean the transaction committed but its
   // response was lost. The save queue must fail closed and re-read Neon on
   // reconnect; do not acknowledge a possibly committed purchase as failed.
   if(isUnsafeDatabaseFailure(error))throw error;
   const code=typeof error?.code==='string'&&/^[a-z_]{3,48}$/.test(error.code)?
    error.code:'server_save_failed';
   // Preserve safe, actionable DB error codes in server logs without exposing
   // SQL details or character data to clients.
   if(code==='server_save_failed')
    console.error('NexGameWorld economy action failed:',kind,error?.code||error?.name||'unknown');
   send({type:kind.startsWith('chest')?'chestResult':'economyResult',
    kind,ok:false,requestId:message.requestId||null,reason:code});
  }
 });
 };
 return {invoke,closeChest,fishing,get chestOpen(){return chestOpen}};
}
