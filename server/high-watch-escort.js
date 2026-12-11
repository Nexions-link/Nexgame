// Private simulation prototype. Only server-verified world actor position and
// server tick duration may be connected to stepHighWatchEscort. The room must
// never deserialize these fields from player messages.
import {HIGH_WATCH_TRAIL,HIGH_WATCH_RANGES,HIGH_WATCH_SEGMENTS,HIGH_WATCH_DISTANCE,HIGH_WATCH_STOP}
 from '../planet-test/high-watch-trail.js';
import {arcDistance,localToNormal,normalToLocal} from './spherical-pve.js';
import {sphericalArcPoint} from './world-movement.js';
const R=261;
const normal=p=>localToNormal(p.x,p.z,R);
const arcs=HIGH_WATCH_SEGMENTS.map(s=>({...s,from:normal(s.a),to:normal(s.b)}));
const start=normal(HIGH_WATCH_TRAIL[0]);
const end=normal(HIGH_WATCH_TRAIL.at(-1));
const cap=(x,a,b)=>Math.max(a,Math.min(x,b));
function validNormal(n){
 return Array.isArray(n)&&n.length===3&&n.every(Number.isFinite)&&Math.abs(Math.hypot(...n)-1)<.005;
}
// Convert path distance to the true spherical world normal, not a flat lerp.
export function highWatchNormal(meters){
 if(!Number.isFinite(meters)||meters<=0)return [...start];
 let d=meters;
 for(const {from,to,length} of arcs){
  if(d<=length)return sphericalArcPoint(from,to,d/length,R);
  d-=length;
 }
 return [...end];
}
function routeProjection(player,startAt,stopAt){
 const p=normalToLocal(player,R);
 if(!p)return -Infinity;
 let best=Infinity,forward=-Infinity,offset=0;
 for(const {a,b,length} of arcs){
  const lo=Math.max(0,(startAt-offset)/length),hi=Math.min(1,(stopAt-offset)/length);
  if(hi>=lo){
   const x=b.x-a.x,z=b.z-a.z;
   const t=cap(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z),lo,hi);
   const side=Math.hypot(p.x-(a.x+t*x),p.z-(a.z+t*z));
   if(side<best){best=side;forward=offset+t*length;}
  }
  offset+=length;
 }
 return best<=HIGH_WATCH_RANGES.guide?forward:-Infinity;
}
// On disconnect reset to the last *persisted* checkpoint. Never restore
// interpolated movement or award through this primitive.
export function beginHighWatchEscort(checkpointCleared=false){
 return {meters:checkpointCleared?HIGH_WATCH_STOP:0,
  phase:checkpointCleared?'second-leg':'first-leg'};
}
export function stepHighWatchEscort(escort,actor,elapsedMs){
 if(!escort||!['first-leg','second-leg'].includes(escort.phase)||actor?.radius!==R||actor.alive!==true||
   actor.inCombat!==false||actor.mounted!==false||!validNormal(actor.normal)||
   !Number.isFinite(elapsedMs)||elapsedMs<=0)return escort;
 const afterCheckpoint=escort.phase==='second-leg',min=afterCheckpoint?HIGH_WATCH_STOP:0,limit=afterCheckpoint?HIGH_WATCH_DISTANCE:HIGH_WATCH_STOP;
 const current=escort.meters;
 if(!Number.isFinite(current)||current<min||current>limit||
  arcDistance(highWatchNormal(current),actor.normal,R)>HIGH_WATCH_RANGES.guide)return escort;
 const projected=routeProjection(actor.normal,min,limit);
 const maximum=Math.min(limit,projected+HIGH_WATCH_RANGES.lead);
 const step=HIGH_WATCH_RANGES.speed*Math.min(250,elapsedMs)/1000;
 const next=Math.min(current+step,maximum);
 if(next<=current+1e-8)return escort;
 const destination=highWatchNormal(limit);
 if(next>=limit-1e-6&&arcDistance(destination,actor.normal,R)<=HIGH_WATCH_RANGES.finish)
  return {meters:limit,phase:afterCheckpoint?'arrived':'checkpoint'};
 return {meters:Math.min(next,limit-.01),phase:escort.phase};
}
