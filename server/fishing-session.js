import {ProgressError} from './progress-rules.js';
import {arcDistance} from './spherical-pve.js';

const fail=code=>{throw new ProgressError(code,409)};

// Holds one privately issued cast per connected world session. Only a
// world tick issues the bite signal, and only the active cast can be reeled.
export function createFishingSession({player,send,clock=Date.now}){
 let cast=null,biteSent=false,closed=false;
 const notice=(phase,reason)=>send({type:'economyResult',kind:'fishingState',ok:true,
  phase,spotId:cast?.spotId??null,...(reason&&{reason})});
 const invalid=now=>{
  if(player.hp<=0||now-(player.lastCombatAt||0)<5000)return 'fishing_combat';
  if(player.mountState&&player.mountState!=='foot')return 'fishing_mounted';
  if(player.moving||player.radius!==261||arcDistance(cast.origin,player.normal,player.radius)>1.35)
   return 'fishing_moved';
  if(now>=cast.expiresAt)return 'fishing_bite_missed';
  return null;
 };
 function clear(reason,emit=true){
  if(!cast)return;
  cast=null;biteSent=false;
  if(!closed&&emit)notice('idle',reason);
 }
 return {
  assertCanStart(){
   if(closed)fail('fishing_session_closed');
   if(cast)fail('fishing_already_cast');
   if(player.moving)fail('fishing_moved');
   if(player.mountState&&player.mountState!=='foot')fail('fishing_mounted');
  },
  begin(next){
   this.assertCanStart();
   cast=next;biteSent=false;
   const reason=invalid(clock());
   if(reason){clear(null,false);fail(reason);}
   notice('waiting');
  },
  tick(now=clock()){
   if(!cast||closed)return;
   const reason=invalid(now);
   if(reason){clear(reason);return;}
   if(now>=cast.biteAt&&!biteSent){biteSent=true;notice('bite');}
  },
  take(){
   if(!cast||closed)fail('fishing_no_cast');
   const now=clock(),reason=invalid(now);
   if(reason){clear(null,false);fail(reason);}
   if(!biteSent||now<cast.biteAt){clear(null,false);fail('fishing_too_early');}
   const active=cast;clear(null,false);
   return {cast:active,now};
  },
  close(){closed=true;clear(null,false);},
  cancel(){clear(null,false);if(!closed)notice('idle');}
 };
}
