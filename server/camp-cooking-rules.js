// Connected separately from the transport: inputs are the locked character
// snapshot and authoritative world context, not a packet-selected recipe.
import {addOwnedStacks,consumeOwnedStacks,countItem,requireServerProximity} from './economy-rules.js';
import {getFishingProgress} from './fishing-rules.js';
import {ProgressError} from './progress-rules.js';
import {NARACHE_BROTH,NARACHE_FIRE,CAMP_COOKING_CAP} from '../planet-test/camp-cooking-data.js';

const fail=code=>{throw new ProgressError(code,409)};

export function getCampCookingSkill(state){
 const row=state.quests?.campCooking;
 if(row===undefined)return 0;
 if(!row||!Number.isInteger(row.skill)||row.skill<1||row.skill>CAMP_COOKING_CAP)
  fail('corrupt_cooking_progress');
 return row.skill;
}

export function brewNaracheBroth(state,context){
 if(context?.inCombat===true)fail('cooking_requires_rest');
 requireServerProximity(state,context,NARACHE_FIRE,NARACHE_FIRE.range);
 if(getFishingProgress(state).stage!==2)fail('cooking_requires_fishing_lesson');
 const skill=Math.min(CAMP_COOKING_CAP,getCampCookingSkill(state)+1);
 if(NARACHE_BROTH.ingredients.some(({id,qty})=>countItem(state.inventory,id)<qty))
  fail('cooking_missing_fish');
 let inventory=state.inventory;
 for(const {id,qty} of NARACHE_BROTH.ingredients)inventory=consumeOwnedStacks(inventory,id,qty);
 const item={id:NARACHE_BROTH.id,qty:1};
 inventory=addOwnedStacks(inventory,[item]);
 return {next:{...state,inventory,quests:{...state.quests,campCooking:{skill}}},item,skill};
}

export function eatNaracheBroth(state,{currentHp,maxHp,inCombat}={}){
 if(inCombat!==false)fail('food_requires_rest');
 if(!Number.isFinite(currentHp)||!Number.isSafeInteger(maxHp)||
    currentHp<=0||maxHp<=0||currentHp>=maxHp)fail('food_not_needed');
 const inventory=consumeOwnedStacks(state.inventory,NARACHE_BROTH.id,1);
 return {...state,inventory,health:Math.round(Math.min(maxHp,currentHp+NARACHE_BROTH.healing))};
}
