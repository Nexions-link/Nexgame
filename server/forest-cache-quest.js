import {ProgressError,applyExperienceReward} from './progress-rules.js';
import {requireServerProximity} from './economy-rules.js';
import {getExpedition} from './expedition-quest.js';
import {FOREST_CACHE_SCOUT,FOREST_CACHE_SITE,FOREST_CACHE_LEVEL,FOREST_CACHE_REWARD,forestCacheStage} from '../planet-test/forest-cache-quest.js';

const fail=code=>{throw new ProgressError(code,409);};
export function getForestCache(state){
 const raw=state.quests?.forestCache;
 if(raw===undefined)return 0;
 const stage=forestCacheStage(raw);
 if(!raw||stage!==raw.stage)fail('corrupt_forest_cache');
 return stage;
}
const moved=(state,stage)=>({...state,quests:{...state.quests,forestCache:{stage}}});
export function acceptForestCache(state,context){
 if(state.level<FOREST_CACHE_LEVEL||getExpedition(state).stage!==4||getForestCache(state)!==0)
  fail('forest_cache_not_available');
 requireServerProximity(state,context,FOREST_CACHE_SCOUT,FOREST_CACHE_SCOUT.range);
 return moved(state,1);
}
export function openForestCache(state,context){
 if(getForestCache(state)!==1)fail('forest_cache_not_searching');
 requireServerProximity(state,context,FOREST_CACHE_SITE,FOREST_CACHE_SITE.range);
 return moved(state,2);
}
export function finishForestCache(state,context){
 if(getForestCache(state)!==2)fail('forest_cache_not_ready');
 requireServerProximity(state,context,FOREST_CACHE_SCOUT,FOREST_CACHE_SCOUT.range);
 const {xp,gold}=FOREST_CACHE_REWARD;
 if(state.gold>2147483647-gold)fail('gold_overflow');
 return {next:moved({...state,...applyExperienceReward(state,xp),gold:state.gold+gold},3),
  event:{eventKey:'forest-cache:watch-letter:v1',eventKind:'quest_reward',xp,gold}};
}
