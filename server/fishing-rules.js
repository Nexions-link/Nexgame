import {randomUUID,randomInt} from 'node:crypto';
import {addOwnedStacks,consumeOwnedStacks,countItem,requireServerProximity} from './economy-rules.js';
import {applyExperienceReward,ProgressError} from './progress-rules.js';
import {arcDistance,normalToLocal} from './spherical-pve.js';
import {LAKE_SURFACE,startHeightAt} from '../planet-test/start-zone.js';
import {FISHING_GUIDE,FISHING_GUIDE_QUEST,FISHING_ROD,FISHING_SKILL_CAP,FISHING_SPOTS} from '../planet-test/fishing-data.js';

export const FISHING_TIMING=Object.freeze({minWaitMs:2200,maxWaitMs:5400,strikeMs:2200});
const spotById=new Map(FISHING_SPOTS.map(spot=>[spot.id,spot]));
const fail=(code,status=409)=>{throw new ProgressError(code,status)};
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const update=(state,fishing,inventory=state.inventory)=>({
 ...state,inventory,quests:{...state.quests,fishing}
});

export function getFishingProgress(state){
 const row=state.quests?.fishing;
 if(row===undefined)return {stage:0,skill:0,questFish:0};
 if(!row||!integer(row.stage,1,2)||!integer(row.skill,1,FISHING_SKILL_CAP)||
    !integer(row.questFish,0,FISHING_GUIDE_QUEST.count)||
    (row.stage===2&&row.questFish!==FISHING_GUIDE_QUEST.count))
  fail('corrupt_fishing_progress');
 return {stage:row.stage,skill:row.skill,questFish:row.questFish};
}

// The teacher issues the first rod and can replace a discarded one. Owning a
// rod prevents repeated grants; the starter quest never resets on replacement.
export function learnFishing(state,context){
 requireServerProximity(state,context,FISHING_GUIDE,FISHING_GUIDE.range);
 const progress=getFishingProgress(state);
 if(progress.stage&&countItem(state.inventory,FISHING_ROD))fail('fishing_already_learned');
 const inventory=countItem(state.inventory,FISHING_ROD)?state.inventory:
  addOwnedStacks(state.inventory,[{id:FISHING_ROD,qty:1}]);
 return update(state,progress.stage?progress:{stage:1,skill:1,questFish:0},inventory);
}

function requireFishingSpot(state,context,spotId){
 const spot=spotById.get(spotId);
 if(!spot)fail('unknown_fishing_spot',400);
 const progress=getFishingProgress(state);
 if(!progress.stage||!countItem(state.inventory,FISHING_ROD))fail('fishing_rod_required');
 requireServerProximity(state,context,spot,spot.range);
 const {x,z}=normalToLocal(context.normal,context.radius);
 if(startHeightAt(x,z)<=LAKE_SURFACE)fail('fishing_requires_dry_land');
 return {spot,progress};
}

export function startFishingCast(state,context,spotId,now,{
 waitMs=randomInt(FISHING_TIMING.minWaitMs,FISHING_TIMING.maxWaitMs+1),
 roll=randomInt(100),id=randomUUID()
}={}){
 const {spot}=requireFishingSpot(state,context,spotId);
 if(!integer(now,0,Number.MAX_SAFE_INTEGER-FISHING_TIMING.maxWaitMs-FISHING_TIMING.strikeMs)||
    !integer(waitMs,FISHING_TIMING.minWaitMs,FISHING_TIMING.maxWaitMs)||!integer(roll,0,99))
  fail('invalid_fishing_clock');
 const biteAt=now+waitMs;
 // This is private server state, not a WebSocket payload. Never disclose
 // future biteAt or loot roll; send only the actual bite signal when due.
 return Object.freeze({id,spotId:spot.id,origin:Object.freeze([...context.normal]),
  startedAt:now,biteAt,expiresAt:biteAt+FISHING_TIMING.strikeMs,roll});
}

export function reelFishingCast(state,context,cast,now){
 if(!cast)fail('fishing_no_cast');
 const {spot,progress}=requireFishingSpot(state,context,cast.spotId);
 if(arcDistance(cast.origin,context.normal,context.radius)>1.35)fail('fishing_moved');
 if(!integer(now,cast.startedAt,Number.MAX_SAFE_INTEGER))fail('invalid_fishing_clock');
 if(now<cast.biteAt)fail('fishing_too_early');
 if(now>=cast.expiresAt)fail('fishing_bite_missed');
 const daceWeight=progress.skill>=8?10:0;
 const perchWeight=100-spot.carpWeight-daceWeight;
 const id=cast.roll<perchWeight?FISHING_GUIDE_QUEST.item:
  cast.roll<100-daceWeight?'reedCarp':'silverfinDace';
 const item={id,qty:1};
 const inventory=addOwnedStacks(state.inventory,[item]);
 const skill=Math.min(FISHING_SKILL_CAP,progress.skill+1);
 const questFish=progress.stage===1&&id===FISHING_GUIDE_QUEST.item?
  Math.min(FISHING_GUIDE_QUEST.count,progress.questFish+1):progress.questFish;
 return {next:update(state,{...progress,skill,questFish},inventory),item,skill};
}

export function finishFishingQuest(state,context){
 requireServerProximity(state,context,FISHING_GUIDE,FISHING_GUIDE.range);
 const progress=getFishingProgress(state);
 const q=FISHING_GUIDE_QUEST;
 if(progress.stage!==1||progress.questFish!==q.count||
    countItem(state.inventory,q.item)<q.count)fail('fishing_quest_not_ready');
 const gold=state.gold+q.gold;
 if(!integer(gold,0,2147483647))fail('gold_overflow');
 const inventory=consumeOwnedStacks(state.inventory,q.item,q.count);
 const next=update({...state,...applyExperienceReward(state,q.xp),gold},{...progress,stage:2},inventory);
 return {next,event:{eventKey:'fishing:first-bite:v1',eventKind:'quest_reward',xp:q.xp,gold:q.gold}};
}
