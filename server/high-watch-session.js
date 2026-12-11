// One transient escort per authenticated connection, never a room actor or
// collision object. Reconstruct only from durable quest state on reconnect.
import {highWatchStage} from './high-watch-quest.js';
import {beginHighWatchEscort,stepHighWatchEscort,highWatchNormal} from './high-watch-escort.js';
import {arcDistance} from './spherical-pve.js';
import {HIGH_WATCH_RANGES} from '../planet-test/high-watch-trail.js';
import {MOUNT_STATE} from './mount-rules.js';
export function createHighWatchSession({player,progress,send}){
 let stage=0,escort=null,previous=null;
 function publish(now){
  if(!escort){
   if(previous){previous=null;send({type:'highWatchEscort',escort:null});}
   return;
  }
  const normal=highWatchNormal(escort.meters);
  const waiting=escort.phase.endsWith('-leg')&&(player.hp<=0||
   player.mountState!==MOUNT_STATE.FOOT||now-(player.lastCombatAt||0)<5000||
   arcDistance(normal,player.normal,player.radius)>HIGH_WATCH_RANGES.guide);
  if(previous?.phase===escort.phase&&previous.waiting===waiting&&
   Math.abs(previous.meters-escort.meters)<.15)return;
  previous={phase:escort.phase,meters:escort.meters,normal,waiting};
  send({type:'highWatchEscort',escort:previous});
 }
 function sync(saved){
  const next=highWatchStage(saved);
  if(next===stage)return;
  stage=next;
  escort=next===1||next===2?beginHighWatchEscort(next===2):null;
 }
 sync(progress);
 return {
  sync,publish,
  phase:()=>escort?.phase??null,
  tick(elapsedMs,now){
   if(!escort)return;
   escort=stepHighWatchEscort(escort,{normal:player.normal,radius:player.radius,
    alive:player.hp>0,inCombat:now-(player.lastCombatAt||0)<5000,
    mounted:player.mountState!==MOUNT_STATE.FOOT},elapsedMs);
   publish(now);
  }
 };
}
