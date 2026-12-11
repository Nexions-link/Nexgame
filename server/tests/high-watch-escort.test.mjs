import test from 'node:test';
import assert from 'node:assert/strict';
import {highWatchNormal,beginHighWatchEscort,stepHighWatchEscort as step} from '../high-watch-escort.js';
import {HIGH_WATCH_DISTANCE as end,HIGH_WATCH_STOP as stop,HIGH_WATCH_TRAIL as trail} from '../../planet-test/high-watch-trail.js';
import {localToNormal,arcDistance} from '../spherical-pve.js';
import {resolveSphereWalk} from '../world-movement.js';
import {FOREST_WOLF_SPAWNS} from '../../planet-test/forest-wolf-spawns.js';
import {EXPEDITION_SITES} from '../../planet-test/expedition-quest.js';
const R=261;
const norm=p=>localToNormal(p.x,p.z,R);
const actor=(m,extra={})=>({normal:highWatchNormal(m),radius:R,alive:true,inCombat:false,mounted:false,...extra});
function lead(state,to){
 let next=state;
 for(let i=0;i<500&&['first-leg','second-leg'].includes(next.phase);i++){
  const prev=next.meters;
  next=step(next,actor(Math.min(next.meters+2.30,to)),200);
  assert.ok(next.meters>=prev);
 }
 return next;
}
test('authoritative capsule sweep clears the whole route and keeps the finish separate',()=>{
 assert.ok(end>34&&end<36.5&&stop>21&&end-stop>10);
 for(let i=1;i<trail.length;i++)
  assert.equal(resolveSphereWalk(norm(trail[i-1]),norm(trail[i]),R,1.3).blocked,false);
 const q=norm(trail.at(-1));
 assert.ok(EXPEDITION_SITES.every(p=>arcDistance(q,norm(p),R)>20));
 assert.ok(FOREST_WOLF_SPAWNS.every(p=>arcDistance(q,norm(p),R)>26));
});
test('escort progresses only beside a living guide ahead on foot',()=>{
 const s=beginHighWatchEscort();
 assert.equal(step(s,actor(13),200),s); // Sprinting off ahead isn't an escort.
 for(const extra of [{alive:false},{mounted:true},{inCombat:true},{normal:[0,0,9]},{radius:262}])
  assert.equal(step(s,actor(2,extra),200),s);
 let waiting=s;
 for(let i=0;i<75;i++)waiting=step(waiting,actor(0),100);
 assert.ok(waiting.meters>0&&waiting.meters<=1.35);
 assert.equal(step(waiting,actor(end),5000),waiting);
 assert.ok(step(s,actor(2),5000).meters<=.4375); // No large tick jump.
});
test('journey stops at checkpoint, restarts there only when resumed, and has two arrival gates',()=>{
 const a=lead(beginHighWatchEscort(),stop);
 assert.deepEqual(a,{meters:stop,phase:'checkpoint'});
 assert.equal(step(a,actor(stop+2),250),a);
 // The adapter must supply a server-persisted checkpoint; no transient
 // interpolation or progress after a lost connection is expected to persist.
 const resumed=beginHighWatchEscort(true);
 assert.deepEqual(resumed,{meters:stop,phase:'second-leg'});
 const b=lead(resumed,end);
 assert.deepEqual(b,{meters:end,phase:'arrived'});
 assert.equal(step(b,actor(end),500),b);
});
