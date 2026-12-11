import test from 'node:test';
import assert from 'node:assert/strict';
import {highWatchAvailable,highWatchObjective,HIGH_WATCH_ROPE,HIGH_WATCH_TRAIL,HIGH_WATCH_ID} from '../high-watch-trail.js';
import {isAcceptedQuest,questWaypoint} from '../starter-quest-guidance.js';
import {questProgressSummary} from '../quest-progress-panel.js';
test('the depot lead opens on the level-up turn-in or a later return at level six',()=>{
 assert.equal(highWatchAvailable({level:6,northScout:{stage:3}}),false);
 assert.equal(highWatchObjective({level:5,northScout:{stage:4}}),null);
 const state={level:6,northScout:{stage:4}};
 assert.equal(highWatchAvailable(state),true);
 assert.equal(highWatchObjective(state).point,HIGH_WATCH_TRAIL[0]);
 assert.equal(questWaypoint(HIGH_WATCH_ID,state).x,HIGH_WATCH_TRAIL[0].x);
 assert.equal(isAcceptedQuest(HIGH_WATCH_ID,state),false);
});
test('the compact objective follows the verified escort and checkpoint',()=>{
 const state={highWatch:{stage:1},highWatchEscort:{phase:'checkpoint'}};
 assert.equal(highWatchObjective(state).point,HIGH_WATCH_ROPE);
 state.highWatchEscort={phase:'first-leg',waiting:true,point:{x:1,z:2}};
 assert.deepEqual(highWatchObjective(state).point,{x:1,z:2});
 assert.match(questProgressSummary(HIGH_WATCH_ID,state).detail,/ждёт/);
 state.highWatch={stage:2};state.highWatchEscort={phase:'arrived'};
 assert.equal(questProgressSummary(HIGH_WATCH_ID,state).complete,true);
 state.highWatch={stage:3};
 assert.equal(questProgressSummary(HIGH_WATCH_ID,state),null);
});
