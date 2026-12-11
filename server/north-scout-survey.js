// Call with verified connection context and server clock only.
import {ProgressError,applyExperienceReward} from './progress-rules.js';
import {requireServerProximity} from './economy-rules.js';
import {getExpedition} from './expedition-quest.js';
import {NORTH_SCOUT_LEVEL,NORTH_SCOUT_CAMP,NORTH_SCOUT_FORK,NORTH_SCOUT_CROSSING,
 NORTH_SCOUT_RIDGE_MARK,NORTH_SCOUT_SUPPLY,NORTH_SCOUT_REWARD,northScoutSignalPhase}
 from '../planet-test/north-scout-survey.js';
const fail=code=>{throw new ProgressError(code,409);};
const near=(s,c,p)=>requireServerProximity(s,c,p,p.range);
const readRoutes=new Set(['crossing','ridge']);
const patch=(s,q)=>({...s,quests:{...s.quests,northScout:q}});
export function readNorthScout(s){
 const q=s.quests?.northScout;
 if(q===undefined)return {stage:0,route:null,armedAt:null};
 if(!q||![0,1,2,3,4].includes(q.stage)||
   (q.stage<=1?q.route!==null:!readRoutes.has(q.route))||
   (q.armedAt!==null&&(!Number.isSafeInteger(q.armedAt)||q.armedAt<0||q.stage!==2||q.route!=='crossing')))
  fail('corrupt_north_scout_quest');
 return {stage:q.stage,route:q.route,armedAt:q.armedAt};
}
function stageIs(q,stage,route){
 if(q.stage!==stage||(route&&q.route!==route))fail('north_scout_wrong_stage');
}
export function acceptNorthScout(s,c){
 stageIs(readNorthScout(s),0);
 if(s.level<NORTH_SCOUT_LEVEL||getExpedition(s).stage<2)fail('north_scout_not_available');
 near(s,c,NORTH_SCOUT_CAMP);
 return patch(s,{stage:1,route:null,armedAt:null});
}
export function chooseNorthScoutRoute(s,c,route){
 const q=readNorthScout(s);
 if(q.stage!==1&&q.stage!==2)fail('north_scout_wrong_stage');
 if(!readRoutes.has(route))fail('north_scout_bad_route');
 near(s,c,NORTH_SCOUT_FORK);
 return patch(s,{stage:2,route,armedAt:null});
}
export function armNorthScoutSignal(s,c,now){
 const q=readNorthScout(s);stageIs(q,2,'crossing');
 near(s,c,NORTH_SCOUT_CROSSING);
 if(!Number.isSafeInteger(now)||now<0)fail('north_scout_bad_clock');
 if(q.armedAt!==null&&['waiting','clear'].includes(northScoutSignalPhase(q.armedAt,now)))return s;
 return patch(s,{...q,armedAt:now});
}
export function clearNorthScoutCrossing(s,c,now){
 const q=readNorthScout(s);stageIs(q,2,'crossing');
 near(s,c,NORTH_SCOUT_CROSSING);
 if(northScoutSignalPhase(q.armedAt,now)!=='clear')fail('north_scout_wait_for_signal');
 // Mark use of the crossing, never move the actor or change world physics.
 return patch(s,{...q,stage:3,armedAt:null});
}
export function recordNorthScoutRidge(s,c){
 const q=readNorthScout(s);stageIs(q,2,'ridge');
 near(s,c,NORTH_SCOUT_RIDGE_MARK);
 return patch(s,{...q,stage:3});
}
export function finishNorthScout(s,c,symbol){
 const q=readNorthScout(s);stageIs(q,3);
 near(s,c,NORTH_SCOUT_SUPPLY);
 // The ridge marker shows a split peak, matching a stencil on the supply
 // rack. A wrong symbol just asks the player to try again; it costs nothing.
 if(q.route==='ridge'&&symbol!=='peak')fail('north_scout_wrong_symbol');
 const {xp,gold}=NORTH_SCOUT_REWARD;
 if(s.gold>2147483647-gold)fail('gold_overflow');
 return {next:patch({...s,...applyExperienceReward(s,xp),gold:s.gold+gold},{...q,stage:4}),
  event:{eventKey:'north-scout:depot:v1',eventKind:'quest_reward',xp,gold}};
}
