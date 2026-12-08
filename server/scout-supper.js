import {ProgressError,applyExperienceReward} from './progress-rules.js';
import {requireServerProximity,countItem,consumeOwnedStacks} from './economy-rules.js';
import {getExpedition} from './expedition-quest.js';
import {getFishingProgress} from './fishing-rules.js';
import {NARACHE_BROTH} from '../planet-test/camp-cooking-data.js';
import {SCOUT_SUPPER_GIVER,SCOUT_SUPPER_RECIPIENT,SCOUT_SUPPER_LEVEL,SCOUT_SUPPER_REWARD,
 scoutSupperStage} from '../planet-test/scout-supper.js';

const fail=code=>{throw new ProgressError(code,409);};
export function getScoutSupper(state){
 const row=state.quests?.scoutSupper;
 if(row===undefined)return 0;
 const stage=scoutSupperStage(row);
 if(!row||row.stage!==stage)fail('corrupt_scout_supper');
 return stage;
}
const moved=(state,stage)=>({...state,quests:{...state.quests,scoutSupper:{stage}}});
export function acceptScoutSupper(state,context){
 if(state.level<SCOUT_SUPPER_LEVEL||getExpedition(state).stage!==4||
    getFishingProgress(state).stage!==2||getScoutSupper(state)!==0)fail('scout_supper_not_available');
 requireServerProximity(state,context,SCOUT_SUPPER_GIVER,SCOUT_SUPPER_GIVER.range);
 return moved(state,1);
}
export function finishScoutSupper(state,context){
 if(getScoutSupper(state)!==1)fail('scout_supper_not_active');
 requireServerProximity(state,context,SCOUT_SUPPER_RECIPIENT,SCOUT_SUPPER_RECIPIENT.range);
 if(countItem(state.inventory,NARACHE_BROTH.id)<1)fail('scout_supper_missing_broth');
 const {xp,gold}=SCOUT_SUPPER_REWARD;
 if(state.gold>2147483647-gold)fail('gold_overflow');
 const inventory=consumeOwnedStacks(state.inventory,NARACHE_BROTH.id,1);
 return {next:moved({...state,...applyExperienceReward(state,xp),inventory,gold:state.gold+gold},2),
  event:{eventKey:'scout-supper:narache-broth:v1',eventKind:'quest_reward',xp,gold}};
}
