import {ProgressError} from './progress-rules.js';
import {arcDistance} from './spherical-pve.js';

const fail=code=>{throw new ProgressError(code,409)};
const SEAT_METRES=.65;

// Ephemeral seat and cast are owned by this connection, never by the client.
export function createFishingSession({player,send,clock=Date.now}){
 let seat=null,cast=null,biteSent=false,closed=false;
 const notice=(phase,reason)=>send({type:'economyResult',kind:'fishingState',ok:true,
  phase,spot:seat?{waterX:seat.spot.waterX,waterZ:seat.spot.waterZ}:null,...(reason&&{reason})});
 const invalid=(now,origin)=>{
  if(player.hp<=0||now-(player.lastCombatAt||0)<5000)return 'fishing_combat';
  if(player.mountState&&player.mountState!=='foot')return 'fishing_mounted';
  if(player.moving||player.radius!==261||
     (origin&&arcDistance(origin,player.normal,player.radius)>SEAT_METRES))return 'fishing_moved';
  return null;
 };
 function clearCast(){cast=null;biteSent=false;}
 function stand(reason,emit=true){
  seat=null;clearCast();
  if(!closed&&emit)notice('idle',reason);
 }
 return {
  assertCanPrepare(){
   if(closed)fail('fishing_session_closed');
   if(seat)fail('fishing_already_seated');
   const reason=invalid(clock());
   if(reason)fail(reason);
  },
  prepare(spot,origin){
   this.assertCanPrepare();
   const reason=invalid(clock(),origin);
   if(reason)fail(reason);
   seat={spot,origin:[...origin],readyAt:clock()+480};notice('seated');
  },
  assertCanStart(){
   if(closed)fail('fishing_session_closed');
   if(!seat)fail('fishing_not_seated');
   if(cast)fail('fishing_already_cast');
   const reason=invalid(clock(),seat.origin);
   if(reason){stand(reason);fail(reason);}
   if(clock()<seat.readyAt)fail('fishing_seating');
  },
  begin(next){
   this.assertCanStart();
   // The receipt is produced separately; do not allow a queued result
   // from before a player movement to establish a new cast.
   const reason=invalid(clock(),next.origin);
   if(reason)fail(reason);
   cast=next;biteSent=false;
   notice('waiting');
  },
  tick(now=clock()){
   if(!seat||closed)return;
   const reason=invalid(now,seat.origin);
   if(reason){stand(reason);return;}
   if(!cast)return;
   if(now>=cast.expiresAt){clearCast();notice('seated','fishing_bite_missed');return;}
   if(now>=cast.biteAt&&!biteSent){biteSent=true;notice('bite');}
  },
  take(){
   if(!cast||closed)fail('fishing_no_cast');
   const now=clock(),reason=invalid(now,seat.origin);
   if(reason){stand(reason);fail(reason);}
   if(now>=cast.expiresAt){clearCast();fail('fishing_bite_missed');}
   if(!biteSent||now<cast.biteAt){clearCast();fail('fishing_too_early');}
   const active=cast;clearCast();
   return {cast:active,now};
  },
  close(){closed=true;stand(null,false);},
  cancel(){stand();}
 };
}
