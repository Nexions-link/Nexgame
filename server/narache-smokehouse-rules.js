import {addOwnedStacks,consumeOwnedStacks,countItem,requireServerProximity} from './economy-rules.js';
import {getFishingProgress} from './fishing-rules.js';
import {getCampCookingSkill} from './camp-cooking-rules.js';
import {ProgressError} from './progress-rules.js';
import {CAMP_COOKING_CAP} from '../planet-test/camp-cooking-data.js';
import {NARACHE_SMOKEHOUSE,SMOKED_PERCH,SMOKEHOUSE_DURATION,validSmokehouseBatch} from '../planet-test/narache-smokehouse.js';
const reject=code=>{throw new ProgressError(code,409);};
export function readSmokehouseJob(state){
 const row=state.quests?.naracheSmokehouse;
 if(row===undefined)return null;
 if(!row||!validSmokehouseBatch(row.qty)||!Number.isSafeInteger(row.readyAt)||row.readyAt<SMOKEHOUSE_DURATION)
  reject('corrupt_smoking_progress');
 return {qty:row.qty,readyAt:row.readyAt};
}
function nowAtStation(state,context,now){
 if(!Number.isSafeInteger(now)||now<0||now>Number.MAX_SAFE_INTEGER-SMOKEHOUSE_DURATION)reject('invalid_smoking_clock');
 if(context?.inCombat===true)reject('smoking_requires_rest');
 requireServerProximity(state,context,NARACHE_SMOKEHOUSE,NARACHE_SMOKEHOUSE.range);
 return now;
}
export function loadSmokehouse(state,context,qty,serverNow){
 const now=nowAtStation(state,context,serverNow);
 if(!validSmokehouseBatch(qty))reject('invalid_smoking_batch');
 if(readSmokehouseJob(state))reject('smokehouse_busy');
 if(getFishingProgress(state).stage!==2)reject('cooking_requires_fishing_lesson');
 if(getCampCookingSkill(state)<SMOKED_PERCH.skillRequired)reject('cooking_skill_too_low');
 if(countItem(state.inventory,SMOKED_PERCH.ingredient)<qty)reject('cooking_missing_fish');
 const job={qty,readyAt:now+SMOKEHOUSE_DURATION};
 return {next:{...state,inventory:consumeOwnedStacks(state.inventory,SMOKED_PERCH.ingredient,qty),
  quests:{...state.quests,naracheSmokehouse:job}},job};
}
export function collectSmokehouse(state,context,serverNow){
 const now=nowAtStation(state,context,serverNow),job=readSmokehouseJob(state);
 if(!job)reject('smokehouse_empty');
 if(now<job.readyAt)reject('smokehouse_not_ready');
 const item={id:SMOKED_PERCH.id,qty:job.qty};
 // If there is no room, leave the ready job intact and try again later.
 const inventory=addOwnedStacks(state.inventory,[item]);
 const {naracheSmokehouse,...quests}=state.quests;
 const skill=Math.min(CAMP_COOKING_CAP,getCampCookingSkill(state)+1);
 return {next:{...state,inventory,quests:{...quests,campCooking:{skill}}},item,skill};
}
