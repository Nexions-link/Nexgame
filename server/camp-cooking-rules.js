import {SMOKED_PERCH} from '../planet-test/narache-smokehouse.js';
// Connected separately from the transport: inputs are the locked character
// snapshot and authoritative world context, not a packet-selected recipe.
import {addOwnedStacks,consumeOwnedStacks,countItem,requireServerProximity} from './economy-rules.js';
import {getFishingProgress} from './fishing-rules.js';
import {ProgressError} from './progress-rules.js';
import {NARACHE_BROTH,NARACHE_DACE,NARACHE_FIRE,SCOUT_FIRE,CAMP_COOKING_CAP,CAMP_COOKING_BATCH_MAX} from '../planet-test/camp-cooking-data.js';

const fail=code=>{throw new ProgressError(code,409)};

export function getCampCookingSkill(state){
 const row=state.quests?.campCooking;
 if(row===undefined)return 0;
 if(!row||!Number.isInteger(row.skill)||row.skill<1||row.skill>CAMP_COOKING_CAP)
  fail('corrupt_cooking_progress');
 return row.skill;
}

export function validCampCookingBatch(batch){
 return Number.isSafeInteger(batch)&&batch>=1&&batch<=CAMP_COOKING_BATCH_MAX;
}
function cookAtFire(state,context,recipe,batch){
 if(!validCampCookingBatch(batch))fail('invalid_cooking_batch');
 if(context?.inCombat===true)fail('cooking_requires_rest');
 try{requireServerProximity(state,context,NARACHE_FIRE,NARACHE_FIRE.range);}
 catch(error){
  if(error.code!=='interaction_too_far')throw error;
  requireServerProximity(state,context,SCOUT_FIRE,SCOUT_FIRE.range);
 }
 if(getFishingProgress(state).stage!==2)fail('cooking_requires_fishing_lesson');
 const currentSkill=getCampCookingSkill(state);
 if(currentSkill<recipe.skillRequired)fail('cooking_skill_too_low');
 const skill=Math.min(CAMP_COOKING_CAP,currentSkill+batch);
 if(recipe.ingredients.some(({id,qty})=>countItem(state.inventory,id)<qty*batch))
  fail('cooking_missing_fish');
 let inventory=state.inventory;
 for(const {id,qty} of recipe.ingredients)inventory=consumeOwnedStacks(inventory,id,qty*batch);
 const item={id:recipe.id,qty:recipe.yield*batch};
 inventory=addOwnedStacks(inventory,[item]);
 return {next:{...state,inventory,quests:{...state.quests,campCooking:{skill}}},item,skill};
}

export const brewNaracheBroth=(state,context,batch=1)=>cookAtFire(state,context,NARACHE_BROTH,batch);
export const grillNaracheDace=(state,context,batch=1)=>cookAtFire(state,context,NARACHE_DACE,batch);

function eatCookedFood(state,recipe,{currentHp,maxHp,inCombat}={}){
 if(inCombat!==false)fail('food_requires_rest');
 if(!Number.isFinite(currentHp)||!Number.isSafeInteger(maxHp)||
    currentHp<=0||maxHp<=0||currentHp>=maxHp)fail('food_not_needed');
 const inventory=consumeOwnedStacks(state.inventory,recipe.id,1);
 return {...state,inventory,health:Math.round(Math.min(maxHp,currentHp+recipe.healing))};
}

export const eatNaracheBroth=(state,context)=>eatCookedFood(state,NARACHE_BROTH,context);
export const eatNaracheDace=(state,context)=>eatCookedFood(state,NARACHE_DACE,context);

export const eatSmokedPerch=(state,context)=>eatCookedFood(state,SMOKED_PERCH,context);
