import {ProgressError,applyExperienceReward} from './progress-rules.js';
import {requireServerProximity} from './economy-rules.js';
import {readNorthScout} from './north-scout-survey.js';
import {HIGH_WATCH_LEVEL,HIGH_WATCH_ROPE,HIGH_WATCH_TRAIL,HIGH_WATCH_REWARD} from '../planet-test/high-watch-trail.js';
const reject=code=>{throw new ProgressError(code,409);};
export function highWatchStage(state){
 const record=state?.quests?.highWatch;
 if(record===undefined)return 0;
 if(!record||![1,2,3].includes(record.stage))reject('corrupt_high_watch_quest');
 return record.stage;
}
const patch=(state,stage)=>({...state,quests:{...state.quests,highWatch:{stage}}});
export function highWatchTransition(state,context,action,escortPhase){
 const stage=highWatchStage(state);
 if(action==='accept'){
  if(stage!==0||state.level<HIGH_WATCH_LEVEL||readNorthScout(state).stage!==4)
   reject('high_watch_not_available');
  requireServerProximity(state,context,HIGH_WATCH_TRAIL[0],3.7);
  return {next:patch(state,1)};
 }
 if(action==='release-rope'){
  if(stage!==1||escortPhase!=='checkpoint')reject('high_watch_scout_not_at_bend');
  requireServerProximity(state,context,HIGH_WATCH_ROPE,1.9);
  return {next:patch(state,2)};
 }
 if(action==='finish'){
  if(stage!==2||escortPhase!=='arrived')reject('high_watch_not_arrived');
  requireServerProximity(state,context,HIGH_WATCH_TRAIL.at(-1),2.9);
  const {xp,gold}=HIGH_WATCH_REWARD;
  if(state.gold>2147483647-gold)reject('gold_overflow');
  return {next:patch({...state,...applyExperienceReward(state,xp),gold:state.gold+gold},3),
   event:{eventKey:'high-watch:shelter:v1',eventKind:'quest_reward',xp,gold}};
 }
 reject('high_watch_invalid_action');
}
