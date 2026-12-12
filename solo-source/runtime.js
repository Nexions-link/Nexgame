import {createSphericalWorld} from '../server/spherical-world.js';
export {openStandaloneSave} from './storage.js';
export function createLocalWorld({save,getPosition,onStatus,onMobs,onVitals,onCombat,onMobAttack,onMobStrike,
 onMobTelegraph,onMobHowl,onRespawn,onChargeLanded,onChargeAccepted,onCombatRejected,
 onChestState,onChestStatus,onChestResult,onVerifiedProgress,onEconomyResult,onHighWatchEscort,
 onPositionCorrection,onMountChange,onMountCast,onMountRejected,onError}){
 const world=createSphericalWorld({chestFilePath:null,solo:true,autoTick:false});
 const handlers=new Map();
 let id=null,closed=false,ready=false,moveSeq=0,lastPosition=null,lastCheckpointAt=0,elapsed=0;
 let mount={mountState:'foot',mountId:null,owned:false};
 const position=()=>getPosition?.();
 const output=Object.freeze({
  mobAttack:onMobAttack,mobTelegraph:onMobTelegraph,mobHowl:onMobHowl,respawnAccepted:onRespawn,
  chargeLanded:onChargeLanded,chargeAccepted:onChargeAccepted,combatRejected:onCombatRejected,
  chestState:onChestState,chestStatus:onChestStatus,chestResult:onChestResult,
  playerVitals:onVitals,economyResult:onEconomyResult,mountRejected:m=>onMountRejected?.(m.reason),
  highWatchEscort:m=>onHighWatchEscort?.(m.escort),
  progressSaved:m=>onVerifiedProgress?.(m.progress,m.source,m.serverNow),
  progressError:()=>onError?.('Не удалось записать сохранение на этом устройстве.'),
  positionCorrection:m=>onPositionCorrection?.(m),
  combat:m=>onCombat?.(m,id),mobStrike:m=>onMobStrike?.(m,id)
 });
 const setMount=m=>{
  const next={mountState:m.mountState||'foot',mountId:m.mountId??null,owned:m.owned??mount.owned};
  if(next.mountState!==mount.mountState||next.mountId!==mount.mountId||next.owned!==mount.owned){
   mount=next;onMountChange?.(mount);
  }
 };
 const pipe={readyState:1,on(type,handler){handlers.set(type,handler);},close(){
  if(!closed){ready=false;onError?.('Локальный мир остановлен. Открой игру заново.');}
 },send(raw){
  const m=JSON.parse(raw);
  if(m.type==='welcome'){
   id=m.id;ready=true;onVerifiedProgress?.(m.progress,'welcome',m.serverNow);
   setMount(m.mount);onMobs?.(m.mobs);onVitals?.(m);onStatus?.('ready');return;
  }
  if(m.type==='snapshot'){
   onMobs?.(m.mobs);
   const own=m.players?.find(player=>player.id===id);
   if(own){setMount(own);onVitals?.(own);}
   return;
  }
  if(m.type==='mountChanged'){setMount(m);return;}
  if(m.type==='mountCasting'){setMount({mountState:'casting',mountId:m.mountId});onMountCast?.(m);return;}
  output[m.type]?.(m);
 }};
 const session=world.attach(pipe,save);
 const input=data=>handlers.get('message')?.(JSON.stringify(data));
 const send=data=>{if(!ready||closed)return false;input(data);return true;};
 function sendPosition(){
  const p=position();if(!p)return;
  lastPosition=p;lastCheckpointAt=Date.now();
  send({type:'move',...p,moveSeq:++moveSeq});
 }
 function tick(dt){
  if(!ready||closed)return;
  elapsed+=dt;
  if(elapsed<.1)return;
  const step=Math.min(elapsed,.25);elapsed=0;
  sendPosition();world.tickOnce(step,Date.now());
 }
 async function checkpoint(){
  if(!ready||closed)return;
  // Flush the latest accepted position and queued automatic saves.
  if(Date.now()>lastCheckpointAt||position()!==lastPosition)sendPosition();
  await session.requestCheckpoint();
 }
 async function close(){
  if(closed)return;
  try{await checkpoint();}finally{closed=true;ready=false;world.close();await save.close();}
 }
 queueMicrotask(()=>{if(!closed)input({type:'join'});});
 return {tick,close,checkpoint,get connected(){return ready},get selfId(){return id},get mount(){return {...mount}},
  sendAttack:(abilityId,mobId=null)=>send({type:'attack',abilityId,mobId}),
  sendCharge:mobId=>send({type:'charge',mobId}),sendHeal:()=>send({type:'heal'}),
  summonMount:()=>send({type:'mountSummon'}),dismount:()=>send({type:'mountDismount'}),
  requestChestStatus:()=>send({type:'chestStatus'}),
  openChest:()=>{sendPosition();return send({type:'chestOpen'});},
  moveChest:(action,slot,requestId)=>send({type:'chestMove',action,slot,requestId}),
  closeChest:()=>send({type:'chestClose'}),
  economy:(kind,args={})=>{sendPosition();return send({type:'economyAction',kind,...args});}};
}
