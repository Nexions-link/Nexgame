import {NARACHE_SMOKEHOUSE,SMOKED_PERCH,smokehouseView,validSmokehouseBatch} from './narache-smokehouse.js?v=64686';
import {HIGH_WATCH_ID,HIGH_WATCH_NAME,HIGH_WATCH_SCOUT,HIGH_WATCH_LEVEL,HIGH_WATCH_REWARD,
 HIGH_WATCH_TRAIL,HIGH_WATCH_ROPE,HIGH_WATCH_DISTANCE,highWatchAvailable,highWatchObjective} from './high-watch-trail.js?v=64685';
import {NORTH_SCOUT_ID,NORTH_SCOUT_NAME,NORTH_SCOUT_LEVEL,NORTH_SCOUT_FORK,NORTH_SCOUT_CROSSING,
 NORTH_SCOUT_RIDGE_MARK,NORTH_SCOUT_SUPPLY,NORTH_SCOUT_REWARD,northScoutObjective,northScoutSignalPhase}
 from './north-scout-survey.js?v=64685';
import {createExpeditionLandmarkArt} from './expedition-landmark-art.js?v=64656';
import {raceDisplayName} from './race-identity.js?v=64642';
import {campCookingFireAt,NARACHE_BROTH,CAMP_COOKING_CAP} from './camp-cooking-data.js?v=64669';
import {COOKING_UI_RECIPES,SMOKED_UI_RECIPE,cookingUiBlock,createProfessionsPanel} from './professions-panel.js?v=64686';
import {FISHING_GUIDE,FISHING_GUIDE_QUEST} from './fishing-data.js?v=2';
import {createHunterProjectiles} from './hunter-projectiles.js?v=64608';
import {getBowReleasePose} from './bow-visual.js?v=64658';
import {BOW_COMBAT_HOLD_SECONDS} from './bow-pose.js?v=64658';
import {createPartyInterface,partyClassInfo} from './party-interface.js?v=64642';
import {defaultHotbarForClass} from '../hotbar.js?v=64604';
import {createChestSheet} from './chest-sheet.js?v=3';
import {createCharacterPreview} from './character-preview.js?v=64608';
import {createPlayerTradeUi,TRADE_BAG_MIME} from './player-trade-ui.js?v=64686';
import {renderCharacterSheet} from './character-sheet.js?v=64686';
import {renderChiefRewardChoice} from './quest-reward-choice.js?v=1';
import {questWaypoint,isAcceptedQuest,trackedQuestMap} from './starter-quest-guidance.js?v=64685';
import {createQuestTracking} from './quest-tracking-state.js?v=64685';
import {createQuestJournal} from './quest-journal.js?v=64668';
import {forestMoodAt} from './whispering-forest.js';
import {createForestAmbience} from './forest-ambience.js?v=1';
import {EXPEDITION_SCOUT,EXPEDITION_SITES,EXPEDITION_LEVEL,EXPEDITION_REWARD,readExpedition,expeditionJournal} from './expedition-quest.js?v=1';
import {FOREST_DEN_SITES,FOREST_HUNT_KILLS,FOREST_HUNT_REWARD,readForestHunt,forestHuntJournal,forestHuntAvailable} from './forest-hunt-quest.js?v=1';
import {SCOUT_SUPPER_TITLE,SCOUT_SUPPER_OFFER,SCOUT_SUPPER_DONE,SCOUT_SUPPER_REWARD,
 scoutSupperStage,scoutSupperAvailable,scoutSupperObjective,scoutSupperJournal} from './scout-supper.js?v=64669';
import {SCOUT_LANTERN,createScoutLanternArt} from './scout-lantern.js?v=64666';
import {FOREST_CACHE_SITE,FOREST_CACHE_WATCH,FOREST_CACHE_TITLE,FOREST_CACHE_REWARD,FOREST_CACHE_CLUE,forestCacheStage,forestCacheAvailable,forestCacheJournal} from './forest-cache-quest.js?v=64665';
import {createForestCacheArt} from './forest-cache-art.js?v=64659';
import {createForestDenArt} from './forest-den-art.js?v=64660';
import {dressHerbalist} from './herbalist-costume.js?v=64662';
import {dressCopperArrow} from './copper-arrow-outfit.js?v=64679';
import {readMountQuest,mountQuestOffer,mountQuestJournal} from './mount-quest.js?v=1';
import {renderMountCollection} from './mount-collection.js?v=1';
import {forestCampPoint,forestLocalPoint} from './whispering-forest.js';
import {questProgressSummary,renderQuestProgressPanel} from './quest-progress-panel.js?v=64685';
// Offline spherical NexGame systems. Use the unchanged production rules for items,
// abilities, hotbar, loot and dummy statistics; do not connect to multiplayer or saves.
import {HOTBAR_ART,HOTBAR_SHORT,HOTBAR_AUTO_ACTIVE} from './native-hotbar-art.js?v=64686';
import {createItemIcon} from './inventory-art.js?v=64686';
import {createItemTooltip} from './item-tooltip.js?v=64686';
import {interfaceShortcut} from './interface-shortcuts.js?v=64651';
import {getAbilityRangeIndicator,getAbilityResourceIndicator} from './ability-range-visuals.js?v=2';
import {levelExperienceRequirement,earnedExperienceSince} from './level-progression.js?v=1';
import {compareEquipment,itemStatRows,formatBagEquipmentChanges} from './equipment-comparison.js?v=64686';
import {ITEM_CATALOG,MERCHANT_STOCK,deriveStats,itemStackLimit,effectiveShield} from '../items.js?v=64686';
import {equipBowVisual} from './orc-avatar.js?v=64658';
import {ABILITY_DEFINITIONS,getAbilityDefinition,getClassDefinition,getClassAbilities,rollHunterDamage,createAbilityRuntime,tickAbilityRuntime,abilityFailure,activateAbility,changeResource,WARRIOR_RAGE_ON_HURT,WARRIOR_RAGE_DECAY} from '../skills.js?v=64604';
import {DEFAULT_HOTBAR,normalizeHotbar,assignHotbarSlot,availableHotbarActions,actionDefinition} from '../hotbar.js?v=64604';
import {attachAbilityDrag} from './ability-drag-drop.js?v=1';
import {attachBagDiscardDrag} from './bag-discard-drag.js?v=64612';
import {goToCharacterSelection} from './character-navigation.js?v=1';
import {TRAINING_DUMMY,createTrainingStats,applyTrainingHit,updateTrainingTarget} from '../training.js?v=0.3.5.1';
import {PLAINSTRIDER_REQUIRED_CLIPS,validatePlainstriderGltf,advancePlainstriderVisual,resetPlainstriderVisual,resetWalkingClip,PLAINSTRIDER_VISUAL_SCALE} from '../plainstrider-model.js?v=0.6.43.35';
import {AXE_TUNER_DEFAULTS} from '../axe-tuner.js?v=0.3.7.0';
import {BATTLEFURY_ITEM_ID,BATTLEFURY_TUNER_DEFAULTS,BATTLEFURY_TUNER_FIELDS,BATTLEFURY_TUNER_GROUPS,readBattlefuryTuning,saveBattlefuryTuning,applyBattlefuryPose} from './battlefury-tuner.js?v=64658';
import {SWORD_TUNER_DEFAULTS} from '../sword-tuner.js?v=0.3.7.0';
import {DAGGER_TUNER_DEFAULTS} from '../dagger-tuner.js?v=0.3.7.0';
import {SHIELD_TUNER_DEFAULTS} from '../shield-tuner.js?v=0.3.7.0';
import {GATHER_QUESTS,GATHER_RESPAWN_SECONDS,OFFLINE_CHEST,createGatherWorld} from './gather-world.js?v=64609';
import {BANDIT_WEAPON_ITEM,BANDIT_WEAPON_REQUIRED,BANDIT_WEAPON_RESPAWN_SECONDS,createBanditWeaponWorld} from './bandit-weapons.js?v=1';
import {createCampActions} from './camp-actions.js?v=64686';
import {paintCastBar,hideCastBar} from './cast-bar.js?v=64686';
import {createTargetAttackCue} from './target-attack-cue.js?v=1';
import {createTargetAttackHud} from './target-attack-hud.js?v=1';
import {OFFLINE_RPG_SAVE_KEY,clearOfflineProgress} from './progress-reset.js?v=1';
import {HIT_REACTION_SECONDS} from '../combat-feedback.js?v=0.3.7.0';
import {createSphereCombatFeedback} from './sphere-combat-feedback.js?v=1';
import {createXpFeedback} from './xp-feedback.js?v=1';
import {createLevelUpFeedback} from './level-up-feedback.js?v=64604';
import {createSphericalCombatVfx} from './sphere-combat-vfx.js?v=2';
import {createQuestMarkerFactory} from './quest-markers.js?v=3';
import {createCameraTargetFilter} from './camera-targeting.js?v=1';
import {createHostileTargetCycle,nearbyInteractable,CORPSE_LOOT_RANGE} from './interaction-targeting.js?v=64686';
import {isQuestDock,isQuestSpeaker,isQuestSpeakerInReach,positionQuestDock,questDockAllowsWorld} from './quest-dock.js?v=64686';
import {sphereFacingYaw,turnSphereYaw,sphereFacingError} from './mob-facing.js?v=1';
import {BOSS_POSITION,SCOUT_POSITION,RELIC_POSITION,QUEST_LINES,mentorChainNumber,mentorGlyph,mentorJournalRows,migrateMentorQuest,createMentorChain} from './mentor-chain.js?v=1';
import {createMentorWorld} from './mentor-world.js?v=1';
import {createSphericalTargetRing} from './spherical-target-ring.js?v=1';
import {animateSphericalTauren} from './tauren-animation.js?v=64658';
import {beginPlayerHitReaction,resetPlayerHitReaction} from './player-hit-reaction.js?v=1';
import {incomingShieldHit,sphericalMeleeFacing} from './sphere-combat.js?v=64686';
import {createCombatTimeline,MELEE_RANGE,APPROACH_RANGE,rageForHit,rollMeleeDamage} from './combat-timeline.js?v=2';
import {equipmentGrip,applyEquipmentTransform} from './equipment-grip.js?v=64658';
import {createEquipmentVisualSwitcher} from './equipment-visual-switcher.js?v=1';
import {EQUIPMENT_LABELS,equipFromBag,unequipToBag} from './equipment-rules.js?v=64686';
import {applyWeaponQuality,itemRarity,QUALITY_VISUALS,highestLootRarity} from '../item-quality.js?v=0.3.7.1';
import {styleShieldGlb} from '../shield-assets.js?v=0.3.7.1';
import {canWalkCamp,cameraObstruction} from './sphere-physics.js?v=15';
import {canWadeAtLocal} from './start-zone.js?v=64609';
import {moveMobToward,mobSegmentClear} from './mob-navigation.js?v=1';
import {consumeAnimationTime} from './animation-budget.js?v=1';
import {advanceCreatureGait} from './creature-gait.js?v=3';
import {longstriderWalkPhase,advanceLongstriderHead,createLongstriderHeadRig,clearLongstriderHeadPose,applyLongstriderHeadPose,resetLongstriderHeadRig} from './longstrider-motion.js?v=2';
import {queueLongstriderSnapshot,sampleLongstriderSnapshot,resetLongstriderSnapshot} from './longstrider-interpolation.js?v=1';
import {advanceMobImpact,mobVisualMode} from './mob-impact.js?v=1';
import {advanceCreatureSecondary,applyCreatureSecondary,resetCreatureSecondary,shouldReplayCreatureHurt} from './creature-secondary.js?v=7';
import {advanceCreatureStrike,resetCreatureStrike} from './creature-strike.js?v=1';
import {createSphericalStomp} from './sphere-skill-effects.js?v=1';
import {createMobDeath} from './mob-death.js?v=2';
import {NORMAL_MOB_RESPAWN_SECONDS,advanceCorpseTimer,advanceRespawnTimer,canStoreCorpseRow,takeCorpseRow,takeAllCorpseRows} from './corpse-loot.js?v=4';
import {rollCreatureLoot} from './loot-tables.js?v=64686';
import {creatureByIndex,CREATURE_SPAWNS,BANDIT_SPAWNS,BANDIT_QUEST_GIVER,BANDIT_QUEST_KILLS,BANDIT_QUEST_MIN_LEVEL,BANDIT_BOSS_SCALE} from './creature-registry.js?v=6';
import {createForestWolfVisual} from './forest-wolf-visual.js?v=8';
import {createBanditVisual} from './bandit-visual.js?v=3';
import {rollCreatureCoins} from './creature-types.js?v=1';
import {creatureTypeForMob,CREATURE_TYPE_LABELS,CORPSE_COIN_ID,isValidCorpseCoins} from './creature-types.js?v=1';
import {DOLGONOG_SPAWNS,mobLevelForIndex,mobBaseExperience,monsterKillExperience,monsterDifficulty,MONSTER_LEVEL_COLORS,monsterMaxHealth,monsterAttackDamage} from './mob-levels.js?v=1';
import {sellInventorySlot,buyBackFromMerchant,restoreBuyback} from './merchant-trade.js?v=64686';

const UP_AXIS=[0,1,0], TAU=Math.PI*2;
const SPAWNS=DOLGONOG_SPAWNS.slice(0,-1);
const SAVE_KEY=OFFLINE_RPG_SAVE_KEY;
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const xpRequired=levelExperienceRequirement;
const pretty=num=>Number(num).toLocaleString('ru-RU',{maximumFractionDigits:1});
const LABEL=EQUIPMENT_LABELS;
const EQUIP_SLOTS=['weapon','shield','head','chest','legs','hands','waist','wrists','feet'];
const ICON={autoShot:'🏹',arcaneShot:'✦',concussiveShot:'❄',multiShot:'➶',aimedShot:'◎',charge:'➤',autoAttack:'⚔️',thunderStomp:'💥',heavyStrike:'🪓',healingPotion:'🧪'};
const initial=()=>({level:1,xp:0,gold:30,resource:0,hp:null,inventory:[{id:'wornAxe',qty:1},{id:'healingPotion',qty:3}],equipment:{},kills:0,quest:0,gatherStage:0,gatherAvailable:false,chestInventory:[],buyback:[],hotbar:DEFAULT_HOTBAR});
function restore(){
 try {
  const raw=JSON.parse(localStorage.getItem(SAVE_KEY));
  if(!raw||typeof raw!=='object')return initial();
  const safe=initial();
  safe.level=clamp(Math.floor(Number(raw.level)||1),1,60);
  safe.xp=clamp(Math.floor(Number(raw.xp)||0),0,999999);
  safe.gold=clamp(Math.floor(Number(raw.gold)||0),0,999999);
  safe.resource=clamp(Number(raw.resource)||0,0,100);
  safe.hp=raw.hp==null?null:Math.max(1,Number(raw.hp)||1);
  safe.kills=clamp(Math.floor(Number(raw.kills)||0),0,3);
  safe.quest=migrateMentorQuest(raw.quest);
  safe.gatherStage=clamp(Math.floor(Number(raw.gatherStage)||0),0,4);
  safe.gatherAvailable=!!raw.gatherAvailable&&safe.gatherStage>=2&&safe.gatherStage<=3;
  safe.chestInventory=Array.isArray(raw.chestInventory)?
   raw.chestInventory.slice(0,OFFLINE_CHEST.slots).filter(entry=>entry&&(ITEM_CATALOG[entry.id]||entry.id==='healingPotion')&&Number.isFinite(entry.qty)&&entry.qty>0)
    .map(entry=>({id:entry.id,qty:clamp(Math.floor(entry.qty),1,itemStackLimit(entry.id))})):[];
  safe.inventory=Array.isArray(raw.inventory)?raw.inventory.slice(0,12).filter(x=>x&&
   (ITEM_CATALOG[x.id]||x.id==='healingPotion')&&Number.isFinite(x.qty)&&x.qty>0).map(x=>({id:x.id,qty:Math.min(itemStackLimit(x.id),Math.floor(x.qty))})):safe.inventory;
  safe.equipment={};
  for(const slot of EQUIP_SLOTS){const id=raw.equipment?.[slot]?.id;if(ITEM_CATALOG[id]?.slot===slot)safe.equipment[slot]={id};}
  safe.hotbar=normalizeHotbar(raw.hotbar,'warrior',safe.level);
  safe.buyback=restoreBuyback(raw.buyback);
  return safe;
 }catch{return initial();}
}
export function createOfflineRpg({THREE,scene,hero,makeCharacter,playerNormal,getRadius,toNormal,toLocal,heightAt,camera,canvas,preview=false,authenticatedProfile=null,canShowCooking=()=>true}){
 const hunterProjectiles=createHunterProjectiles(THREE,scene);
 const classId=authenticatedProfile?.classId==='hunter'?'hunter':'warrior';
 const classHotbar=defaultHotbarForClass(classId);
 const serverInitial=()=>{
  const safe=initial(),row=authenticatedProfile;
  safe.level=Number.isSafeInteger(row.level)&&row.level>=1&&row.level<=60?row.level:1;
  safe.xp=row.experience||0;safe.gold=row.gold||0;
  safe.hp=row.health??null;safe.resource=row.resource||0;
  safe.inventory=Array.isArray(row.inventory)?row.inventory.filter(Boolean).map(item=>({...item})):[];
  safe.equipment=row.equipment||{};
  safe.quest=row.quests?.mentor?.step||0;
  safe.kills=row.quests?.mentor?.kills||0;
  safe.gatherStage=row.quests?.gather?.stage||0;
  safe.gatherAvailable=safe.gatherStage>=1&&safe.gatherStage<=3&&
   row.quests?.gather?.accepted===false;
   safe.banditQuest=row.quests?.bandit||{stage:0,kills:0};
  safe.banditChiefQuest=row.quests?.banditChief||{stage:0};
  safe.expedition=readExpedition(row.quests?.expedition);
  safe.northScout=row.quests?.northScout??{stage:0};
  safe.highWatch=row.quests?.highWatch??{stage:0};
  safe.forestHunt=readForestHunt(row.quests?.forestHunt);
  safe.forestCache={stage:forestCacheStage(row.quests?.forestCache)};
  safe.scoutSupper={stage:scoutSupperStage(row.quests?.scoutSupper)};
  safe.fishing=row.quests?.fishing??null;
  safe.mountQuest=readMountQuest(row.quests?.mountQuest);
  safe.mounts=Array.isArray(row.quests?.mounts)?[...row.quests.mounts]:[];
  safe.banditWeaponsQuest=row.quests?.banditWeapons||{stage:row.quests?.banditChief?.stage>0?2:0};
  safe.hotbar=normalizeHotbar(row.actionBar?.length?row.actionBar:classHotbar,classId,safe.level);
  return safe;
 };
 const state=preview?initial():authenticatedProfile?serverInitial():restore(),runtime=createAbilityRuntime();
 state.classId=classId;
 const forestAmbience=createForestAmbience({storage:preview?null:localStorage});
 let chiefRewardSelection=null,chiefRewardSubmitting=false,chiefRewardRenderSnapshot=null;
 let serverBagSlots=Array.isArray(authenticatedProfile?.inventory)?
  authenticatedProfile.inventory.map(row=>row?{...row}:null):Array(12).fill(null);
 // The UI compacts occupied cells, but mutations must keep real server slots.
 function syncServerBag(rows){
  if(!authenticatedProfile||!Array.isArray(rows))return false;
  serverBagSlots=Array.from({length:Math.max(12,Math.min(108,rows.length))},(_,i)=>rows[i]?{...rows[i]}:null);
  state.inventory=serverBagSlots.filter(Boolean).map(row=>({...row}));
  return true;
 }
 let cookingSkill=0,cookingSerial=null,cookingPending=null,cookingDisplay='';
 let smokehouseJob=null,smokehouseSerial=0,smokehousePending=null,smokeClock=null,announcedSmokehouseAt=null;
 const cookHud=$('campCooking'),cookDetail=$('campCookingDetail'),cookTitle=$('campCookingTitle');
 const recipes=COOKING_UI_RECIPES.map(recipe=>({...recipe,
  button:$(recipe.food.id===NARACHE_BROTH.id?'campCookingAction':'campCookingDace')}));
 const professions=createProfessionsPanel({document,items:ITEM_CATALOG,cook:cookingAction,smokehouse:smokehouseAction});
 let professionsReturnFocus=null,lastProfessionsState='';
 function professionsSnapshot(){
  const connected=!!(authenticatedProfile&&cookingSerial!==null&&isOnline());
  const normal=connected&&getRadius()===261&&state.hp>0&&canShowCooking()&&playerNormal();
  const fire=normal?campCookingFireAt(normal.x,normal.y,normal.z):null;
  const near=!!fire;
  const smokingNear=!!normal&&distance(NARACHE_SMOKEHOUSE)<=2.75;
  const smoke={...currentSmokehouseView(),near:smokingNear,pending:!!smokehousePending,
   resting:smokingNear&&!inCombat()&&clock-lastCombatAt>=5};
  return {connected,near,fireName:fire?.name,resting:near&&!inCombat()&&clock-lastCombatAt>=5,
   learned:state.fishing?.stage===2,fishing:state.fishing,skill:cookingSkill,smoke,
   count:itemCount,pending:cookingPending?.kind,refresh:professionsSnapshot};
 }
 function refreshProfessions(body,context=professionsSnapshot(),force=false){
  const key=JSON.stringify([context.connected,context.near,context.fireName,context.resting,context.fishing?.stage,
   context.fishing?.skill,context.fishing?.questFish,context.skill,context.pending,context.smoke,itemCount(SMOKED_PERCH.ingredient),
   ...recipes.flatMap(r=>r.food.ingredients.map(({id})=>itemCount(id)))]);
  if(!force&&key===lastProfessionsState)return;
  lastProfessionsState=key;
  professions.update(body,context);
 }
 for(const recipe of recipes){
  recipe.titleNode=recipe.button?.querySelector('span');recipe.noteNode=recipe.button?.querySelector('small');
 }
 const foodForItem=id=>id===SMOKED_PERCH.id?SMOKED_UI_RECIPE:recipes.find(({food})=>food.id===id);
 function smokehouseAction(action,qty){
  if(smokehousePending||cookingSerial===null||!isOnline())return;
  if(action==='load'&&!validSmokehouseBatch(qty)||!['load','collect'].includes(action))return;
  const requestId=crypto.randomUUID();
  if(!sendAccountAction('naracheSmokehouse',{requestId,serial:smokehouseSerial+1,action,...(action==='load'?{qty}:{})}))return;
  smokehousePending={requestId,action};professions.status('');paintCooking();
 }
 const setSmokeClock=epoch=>{
  if(Number.isSafeInteger(epoch)&&epoch>0)smokeClock={epoch,monotonic:performance.now()};
 };
 function currentSmokehouseView(){
  const time=smokeClock?smokeClock.epoch+performance.now()-smokeClock.monotonic:Date.now();
  return smokehouseView(smokehouseJob,time);
 }
 function paintCooking(){
  if(!cookHud)return;
  if(!modal.hidden&&modal.dataset.kind!=='professions'){
   if(!cookHud.hidden)cookHud.hidden=true;
   return;
  }
  const context=professionsSnapshot();
  const hidden=!context.near||!modal.hidden;
  if(cookHud.hidden!==hidden)cookHud.hidden=hidden;
  if(!modal.hidden){
   const body=$('mbody');
   if(body.querySelector('.ngw-professions'))refreshProfessions(body,context);
  }
  if(hidden)return;
  const {learned:ready,resting,fireName}=context;
  if(cookTitle&&cookTitle.textContent!==fireName)cookTitle.textContent=fireName;
  const label=!ready?'Сначала заверши «Первую поклёвку».':
   'Кулинария '+cookingSkill+'/'+CAMP_COOKING_CAP+(resting?'':' · только вне боя');
  if(cookingDisplay!==label){cookDetail.textContent=label;cookingDisplay=label;}
  for(const {food,cook,button,fish,titleNode,noteNode} of recipes){
   if(!button)continue;
   const locked=cookingSkill<food.skillRequired;
   const counts=food.ingredients.map(({id})=>itemCount(id));
   const disabled=!!cookingUiBlock(food,context);
   const name=cookingPending?.kind===cook?'Готовим…':food.name+(food.yield>1?' ×'+food.yield:'');
   const note=locked?'Навык '+food.skillRequired:fish.map((label,i)=>label+' '+counts[i]+'/'+food.ingredients[i].qty).join(' · ');
   if(button.disabled!==disabled)button.disabled=disabled;
   if(titleNode&&titleNode.textContent!==name)titleNode.textContent=name;
   if(noteNode&&noteNode.textContent!==note)noteNode.textContent=note;
  }
 }
 function cookingAction(kind,batch=1){
  if(cookingSerial===null||cookingPending)return;
  const recipe=kind===SMOKED_UI_RECIPE.eat?SMOKED_UI_RECIPE:recipes.find(r=>r.cook===kind||r.eat===kind);
  if(!recipe)return;
  if(kind===recipe.cook&&cookingUiBlock(recipe.food,professionsSnapshot(),batch))return;
  if(kind===recipe.eat){
   if(!itemCount(recipe.food.id))return;
   if(inCombat()||clock-lastCombatAt<5||state.hp<=0)return msg('Есть можно только вне боя');
   if(state.hp>=stats().maxHp)return msg('Здоровье уже полное');
  }
  const requestId=crypto.randomUUID();
  if(sendAccountAction(kind,{requestId,serial:cookingSerial+1,...(kind===recipe.cook&&batch>1?{batch}:{})})!==true)return;
  cookingPending={kind,requestId};
  professions.status('');
  paintCooking();
 }
 for(const recipe of recipes)recipe.button?.addEventListener('click',()=>cookingAction(recipe.cook));
 const isAccountHero=()=>!!authenticatedProfile;
 const serverBagSlot=(clientIndex)=>{
  const row=state.inventory[clientIndex];if(!row)return -1;
  const ordinal=state.inventory.slice(0,clientIndex+1).filter(r=>r.id===row.id).length;
  let found=0;
  for(let i=0;i<serverBagSlots.length;i++)
   if(serverBagSlots[i]?.id===row.id&&++found===ordinal)return i;
  return -1;
 };
 const sendAccountAction=(kind,params={})=>{
  if(!isOnline())return msg('Нет связи с сервером. Изменения не применены.');
  if(!multiplayer.economy(kind,{...params,
   ...(['merchantBuy','merchantSell'].includes(kind)?{requestId:crypto.randomUUID()}:{} )})){
   msg('Не удалось отправить команду');return false;
  }
  return true;
 };

 const northScoutAvailable=()=>state.northScout?.stage===0&&state.level>=NORTH_SCOUT_LEVEL&&state.expedition.stage>=2;
 const northLabels={northScoutFork:'Указатель',northScoutBridge:'Сигнальная лента',northScoutRidge:'Знак разведчиков',northScoutDepot:'Полевой склад'};
 let northPending=null,northSignal=null,northPainted='',northDockSnapshot=null;
 function northAction(action,extra={}){
  if(northPending&&performance.now()-northPending.at<4500)return;
  const requestId=crypto.randomUUID();
  if(!sendAccountAction('northScout',{action,requestId,...extra}))return;
  northPending={action,requestId,at:performance.now()};
  paintNorthSignal();
 }
 function paintNorthSignal(){
  if(modal.hidden||modal.dataset.kind!=='northScoutBridge')return;
  const button=modal.querySelector('[data-north-signal-button]'),status=modal.querySelector('[data-north-signal-status]');
  if(!button||!status)return;
  const now=performance.now();
  if(northPending&&now-northPending.at>=4500)northPending=null;
  const phase=northSignal&&northSignal.armedAt===state.northScout?.armedAt?
   northScoutSignalPhase(northSignal.armedAt,Math.floor(northSignal.serverNow+now-northSignal.at)):'idle';
  const next=phase+'|'+(northPending?.action||'');
  if(next===northPainted)return;
  northPainted=next;
  scene.getObjectByName('north-scout-clearing-draft')?.userData.setSignalPhase?.(phase);
  button.dataset.phase=phase;
  button.disabled=!!northPending||phase==='waiting';
  button.textContent=phase==='clear'?'Отметить проход':phase==='waiting'?'Жди сигнала':phase==='expired'?'Проверить снова':'Проверить ленту';
  status.textContent=northPending?'Проверяем…':phase==='clear'?'◆ Свободно!':'waiting'===phase?
   '● Лента натянута. Подожди.':phase==='expired'?'Сигнал прошёл. Попробуй ещё раз.':'Когда лента опустится, отметь проход.';
 }
 const rightHand=hero.arms[1]?.hand,leftHand=hero.arms[0]?.hand;
 const modelSlots={weapon:null,shield:null};
 let battlefuryTuning=readBattlefuryTuning(localStorage);
 function tuneBattlefury(values){
  battlefuryTuning=saveBattlefuryTuning(localStorage,values);
  if(state.equipment.weapon?.id!==BATTLEFURY_ITEM_ID||!modelSlots.weapon||!rightHand)return;
  const grip=applyBattlefuryPose(modelSlots.weapon,rightHand,battlefuryTuning);
  hero.root.userData.equipmentGrip.weapon=grip;
  characterPreview.refresh();
 }
 const characterPreview=createCharacterPreview({THREE,heroRoot:hero.root});
 hero.root.userData.equipmentGrip={weapon:equipmentGrip('weapon'),shield:equipmentGrip('shield')};
 hero.root.userData.weaponKind='none';
 const modelLoader=import('https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/loaders/GLTFLoader.js')
  .then(({GLTFLoader})=>new GLTFLoader()).catch(()=>null);
 // Keep the decoded GLB in memory: progress checkpoints must never trigger
 // another network fetch (or remove visible gear from the player's hand).
 const cachedEquipmentGltf=new Map();
 async function loadEquipmentGltf(url){
  const loader=await modelLoader;
  if(!loader)throw Error('GLTFLoader unavailable');
  let loading=cachedEquipmentGltf.get(url);
  if(!loading){
   loading=loader.loadAsync(url);
   cachedEquipmentGltf.set(url,loading);
   loading.catch(()=>{if(cachedEquipmentGltf.get(url)===loading)cachedEquipmentGltf.delete(url);});
  }
  return loading;
 }
 const equipmentVisuals=createEquipmentVisualSwitcher({
  load:spec=>loadEquipmentGltf(spec.url),
  clear:(slot)=>{
   modelSlots[slot]?.removeFromParent();
   modelSlots[slot]=null;
   hero.root.userData.equipmentGrip[slot]=equipmentGrip(slot);
   if(slot==='weapon')hero.root.userData.weaponKind='none';
   const hand=slot==='weapon'?rightHand:leftHand;
   if(hand){
    const grip=hero.root.userData.equipmentGrip[slot];
    hand.rotation.set(grip.x,grip.y,grip.z,grip.order);
   }
   characterPreview.refresh();
  },
  swap:(slot,gltf,spec)=>{
   const {hand,kind,tuning,def}=spec;
   const unique=slot==='weapon'&&def?.adminOnly;
   // Clone the cached source. Never move it from another player or preview.
   const mesh=unique?new THREE.Group():gltf.scene.clone(true);
   if(unique){
    const asset=gltf.scene.clone(true),bbox=new THREE.Box3().setFromObject(asset);
    const dim=bbox.getSize(new THREE.Vector3());
    const scale=1.95/Math.max(.001,dim.x,dim.y,dim.z);
    const center=bbox.getCenter(new THREE.Vector3());
    asset.scale.multiplyScalar(scale);
    asset.position.sub(center.multiplyScalar(scale));
    mesh.add(asset);
   }
   mesh.name='gear-'+(slot==='shield'?'shield':kind);
   const grip=unique?applyBattlefuryPose(mesh,hand,battlefuryTuning):
    applyEquipmentTransform(mesh,hand,{slot,kind,tuning,sourceId:def?.sourceId});
   // Atomic replacement: attach the fully prepared model BEFORE removing
   // the old one. On iPhone it cannot vanish during repeated progress saves.
   const old=modelSlots[slot];
   hand.add(mesh);
   modelSlots[slot]=mesh;
   hero.root.userData.equipmentGrip[slot]=grip;
   old?.removeFromParent();
   if(slot==='weapon'){
    hero.root.userData.weaponKind=kind;
    applyWeaponQuality(THREE,hero.root,kind,def?.rarity);
   }
   if(slot==='shield')styleShieldGlb(THREE,mesh,def?.rarity);
   characterPreview.refresh();
  },
  onError:(slot,error)=>console.warn('Planet equipment model unavailable',slot,error)
 });
 function updateEquipmentVisuals(){
  const weaponDef=ITEM_CATALOG[state.equipment.weapon?.id];
  const wasBowVisible=hero.root.userData.hunterBow?.visible===true;
  const previousWeaponKind=hero.root.userData.weaponKind;
  if(weaponDef?.weaponKind==='bow')equipBowVisual(THREE,hero);
  if(hero.root.userData.hunterBow)hero.root.userData.hunterBow.visible=weaponDef?.weaponKind==='bow';
  const shieldDef=effectiveShield(state.equipment);
  const weaponKind=weaponDef?.weaponKind||null;
  if(weaponKind!=='bow')cancelBowShot();
  const shieldKind=shieldDef?.rarity==='uncommon'||shieldDef?.rarity==='rare'?'kite':shieldDef?'round':null;
  let weapon=null,shield=null;
  if(weaponKind&&rightHand){
   const data={axe:['tauren-axe-v0.1.glb',AXE_TUNER_DEFAULTS,'axe'],
    sword:['plains-sword-v0.1.glb',SWORD_TUNER_DEFAULTS,'sword'],
    dagger:['steppe-dagger-v0.1.glb',DAGGER_TUNER_DEFAULTS,'dagger']}[weaponKind];
   const url=weaponDef?.modelPath||data&&'../assets/weapons/'+data[0];
   if(url)weapon={url,key:weaponDef.id+'|'+url,
    tuning:weaponDef?.modelPath?battlefuryTuning:data[1],
    kind:weaponDef?.modelPath?'axe':data[2],hand:rightHand,def:weaponDef};
  }
  if(shieldKind&&leftHand){
   const name=shieldKind==='kite'?'nexgame_kite_shield_quality.glb':'nexgame_round_shield_poor.glb';
   const url='../assets/shields/'+name;
   shield={url,key:shieldDef.id+'|'+url,tuning:SHIELD_TUNER_DEFAULTS[shieldKind],
    kind:shieldKind,hand:leftHand,def:shieldDef};
  }
  // Repeated server progress packets with identical equipment are no-ops.
  // Pending loads are coalesced; only changed slots are rebuilt.
  void equipmentVisuals.update('weapon',weapon?.key??null,weapon);
  void equipmentVisuals.update('shield',shield?.key??null,shield);
  hero.root.userData.weaponKind=weaponKind||'none';
  if(wasBowVisible!==(hero.root.userData.hunterBow?.visible===true)||previousWeaponKind!==(weaponKind||'none'))
   characterPreview.refresh();
 }

 let target=null,autoplay=false,swing=0,clock=0,messageUntil=0,pendingLoot=null,pendingLootTake=null,gatherCast=null,
  blockRemaining=0,approach=null,chargeRequestedAt=0;
 const targetAttackCue=createTargetAttackCue(),targetAttackHud=createTargetAttackHud({document});
 function paintTargetAttackCue(){
  targetAttackHud.paint(targetAttackCue.read(target,{connected:isOnline(),playerAlive:state.hp>0}));
 }
 const timeline=createCombatTimeline();
 let bowAttack=null,pendingBowRelease=null,bowGeneration=0,bowCombatUntil=-1;
 const recentBowReleases=[],remoteBowReleases=[];
 function cancelBowShot(clearFlights=false){
  bowGeneration++;bowAttack=null;pendingBowRelease=null;recentBowReleases.length=0;
  if(getAbilityDefinition(timeline.current?.skill)?.classId==='hunter')timeline.clear();
  if(clearFlights){hunterProjectiles.clear();remoteBowReleases.length=0;bowCombatUntil=-1;}
 }
 function beginTimedAttack(id,enemy){
  const started=timeline.start(id,enemy);
  if(started&&getAbilityDefinition(id)?.classId==='hunter')
   bowAttack={abilityId:id,target:enemy,life:enemy?.life,generation:bowGeneration};
  return started;
 }
 function bowShotValid(shot,allowDead=false){
  if(!shot||shot.generation!==bowGeneration||state.hp<=0||
    ITEM_CATALOG[state.equipment.weapon?.id]?.weaponKind!=='bow'||
    authenticatedProfile&&!isOnline())return false;
  const enemy=shot.target,def=getAbilityDefinition(shot.abilityId);
  if(!enemy?.root?.visible||enemy.life!==shot.life||!def||
    !allowDead&&!isLivingHostile(enemy)||distance(enemy)>def.range||!facesTarget(enemy))return false;
  return !['autoShot','aimedShot'].includes(shot.abilityId)||(hero.root.userData.walkBlend||0)<=.05;
 }
 function arrowTarget(enemy){
  return enemy.root.position.clone().addScaledVector(enemy.root.position.clone().normalize(),enemy.kind==='dummy'?1.45:1.4);
 }
 function fireBowArrow(abilityId,pose,point){
  if(!pose?.origin||!point)return false;
  return hunterProjectiles.fire(pose.origin,point,abilityId,{exactOrigin:true,exactTarget:true,
   originAtNock:true,flightTime:Math.max(.10,Math.min(.34,pose.origin.distanceTo(point)/95))});
 }
 // The world calls this after the single hero pose and the mount pose. It
 // cannot launch from the previous frame's wrist or add damage a second time.
 function flushBowReleases(){
  let fired=false;
  // Presence poses run before RPG updates in the world loop. Defer their
  // new arrows too, so projectile.update cannot advance a fresh release
  // before its very first rendered frame at the string.
  for(const release of remoteBowReleases.splice(0)){
   if(isOnline()&&release.mob.root.visible&&release.mob.life===release.life)
    fired=fireBowArrow(release.abilityId,release.pose,arrowTarget(release.mob))||fired;
  }
  const shot=pendingBowRelease;pendingBowRelease=null;
  if(!bowShotValid(shot,true))return fired;
  const pose=getBowReleasePose(THREE,hero);if(!pose)return fired;
  const seen=new Set(shot.target.id?[shot.target.id+':'+shot.life]:[]);
  recentBowReleases.push({abilityId:shot.abilityId,pose,seen,at:Date.now()});
  if(recentBowReleases.length>8)recentBowReleases.shift();
  return fireBowArrow(shot.abilityId,pose,shot.point)||fired;
 }
 function onBowRelease(event,pose){
  if(!isOnline()||getAbilityDefinition(event?.abilityId)?.classId!=='hunter')return false;
  const mob=mobs.find(row=>row.id===event.mobId);
  if(!mob?.root?.visible||mob.life!==event.life||!pose?.origin)return false;
  if(remoteBowReleases.length>=48)remoteBowReleases.shift();
  remoteBowReleases.push({abilityId:event.abilityId,mob,life:event.life,
   pose:{origin:pose.origin.clone()}});
  return true;
 }
 let lastCombatAt=-100;
 function inCombat(){
  const current=timeline.current;
  const swinging=current&&current.skill!=='thunderStomp'&&isLivingHostile(current.target);
  const preparingStomp=current?.skill==='thunderStomp'&&!current.impacted&&[...mobs,dummy].some(e=>isLivingHostile(e)&&distance(e)<4.5);
  return swinging||preparingStomp||mobs.some(m=>m.root.visible&&m.hp>0&&!m.corpse&&m.aggro);
 }
 let journalTab='current',merchantTab='buy',selectedEquipmentSlot=null;
 const trackStorageKey='ngw-quest-tracking-v1:'+
  (authenticatedProfile?.characterId||authenticatedProfile?.id||authenticatedProfile?.nickname||'offline');
 const questTracking=createQuestTracking({state,storage:localStorage,key:trackStorageKey});
 let journalRenderSnapshot=null,questPanelSnapshot='',journalReturnFocus=null;
 const questJournal=createQuestJournal({document,
  isOpen:()=>!$('modal').hidden&&$('modal').dataset.kind==='quests',
  onTab:tab=>{journalTab=tab;renderModal();},
  onTrack:id=>{setTrackedQuest(id);draw(false);renderModal();},onClose:closeWindow});
 function setTrackedQuest(id){
  if(id)questTracking.toggle(id);
  else questTracking.select(null);
  journalRenderSnapshot=null;
 }
 let selectedBagSlot=-1,selectedBagItemId=null,bagRenderSnapshot=null,pendingBagDiscard=false;
 if(!preview)document.addEventListener('pointerdown',()=>forestAmbience.unlock(),{passive:true});
 const group=new THREE.Group();scene.add(group);
 // The mesh is bent vertex-by-vertex onto the actual spherical terrain:
 // no texture intersection/z-fighting and a saturated red outline.
 const targetRing=createSphericalTargetRing({THREE,parent:group,getRadius,toNormal,heightAt});
 const stompEffect=createSphericalStomp({THREE,parent:group,getRadius,heightAt});
 const up=new THREE.Vector3(...UP_AXIS),anchorQuat=new THREE.Quaternion(),spinQuat=new THREE.Quaternion();
 const mobs=[],entities=[],citizens=[];
 let multiplayer=null,partyState={groupId:null,leaderId:null,members:[]},onlinePlayers=[],onlineChest=null;
 let mountControlsRef=null,mountCollectionFilter='all',mountCollectionSnapshot=null;
 let selectedAllyId=null;
 const chatHistory=[];
 // Refresh the live party and nearby-player list without touching the chat input.
 // iOS Safari closes its keyboard if the focused input is detached.
 function paintPartyRoster(roster){
  partyInterface.renderRoster(roster);
 }
 const rosterKey=rows=>JSON.stringify(rows.map(({id,name,level})=>[id,name,level]).sort((a,b)=>a[0].localeCompare(b[0])));
 function paintChatHistory(){
  const log=$('partyChatLog');
  if(!log)return;
  const atBottom=log.scrollHeight-log.clientHeight-log.scrollTop<35;
  log.replaceChildren();
  for(const entry of chatHistory){
   const row=document.createElement('div');
   row.className='ngw-chat-entry';
   const prefix=document.createElement('strong');
   prefix.textContent=(entry.channel==='party'?'[Группа] ':'[Мир] ')+(entry.name||'Игрок')+': ';
   const body=document.createElement('span');
   body.textContent=entry.text;
   row.append(prefix,body);log.append(row);
  }
  if(atBottom)log.scrollTop=log.scrollHeight;
 }
 function paintAllyTarget(){
  partyInterface.update();
  const ally=selectedAllyId?onlinePlayers.find(player=>player.id===selectedAllyId):null;
  const frame=$('allyFrame');
  frame.hidden=!ally||!isOnline();
  if(!ally||!isOnline())return false;
  $('allyName').textContent=ally.name||'Игрок';
  $('allyLevel').textContent='Уровень '+(ally.level||1)+' · '+
   raceDisplayName(ally.raceId,'Игрок')+' · '+partyClassInfo(ally.classId).name;
  const max=Number(ally.maxHp)||0,hp=Math.max(0,Number(ally.hp)||0);
  $('allyHpFill').style.width=(max>0?clamp(hp/max*100,0,100):0)+'%';
  $('allyHpText').textContent=max>0?Math.ceil(hp)+' / '+max:'HP —';
  const alreadyMember=partyState.members.some(member=>member.id===ally.id);
  const notLeader=!!partyState.groupId&&partyState.leaderId!==multiplayer?.selfId;
  const invite=$('allyInvite');
  invite.disabled=alreadyMember||notLeader||partyState.members.length>=5;
  invite.textContent=alreadyMember?'В вашей группе':notLeader?'Приглашает лидер':'Пригласить в группу';
  return true;
 }
 function selectAlly(id){
  if(!onlinePlayers.some(row=>row.id===id))return;
  targetEntity(null);
  selectedAllyId=id;
  draw();
 }
 function inviteSelectedAlly(){
  if(!selectedAllyId||!isOnline())return msg('Игрок недоступен');
  if(!multiplayer.invite(selectedAllyId))msg('Не удалось отправить приглашение');
 }
 let chestRetryTimer=null,chestRetryCount=0;
 function clearChestRetry(){
  if(chestRetryTimer!==null)clearTimeout(chestRetryTimer);
  chestRetryTimer=null;chestRetryCount=0;
 }
 const receivedCredits=new Set();
 const isOnline=()=>!!multiplayer?.connected;
 const partyInterface=createPartyInterface({getTransport:()=>multiplayer,
  getParty:()=>partyState,getPlayers:()=>onlinePlayers,getSelected:()=>selectedAllyId,
  getSelf:()=>({name:authenticatedProfile?.nickname||'Странник',level:state.level,
   hp:state.hp,maxHp:stats().maxHp,resource:state.resource,classId,
   raceId:authenticatedProfile?.raceId||'hornfolk'}),
  onSelect:id=>{selectAlly(id);if(!modal.hidden&&modal.dataset.kind==='party')closeWindow();},
  onOpenRoster:()=>openWindow('party'),onTrade:inviteTrade,onNotice:message=>msg(message)});
 function setMultiplayer(transport){multiplayer=transport||null;partyInterface.update();}
 const playerTrade=createPlayerTradeUi({
  getInventory:()=>serverBagSlots,getGold:()=>state.gold,
  getPlayerName:()=>authenticatedProfile?.nickname||'Вы',isConnected:isOnline,
  respond:(...args)=>multiplayer?.tradeRespond?.(...args)??false,
  offer:(...args)=>multiplayer?.tradeOffer?.(...args)??false,
  accept:(...args)=>multiplayer?.tradeAccept?.(...args)??false,
  cancel:(...args)=>multiplayer?.tradeCancel?.(...args)??false,
  notice:message=>msg(message),openInventory:()=>{
   if(!modal.hidden&&modal.dataset.kind==='bag')closeWindow();else openWindow('bag');
  },
  renderItemIcon:(id,doc)=>createItemIcon(doc,id,ITEM_CATALOG[id]),
  bindItemTooltip:(node,id)=>itemTooltip.bind(node,id)
 });
 function inviteTrade(id=selectedAllyId){
  if(!authenticatedProfile)return msg('Обмен доступен авторизованным персонажам.');
  if(!id||!isOnline()||!onlinePlayers.some(player=>player.id===id))return msg('Игрок недоступен для обмена.');
  if(inCombat())return msg('Обмен недоступен во время боя.');
  return multiplayer.tradeInvite?.(id)||msg('Не удалось отправить приглашение к обмену.');
 }
 function onTradeInvite(event){if(isOnline()){itemTooltip.hide();playerTrade.onInvite(event)}}
 function onTradeState(event){if(isOnline()){itemTooltip.hide();playerTrade.onState(event)}}
 function onTradeClosed(event){itemTooltip.hide();playerTrade.onClosed(event)}
 function onTradeNotice(event){itemTooltip.hide();playerTrade.onNotice(event)}
 function onNetworkDisconnect(){
  highWatchPending=null;onHighWatchEscort(null);
  cookingSerial=null;cookingPending=null;smokehousePending=null;paintCooking();
  targetAttackCue.clear();paintTargetAttackCue();
  playerTrade.disconnect();
  if(!authenticatedProfile)return;
  partyInterface.reset();
  cancelBowShot(true);
  pendingBagDiscard=false;
  // A reconnect creates a new socket; authenticated membership can be restored.
  // Never display stale party controls until the server publishes fresh state.
  onPartyState({groupId:null,leaderId:null,members:[]});
  selectedAllyId=null;
  autoplay=false;approach=null;chargeRequestedAt=0;timeline.clear();
  resetPlayerHitReaction(hero.root.userData);
  pendingLootTake=null;chiefRewardSubmitting=false;chiefRewardRenderSnapshot=null;
  stopServerGatherCast();clearChestRetry();
  onlineChest=null;knownChestUsed=null;lastChestRevision=-1;
  if(!modal.hidden&&modal.dataset.kind==='chest')closeWindow();
  draw(false);
 }
 function networkCharacter(){return {level:state.level,hp:state.hp,equipment:state.equipment};}
 function onOnlinePlayers(rows){
  const next=Array.isArray(rows)?rows:[];
  const changed=rosterKey(next)!==rosterKey(onlinePlayers);
  onlinePlayers=next;
  const lostSelection=!!selectedAllyId&&!next.some(peer=>peer.id===selectedAllyId);
  if(lostSelection)selectedAllyId=null;
  paintAllyTarget();
  if(lostSelection)draw(false);
  if(changed&&!modal.hidden&&modal.dataset.kind==='party')paintPartyRoster($('mbody').querySelector('.ngw-party-roster'));
 }
 function onPartyState(event){
  partyState=event||{groupId:null,leaderId:null,members:[]};
  paintAllyTarget();
  if(!modal.hidden&&modal.dataset.kind==='party')paintPartyRoster($('mbody').querySelector('.ngw-party-roster'));
 }
 function onPartyInvite(event){
  partyInterface.receiveInvite(event);
 }
 function onPartyNotice(event){if(event?.message)msg(event.message);}
 function onChat(event){
  if(!event?.text)return;
  chatHistory.push({channel:event.channel,name:event.name,text:event.text});
  if(chatHistory.length>60)chatHistory.shift();
  paintChatHistory();
  if(modal.hidden||modal.dataset.kind!=='party')
   msg((event.channel==='party'?'[Группа] ':'[Мир] ')+(event.name||'Игрок')+': '+event.text,3.3);
 }
 function onChestState(event){
  onlineChest={...(onlineChest||{}),...event};
  if(Array.isArray(event?.inventory))syncServerBag(event.inventory);
  if(Array.isArray(event?.slots)){setChestUsed(event.slots,event.revision);clearChestRetry();}
  if(!modal.hidden&&modal.dataset.kind==='chest'){
   if(Array.isArray(event?.slots)){gathering.setChestOpen(true);chestLabel.visible=false;}
   renderModal();
  }
 }
 function onChestStatus(event){
  if(!Number.isInteger(event?.occupied)||event.occupied<0||
     event.occupied>OFFLINE_CHEST.slots)return;
  if(Number.isInteger(event.revision)&&event.revision<lastChestRevision)return;
  knownChestUsed=event.occupied;
  if(Number.isInteger(event.revision))lastChestRevision=event.revision;
  // A confirmed response ends the rapid initialization retries.
  nextChestStatusCheck=clock+8;
  paintChestLabel();
 }
 function onChestResult(event){
  chestSheet.result(event);
  if(event?.ok&&Array.isArray(event.inventory)){
   if(!syncServerBag(event.inventory))
    state.inventory=event.inventory.filter(Boolean).map(row=>({...row}));
   onlineChest={slots:event.slots,revision:event.revision,inventory:event.inventory};
   setChestUsed(event.slots,event.revision);
   persist();draw();
   if(!modal.hidden&&modal.dataset.kind==='chest')renderModal();
  }else {
   const awaitingOpen=!modal.hidden&&modal.dataset.kind==='chest'&&!Array.isArray(onlineChest?.slots);
   // A server-owned hero position can trail the client after Safari throttles
   // frames. Recheck only an OPEN rejection, never an inventory mutation.
   if(awaitingOpen&&event?.reason==='interaction_too_far'&&
      (!event.kind||event.kind==='chestOpen')&&isOnline()&&chestRetryCount<12){
    chestRetryCount++;
    if(chestRetryTimer!==null)clearTimeout(chestRetryTimer);
    chestRetryTimer=setTimeout(()=>{
     chestRetryTimer=null;
     if(modal.hidden||modal.dataset.kind!=='chest'||Array.isArray(onlineChest?.slots))return;
     if(!isOnline()||multiplayer.openChest(onlineChest?.inventory)===false){
      closeWindow();msg('Нет связи с сервером');
     }
    },700);
    renderModal();return;
   }
   const labels={interaction_too_far:'Подойди ближе к сундуку',untrusted_interaction_context:'Нельзя открыть сундук во время боя',chest_not_open:'Открой сундук заново',chest_transfer_rejected:'В сундуке или рюкзаке нет места',pending_server_inventory:'Дождись загрузки персонажа',server_save_failed:'Сундук временно недоступен'};
   if(awaitingOpen)closeWindow();
   if(event?.reason)msg(labels[event.reason]||'Не удалось переместить предмет. Открой сундук заново.');
   if(!modal.hidden&&modal.dataset.kind==='chest')renderModal();
  }
 }
 let pendingServerGather=null;
 let serverGatherTimer=null;
 // Online plants and bandit daggers share the herbalist's original casting UI
 // and the same Tauren kneeling pose. The server remains authoritative over
 // elapsed cast time, collection range, item grant and cooldown.
 function stopServerGatherCast(){
  if(serverGatherTimer!==null)clearTimeout(serverGatherTimer);
  serverGatherTimer=null;pendingServerGather=null;
  if(!camp.casting){
   hideCastBar(document,'gatherCast');
  }
 }
 function paintServerGatherCast(job,progress,waiting=false){
  const itemId=job.kind==='banditWeapon'?BANDIT_WEAPON_ITEM:GATHER_QUESTS[job.stage]?.item;
  const remaining=Math.max(0,job.durationMs-(Date.now()-job.startedAt));
  paintCastBar(document,'gatherCast',{
   progress,waiting,icon:itemId,
   label:'Сбор: '+(ITEM_CATALOG[itemId]?.name||'Растение'),
   timeText:waiting?'Подтверждение…':(remaining/1000).toFixed(1).replace('.',',')+' с'
  });
 }
 function startServerGatherCast(job,castMs){
  if(serverGatherTimer!==null)clearTimeout(serverGatherTimer);
  job.phase='casting';job.startedAt=Date.now();
  job.durationMs=Math.max(1500,Math.min(20000,Number(castMs)||1500));
  paintServerGatherCast(job,0);
  serverGatherTimer=setTimeout(()=>{
   serverGatherTimer=null;
   if(pendingServerGather!==job)return;
   if(!isOnline()){stopServerGatherCast();return}
   job.phase='finishing';
   paintServerGatherCast(job,100,true);
   const sent=job.kind==='banditWeapon'?
    sendAccountAction('banditWeaponFinish',{index:job.index}):
    sendAccountAction('gatherFinish',{stage:job.stage,index:job.index});
   if(!sent)stopServerGatherCast();
  },job.durationMs+120);
 }
 function updateServerGatherCast(){
  const job=pendingServerGather;
  if(!job||!['casting','finishing'].includes(job.phase))return;
  if(!isOnline()){stopServerGatherCast();return}
  if(Date.now()-job.startedAt>10000){
   stopServerGatherCast();msg('Сервер не подтвердил сбор. Попробуй снова.');return;
  }
  const elapsed=Math.max(0,Date.now()-job.startedAt);
  const percent=job.phase==='finishing'?100:Math.min(100,elapsed/job.durationMs*100);
  paintServerGatherCast(job,percent,job.phase==='finishing'||percent>=100);
 }
 let lastServerScoutRequest=0;
 function onEconomyResult(event){
  if(event?.kind==='inventoryDiscard')pendingBagDiscard=false;
  if(!authenticatedProfile||!event)return;
  if(event.kind==='highWatch'){
   if(event.requestId!==highWatchPending?.requestId)return;
   const {action}=highWatchPending;highWatchPending=null;
   if(!event.ok){
    msg(({high_watch_on_foot:'Спешься и выйди из боя.',interaction_too_far:'Подойди ближе.',
     high_watch_scout_not_at_bend:'Подведи Инея к ветровалу.',high_watch_not_arrived:'Дождись Инея у укрытия.'})[event.reason]||
     'Не удалось продолжить сопровождение.');
   }else if(action==='accept'){
    if(questTracking.trackedIds.length<3&&!questTracking.trackedIds.includes(HIGH_WATCH_ID))setTrackedQuest(HIGH_WATCH_ID);
    msg('Веди Инея по тропе и не уходи далеко.');
   }else if(action==='release-rope')msg('Трос свободен. Теперь к укрытию.');
   else msg('Кордон открыт · '+HIGH_WATCH_REWARD.xp+' опыта · '+HIGH_WATCH_REWARD.gold+' монеты');
   draw(false);return;
  }
  if(event.kind==='northScout'){
   if(event.requestId!==northPending?.requestId)return;
   const {action}=northPending;northPending=null;
   if(!event.ok){
    if(event.reason==='north_scout_wait_for_signal')northSignal=null;
    const notice=({north_scout_wrong_symbol:'Не тот знак. Вспомни отметку на гребне.',
     north_scout_wait_for_signal:'Сигнал уже сменился. Проверь ленту снова.',
     interaction_too_far:'Подойди ближе.',interaction_in_combat:'Сначала выйди из боя.'
    })[event.reason]||'Действие не выполнено. Попробуй ещё раз.';
    const status=modal.hidden?null:modal.querySelector('[data-north-depot-status]');
    if(status&&event.reason==='north_scout_wrong_symbol')status.textContent=notice;
    else msg(notice);
    paintNorthSignal();return;
   }
   if(action==='arm'){
    northSignal=event.signal?{...event.signal,at:performance.now()}:null;
    paintNorthSignal();return;
   }
   northSignal=null;
   if(action==='accept'&&questTracking.trackedIds.length<3&&!questTracking.trackedIds.includes(NORTH_SCOUT_ID))
    setTrackedQuest(NORTH_SCOUT_ID);
   if(action==='cross'||action==='choose')scene.getObjectByName('north-scout-clearing-draft')?.userData.setSignalPhase?.('idle');
   const closes={accept:'expedition',choose:'northScoutFork',cross:'northScoutBridge',read:'northScoutRidge',finish:'northScoutDepot'};
   if(!modal.hidden&&modal.dataset.kind===closes[action])closeWindow();
   msg(({accept:'Поручение принято. Найди развилку за лагерем.',
    choose:questTracking.trackedIds.includes(NORTH_SCOUT_ID)?'Следующая точка отмечена на миникарте.':'Следующая точка: '+northScoutObjective(state.northScout).title,
    cross:'Путь свободен. Теперь иди к складу.',
    read:'На знаке две вершины. Найди такой же ящик на складе.',
    finish:'Путь разведан! +'+NORTH_SCOUT_REWARD.xp+' опыта · +'+NORTH_SCOUT_REWARD.gold+' монет'})[action]);
   draw(false);return;
  }
  if(event.kind==='naracheSmokehouse'){
   if(event.requestId!==smokehousePending?.requestId)return;
   const {action}=smokehousePending;smokehousePending=null;
   if(event.ok)setSmokeClock(event.serverNow);
   const detail=event.ok?(action==='load'?'Окуни заложены. Можно пойти рыбачить.':
    'Копчёный окунь ×'+(event.item?.qty||1)+' в рюкзаке'):
    ({smokehouse_not_ready:'Партия ещё не готова.',inventory_full:'В рюкзаке нет места. Партия подождёт.',
     interaction_too_far:'Подойди к коптильне.',smoking_requires_rest:'Коптить можно только вне боя.'})[event.reason]||
    'Коптильня недоступна. Проверь навык и запас окуней.';
   professions.status(detail);msg(detail);paintCooking();return;
  }
  const recipe=event.kind===SMOKED_UI_RECIPE.eat?SMOKED_UI_RECIPE:recipes.find(r=>r.cook===event.kind||r.eat===event.kind);
  if(recipe){
   if(cookingPending?.requestId!==event.requestId)return;
   cookingPending=null;paintCooking();
   const errors={cooking_missing_fish:'Для рецепта не хватает рыбы.',cooking_skill_too_low:'Нужен навык кулинарии '+recipe.food.skillRequired+'.',
    cooking_requires_fishing_lesson:'Сначала заверши «Первую поклёвку».',
    cooking_requires_rest:'Готовить можно только вне боя.',food_requires_rest:'Есть можно только вне боя.',
    food_not_needed:'Здоровье уже полное.',inventory_full:'В рюкзаке нет места для еды.',
    item_not_owned:'В рюкзаке нет этой еды.',interaction_too_far:'Подойди ближе к костру.'};
   const result=!event.ok?(errors[event.reason]||'Действие не выполнено. Попробуй ещё раз.'):
    event.applied?(event.kind===recipe.cook?recipe.food.name+(event.item?.qty>1?' ×'+event.item.qty:'')+' в рюкзаке':'Ты съел одну порцию'):'';
   if(result){if(event.kind===recipe.cook)professions.status(result);msg(result);}
   return;
  }
  if(event.kind==='lootTake')pendingLootTake=null;
  if(event.ok&&['lootAvailable','lootOpen','lootInspect','lootTake'].includes(event.kind)){
   const mob=mobs.find(e=>e.id===event.mobId);
   if(!mob||mob.life!==event.life)return;
   mob.loot=(Array.isArray(event.loot)?event.loot:[]).filter(row=>
    (ITEM_CATALOG[row?.id]&&Number.isInteger(row.qty)&&row.qty>0)||
    isValidCorpseCoins(row)).map(row=>({...row}));
   mob.lootKnown=true;updateLootMarker(mob);
   if(event.kind==='lootOpen'){pendingLoot=mob;openWindow('loot')}
   else if(event.kind==='lootTake'&&pendingLoot===mob&&!modal.hidden&&modal.dataset.kind==='loot'){
    if(!mob.loot.length)finishCorpseLoot(mob);else renderModal();
   }
   if(event.taken?.length)msg('Получено: '+event.taken.map(row=>row.id===CORPSE_COIN_ID?'Монеты +'+row.qty:(ITEM_CATALOG[row.id]?.name||row.id)+(row.qty>1?' ×'+row.qty:'')).join(', '));
   draw();return;
  }
  if(!event.ok){
   if(event.kind==='banditChiefTurnIn'){
    chiefRewardSubmitting=false;
    chiefRewardRenderSnapshot=null;
    if(!modal.hidden&&modal.dataset.kind==='banditQuest')renderModal();
   }
   if(['gatherStart','gatherFinish','banditWeaponStart','banditWeaponFinish'].includes(event.kind))
    stopServerGatherCast();
   if(event.kind==='lootTake'&&!modal.hidden&&modal.dataset.kind==='loot'){
    renderModal();
    const reason=event.reason==='inventory_full'?'Рюкзак заполнен — вещи остались на теле.':
     event.reason==='interaction_too_far'?'Подойди к телу ближе.':
     event.reason==='corpse_empty'?'Тело уже обыскано.':
     'Не удалось забрать предмет. Попробуй ещё раз.';
    lootNotice(reason);
    return;
   }
   const labels={
    scout_supper_not_available:'Поручение сейчас недоступно.',
    scout_supper_not_active:'Ужин не принят или уже доставлен.',
    scout_supper_missing_broth:'В рюкзаке нет порции Нарачской ухи.',
    scout_supper_already_paid:'Награда за ужин уже получена.',
    interaction_too_far:'Подойди ближе к персонажу или предмету',
    bandit_quest_level_too_low:'Задание на разбойников доступно с 3-го уровня.',
    bandit_weapons_quest_locked:'Сначала заверши разведку лагеря.',
    bandit_weapons_quest_unavailable:'Задание на оружие сейчас недоступно.',
    bandit_weapons_quest_not_active:'Сначала прими задание «Оружие разбойников».',
    bandit_weapons_already_collected:'Все три кинжала собраны. Вернись к следопыту.',
    bandit_weapons_quest_not_ready:'Нужно собрать три кинжала.',
    bandit_chief_quest_locked:'Заверши предыдущие задания и достигни 4-го уровня.',
    invalid_quest_reward_choice:'Сначала выбери топор или щит.',
    bandit_chief_quest_already_paid:'Награда за главаря уже получена.',
    untrusted_interaction_context:'Сейчас взаимодействовать нельзя',
    not_enough_gold:'Недостаточно монет',inventory_full:'Рюкзак заполнен',
    item_not_owned:'Предмет не найден в рюкзаке',item_not_sellable:'Предмет нельзя продать',
    inventory_discard_stale:'Содержимое ячейки изменилось. Открой рюкзак и попробуй снова.',
    invalid_inventory_discard:'Нельзя удалить этот предмет',
    potion_cooldown:'Зелье восстанавливается',potion_not_needed:'Сейчас здоровье полное',
    chest_transfer_rejected:'В сундуке или рюкзаке нет места',
    gather_node_respawning:'Растение ещё не выросло',
    gather_cast_in_progress:'Сбор пока не завершён',gather_cast_not_started:'Сбор прерван',
    quest_not_ready:'Сначала выполни условия задания',
    quest_not_active:'Сначала прими задание травницы',
    mentor_reward_not_ready:'Испытание ещё не завершено',
    stale_revision:'Сохранение обновилось. Повтори действие',
    corpse_unavailable:'Тело уже исчезло или недоступно',corpse_empty:'Тело уже обыскано',
    corpse_not_owned:'Эта добыча принадлежит другому персонажу',
    equipment_requirements_not_met:'Это снаряжение пока нельзя надеть',
    equipment_conflict:'Лук занимает обе руки. Сначала сними лук или щит.',
    mount_quest_locked:'Нужен 10-й уровень и завершённая охота на волков.',
    mount_tracks_unavailable:'Эти следы уже изучены или задание не активно.',
    invalid_mount_tracks:'Следы не найдены.',
    mount_quest_not_ready:'Изучи два волчьих следа и вернись к следопыту.',
    mount_quest_already_paid:'Лесной волк уже получен.'
   };
   msg(labels[event.reason]||'Сервер отклонил действие: '+(event.reason||'ошибка'));
   return;
  }
  if((event.kind==='gatherStart'||event.kind==='banditWeaponStart')&&pendingServerGather){
   const job=pendingServerGather;
   if(event.kind!==(job.kind==='banditWeapon'?'banditWeaponStart':'gatherStart'))return;
   if(job.phase==='request')startServerGatherCast(job,event.castMs);
   return;
  }
  if((event.kind==='gatherFinish'||event.kind==='banditWeaponFinish')&&pendingServerGather){
   const job=pendingServerGather;
   if(event.kind!==(job.kind==='banditWeapon'?'banditWeaponFinish':'gatherFinish')||
      job.phase!=='finishing')return;
   stopServerGatherCast();
   const node=job.kind==='banditWeapon'?banditWeapons.nodes.find(n=>n.index===job.index):
    gathering.nodes.find(n=>n.stage===job.stage&&n.index===job.index);
   if(node)node.readyAt=clock+(job.kind==='banditWeapon'?BANDIT_WEAPON_RESPAWN_SECONDS:GATHER_RESPAWN_SECONDS);
  }
  const labels={
   hotbarSet:'Панель умений сохранена',merchantBuy:'Покупка сохранена',merchantSell:'Продажа сохранена',
   inventoryDiscard:'Предмет удалён из рюкзака и сохранён',
   gatherAccept:'Задание травницы принято',gatherFinish:'Ресурс собран и сохранён',
   banditAccept:'Разведка принята · найди лагерь на западе.',
   banditTurnIn:'Разведка завершена! Следопыт предложит собрать кинжалы.',
   banditWeaponsAccept:'Задание «Оружие разбойников» принято',
   banditWeaponFinish:'Кинжал разбойника собран',
   banditWeaponsTurnIn:'Оружие сдано следопыту! Открывается задание на главаря.',
   banditChiefAccept:'Задание на главаря принято',banditChiefTurnIn:'Главарь побеждён. Цепочка завершена!',
   gatherTurnIn:'Награда за сбор получена',mentorAccept:'Испытание принято',
   mentorInteract:'Цель задания выполнена',mentorTurnIn:'Награда наставника получена',
   equip:'Предмет экипирован',unequip:'Предмет снят',
   usePotion:'Зелье использовано и сохранено',
   scoutSupperAccept:'Поручение принято: ужин для разведчиков.',
   scoutSupperTurnIn:'Ужин доставлен. Награда получена!',
   forestCacheAccept:'Письмо из Забытого дозора: ищи ящик с бирюзовой перевязью.',
   forestCacheOpen:'Письмо найдено. Отнеси его Дальнему Ветру.',
   forestCacheTurnIn:'Письмо доставлено. Награда получена!',
   mountQuestAccept:'Задание «Верность леса» принято!',
   mountQuestInspect:'Волчьи следы изучены.',
   mountQuestTurnIn:'Лесной волк получен! Теперь доступен его призыв.'
  };
  if(event.kind==='banditChiefTurnIn'){
   chiefRewardSubmitting=false;
   chiefRewardSelection=null;
   chiefRewardRenderSnapshot=null;
  }
  if(labels[event.kind])msg(labels[event.kind],2.2);
  if(!modal.hidden&&['merchant','mentor','herbalist','bag','character','quests','banditQuest','expedition'].includes(modal.dataset.kind))
   renderModal();
 }
 function onChargeAccepted(event){
  chargeRequestedAt=0;
  const def=getAbilityDefinition('charge');
  runtime.cooldowns.charge=def.cooldown;
  runtime.gcd=Math.max(runtime.gcd,def.gcd);
  if(event?.mobId===target?.id&&isLivingHostile(target)){
   approach=null;autoplay=true;timeline.clear();
   // Landing damage is server-owned. Prevent a premature client swing while
   // the dash is still in flight and the server's first hit is pending.
   swing=Math.max(swing,Math.max(.1,Number(event.durationMs||550)/1000)+.45);
  }
  msg('Рывок!',.9);draw();
  return true;
 }
 function onChargeRejected(event){
  if(event?.abilityId==='charge')chargeRequestedAt=0;
  if(getAbilityDefinition(event?.abilityId)?.classId==='hunter'&&
    (bowAttack?.abilityId===event.abilityId||pendingBowRelease?.abilityId===event.abilityId))cancelBowShot();
  onPartyNotice({message:event.reason||'Способность недоступна'});
 }
 function onVitals(event){
  if(!isOnline())return;
  if(Number.isFinite(event.hp))state.hp=Math.max(0,Math.min(stats().maxHp,event.hp));
  if(Number.isFinite(event.resource))state.resource=clamp(event.resource,0,100);
  if(state.hp<=0)cancelBowShot();
  paintTargetAttackCue();
 }
 function onCombatEvent(event,selfId){
  const mob=mobs.find(e=>e.id===event?.mobId);
  if(!mob||event.life!==mob.life)return;
  if(Number.isFinite(event.hp))mob.hp=Math.max(0,event.hp);
  if(event.fromId===selfId&&event.abilityId==='multiShot'&&
    ITEM_CATALOG[state.equipment.weapon?.id]?.weaponKind==='bow'){
   const release=[...recentBowReleases].reverse().find(row=>row.abilityId===event.abilityId&&Date.now()-row.at<1800);
   const key=mob.id+':'+mob.life;
   if(release&&!release.seen.has(key)&&release.seen.size<3){
    release.seen.add(key);fireBowArrow(event.abilityId,release.pose,arrowTarget(mob));
   }
  }
  mob.hit=HIT_REACTION_SECONDS;
  mob.visualHitSequence=(mob.visualHitSequence||0)+1;
  combatFeedback.hit(mob,event.damage,event.abilityId);
  combatVfx.trigger(mob,event.abilityId==='heavyStrike'?'strong':event.abilityId==='thunderStomp'?'stomp':'hit');
  if(event.fromId===selfId){
   lastCombatAt=clock;
   bowCombatUntil=clock+BOW_COMBAT_HOLD_SECONDS;
   if(event.chargeImpact===true){
    // Render the server-confirmed impact once, without transmitting a second
    // autoattack that would consume an extra swing or double-award rage.
    timeline.clear();
    timeline.start('autoAttack',mob,{visualOnly:true});
    swing=Math.max(swing,stats().speed);
   }
  }
  draw(false);
 }
 function applyServerProgress(progress,source='checkpoint',serverNow){
  if(!authenticatedProfile||!progress||!Number.isInteger(progress.level))return;
  if(source==='welcome')cancelBowShot(true);
  const previousLevel=state.level,previousXp=state.xp,previousGold=state.gold;
  state.level=progress.level;
  state.xp=progress.experience;
  state.gold=progress.gold;
  if(Array.isArray(progress.inventory))syncServerBag(progress.inventory);
  playerTrade.refreshInventory();
  if(progress.equipment&&typeof progress.equipment==='object')
   state.equipment=progress.equipment;
  if(progress.quests?.mentor?.step!==undefined)
   state.quest=progress.quests.mentor.step;
  if(progress.quests?.gather?.stage!==undefined){
   state.gatherStage=progress.quests.gather.stage;
   state.gatherAvailable=progress.quests.gather.stage>=1&&progress.quests.gather.stage<=3
    &&!progress.quests.gather.accepted;
  }
  if(progress.quests?.mentor?.kills!==undefined)state.kills=progress.quests.mentor.kills;
  if(progress.quests?.bandit)state.banditQuest={...progress.quests.bandit};
  state.expedition=readExpedition(progress.quests?.expedition);
  state.northScout=progress.quests?.northScout??{stage:0};
  state.highWatch=progress.quests?.highWatch??{stage:0};
  state.forestHunt=readForestHunt(progress.quests?.forestHunt);
  state.forestCache={stage:forestCacheStage(progress.quests?.forestCache)};
  state.scoutSupper={stage:scoutSupperStage(progress.quests?.scoutSupper)};
  state.mountQuest=readMountQuest(progress.quests?.mountQuest);
  state.fishing=progress.quests?.fishing??null;
  cookingSkill=progress.quests?.campCooking?.skill??0;
  cookingSerial=progress.quests?.campCookingReceipt?.serial??0;
  smokehouseJob=progress.quests?.naracheSmokehouse??null;
  smokehouseSerial=progress.quests?.naracheSmokehouseReceipt?.serial??0;
  setSmokeClock(serverNow);
  paintCooking();
  state.mounts=Array.isArray(progress.quests?.mounts)?[...progress.quests.mounts]:[];
  if(progress.quests?.banditChief)state.banditChiefQuest={...progress.quests.banditChief};
  state.banditWeaponsQuest=progress.quests?.banditWeapons?{...progress.quests.banditWeapons}:
   {stage:progress.quests?.banditChief?.stage>0?2:0};
  if(source==='welcome'){chiefRewardSubmitting=false;chiefRewardRenderSnapshot=null;northPending=null;northSignal=null;}
  if(source==='welcome'||source==='usePotion'){
   state.hp=progress.health;
   if(source==='welcome')state.resource=progress.resource;
  }
  state.hotbar=normalizeHotbar(progress.actionBar?.length?progress.actionBar:classHotbar,classId,state.level);
  void updateEquipmentVisuals();
  draw();
  if(!modal.hidden&&['merchant','mentor','herbalist','bag','character','quests','chest','banditQuest','expedition','mounts','professions'].includes(modal.dataset.kind))renderModal();
  // Every server-verified reward uses the same level curve, including quests.
  // Checkpoints, logins and duplicate broadcasts must not trigger fake popups.
  const newXp=earnedExperienceSince(previousLevel,previousXp,state.level,state.xp);
  const leveled=state.level>previousLevel;
  if(source==='mob'&&Number.isInteger(progress.revision)){
   if(progress.revision===lastMobXpRevision)return;
   lastMobXpRevision=progress.revision;
  }
  if(source==='mob'||source!=='welcome'&&source!=='checkpoint'&&(newXp>0||leveled))
   xpFeedback.show(newXp,{levelUp:leveled});
  if(leveled){
   const unlockedAbilityName=showLevelUp(previousLevel);
   // The separate center-screen level card contains the celebration.
   // Keep ordinary XP/loot toast unchanged for existing quests and tests.
   if(source!=='mob')
    msg('Новый уровень: '+state.level+'! Здоровье восстановлено.'+
     (unlockedAbilityName?' Новая способность: «'+unlockedAbilityName+'» — открой книгу способностей.':''),4);
  }
  if(source==='mob')msg(newXp>0?
   'Получено +'+newXp+' опыта. Осмотри тело для получения добычи.':
   'Противник слишком слаб: 0 опыта. Добыча остаётся на теле.',2.6);
 }
 function onKillCredit(event){
  if(authenticatedProfile)return;
  const mob=mobs.find(e=>e.id===event?.mobId);
  if(!mob||!Number.isInteger(event.life))return;
  const key=event.mobId+':'+event.life;
  if(receivedCredits.has(key))return;
  receivedCredits.add(key);
  mob.loot=Array.isArray(event.loot)?event.loot.filter(row=>row&&((ITEM_CATALOG[row.id]&&Number.isInteger(row.qty)&&row.qty>0)||isValidCorpseCoins(row))).map(row=>({...row})):[];
  const gainedXp=monsterKillExperience(state.level,mob.level,mobBaseExperience(mob.level,mob.boss));
  state.xp+=gainedXp; // Coins are never awarded by a kill event.
  xpFeedback.show(gainedXp);
  mentorChain.killed(mob);levelCheck();persist();updateLootMarker(mob);draw();
  msg('Награда за '+mob.name+': опыт '+gainedXp);
 }
 function onMobAttack(event){
  if(!isOnline())return;
  // End the visual windup on the server-confirmed hit, not on client guesswork.
  const attacker=mobs.find(m=>m.id===event?.mobId);
  if(attacker){
   // A late hit from the mob's previous life may still arrive after respawn.
   // Never cancel the NEW life's windup or animate a phantom strike.
   if(Number.isInteger(event.life)&&event.life!==attacker.life)return;
   targetAttackCue.finish(event,attacker);paintTargetAttackCue();
   attacker.attackWindup=0;
   attacker.visualStrikeHitSequence=(attacker.visualStrikeHitSequence||0)+1;
  }
  if(Number.isFinite(event.hp))state.hp=Math.max(0,event.hp);
  if(state.hp<=0)cancelBowShot();
  else bowCombatUntil=clock+BOW_COMBAT_HOLD_SECONDS;
  // Damage/block animation begins on server confirmation, never on a timer.
  beginPlayerHitReaction(hero.root.userData,{damage:event.damage,
   blocked:event.blocked===true,absorbed:event.absorbed||0});
  if(event.blocked){blockRemaining=.65;hero.root.userData.blockRecoil=.65;combatVfx.trigger({root:hero.root},'block');}
  if(classId==='warrior')state.resource=changeResource(state.resource,WARRIOR_RAGE_ON_HURT,classId);
  lastCombatAt=clock;draw(false);
 }
 // Observers see real impact; the victim already plays the hit in onMobAttack.
 function onMobStrike(event,selfId){
  if(!isOnline()||event?.targetId===selfId)return;
  const mob=mobs.find(m=>m.id===event?.mobId);
  if(!mob||mob.corpse||!mob.root.visible||event.life!==mob.life)return;
  targetAttackCue.finish(event,mob);paintTargetAttackCue();
  mob.attackWindup=0;
  mob.visualStrikeHitSequence=(mob.visualStrikeHitSequence||0)+1;
 }
 function onMobHowl(event){
  if(!isOnline()||typeof event?.mobId!=='string'||!Array.isArray(event.helperIds))return;
  const source=mobs.find(m=>m.id===event.mobId);
  if(!source||source.corpse||!source.root.visible||event.life!==source.life||
    source.family!=='forestWolf')return;
  const seconds=Math.min(1.8,Math.max(.6,(event.durationMs||1050)/1000));
  for(const id of [event.mobId,...event.helperIds]){
   const wolf=mobs.find(m=>m.id===id);
   if(wolf?.family==='forestWolf'&&!wolf.corpse){
    wolf.howlRemaining=Math.max(wolf.howlRemaining||0,seconds);
    wolf.alertRemaining=Math.max(wolf.alertRemaining||0,seconds+1);
   }
  }
  if(distance(source)<46){
   msg('Волчий вой! На зов откликнулась стая.',2.1);
   forestAmbience.playHowl();
  }
 }
 function onMobTelegraph(event){
  if(!isOnline()||typeof event?.mobId!=='string')return;
  const mob=mobs.find(e=>e.id===event.mobId);
  if(!mob||mob.corpse||!mob.root.visible||event.life!==mob.life)return;
  targetAttackCue.begin(event,mob);paintTargetAttackCue();
  // Drive both the bandit GLB Attack clip and the longstrider peck from the
  // authoritative windup. The next server hit/cancel or expiry ends this state.
  const seconds=Number.isFinite(event.windupMs)?
   Math.min(1,Math.max(.1,event.windupMs/1000)):.45;
  mob.attackWindup=Math.max(mob.attackWindup||0,seconds+.12);
  mob.visualStrikeCue=(mob.visualStrikeCue||0)+1;
  mob.visualStrikeWindupSeconds=seconds;
  if(mob.birdVisual)mob.birdVisual.attackRemaining=Math.max(
   mob.birdVisual.attackRemaining||0,Math.min(1.05,Math.max(.8,seconds+.12)));
 }
 function onNetworkRespawn(event){
  targetAttackCue.clear();paintTargetAttackCue();
  cancelBowShot(true);
  chargeRequestedAt=0;
  resetPlayerHitReaction(hero.root.userData);
  state.hp=Number(event.hp)||stats().maxHp;state.resource=0;
  autoplay=false;approach=null;timeline.clear();target=null;
  for(const mob of mobs)mob.aggro=false;
  resetPosition?.();updateSelection();persist();draw();msg('Герой возродился у костра');
 }
 function onMobSnapshot(rows){
  if(!isOnline()||!Array.isArray(rows))return;
  const byIndex=new Map(rows.filter(x=>Number.isInteger(x.index)).map(x=>[x.index,x]));
  for(const mob of mobs){
   const remote=byIndex.get(mob.index);
   if(!remote||(remote.id&&remote.id!==mob.id)||!['alive','corpse','hidden'].includes(remote.phase)||
    !Number.isFinite(remote.x)||!Number.isFinite(remote.z)||!Number.isFinite(remote.hp))continue;
   const wasCorpse=mob.corpse,wasHidden=!mob.root.visible,changedLife=mob.life!==remote.life;
   // Online longstriders: keep previous/current server positions for a
   // constant-speed visual segment; combat continues using mob.x/z.
   if(mob.family==='dolgonog'||mob.family==='stormbeak'){
    if(remote.phase==='alive'&&!wasCorpse&&!wasHidden&&!changedLife)
     queueLongstriderSnapshot(mob,{x:remote.x,z:remote.z,
      yaw:Number.isFinite(remote.yaw)?remote.yaw:0},clock);
    else resetLongstriderSnapshot(mob);
   }
   mob.x=remote.x;mob.z=remote.z;mob.yaw=Number.isFinite(remote.yaw)?remote.yaw:0;
   if(!Number.isFinite(mob.renderX)||wasHidden||wasCorpse||changedLife){
    mob.renderX=mob.x;mob.renderZ=mob.z;mob.renderYaw=mob.yaw;
    if(mob.family==='dolgonog'||mob.family==='stormbeak')resetLongstriderSnapshot(mob);
   }
   mob.hp=remote.hp;mob.life=remote.life;mob.aggro=remote.aggro===true;mob.returning=false;
   if(remote.phase!=='alive'||changedLife){
    mob.attackWindup=0;mob.animationPending=0;mob.animationTravel=0;
   }
   // Creature levels are canonical; a malformed snapshot must not invent levels.
   if(remote.level===creatureByIndex(mob.index)?.level)mob.level=remote.level;
   mob.corpse=remote.phase==='corpse';mob.dead=mob.corpse?6:0;
   mob.root.visible=remote.phase!=='hidden';
   targetAttackCue.snapshot(remote,mob);
   if(mob.corpse&&!wasCorpse){
    clearLongstriderHeadPose(mob.birdVisual?.headRig);
    
    mob.deathAnimation.begin(playerNormal());
    if(target===mob){target=null;autoplay=false;approach=null;timeline.clear();}
   }else if(remote.phase==='alive'&&(wasCorpse||wasHidden)){
    mob.deathAnimation.reset();if(mob.family==='dolgonog'||mob.family==='stormbeak')resetPlainstriderVisual(mob);
    resetCreatureImpact(mob);
    if(mob.pendingBanditAsset){attachBanditVisual(mob,mob.pendingBanditAsset);mob.pendingBanditAsset=null;}
    mob.loot=null;mob.lootKnown=false;mob.lootInspectAt=0;mob.navigation=null;
   }else if(remote.phase==='hidden'){
    mob.loot=null;if(pendingLoot===mob)closeWindow();
   }
   if(mob.corpse||wasHidden||changedLife)setModelAt(mob);
   updateLootMarker(mob);
  }
  paintTargetAttackCue();
 }
 const hotbar=$('actionsBar'),modal=$('modal'),toast=$('toast'),spellbook=$('spellbookPopover');
 const itemTooltip=createItemTooltip({document,items:ITEM_CATALOG,qualities:QUALITY_VISUALS,
  getLevel:()=>state.level,getEquipment:()=>state.equipment});
 let spellbookTab='class';
 const feedbackLayer=$('combatFeedback');
 if(!feedbackLayer)throw Error('Отсутствует слой чисел урона');
 const combatFeedback=createSphereCombatFeedback({THREE,document,camera,layer:feedbackLayer});
 const xpFeedback=createXpFeedback({document,layer:$('xpFeedback')});
 const levelUpFeedback=createLevelUpFeedback({document,layer:$('levelUpFeedback')});
 let lastMobXpRevision=null;
  const combatVfx=createSphericalCombatVfx({THREE,parent:scene,
   getViewerNormal:playerNormal,getRadius});
  const questMarkers=createQuestMarkerFactory(THREE,{document,camera});
 const nameEl=$('playerName'),objective=$('qtext');
 if(!hotbar||!modal||!toast||!nameEl||!$('playerFrame')||!$('minimap'))throw Error('Не загружен оригинальный интерфейс NexGame');
 const bind=(el,ev,fn)=>el.addEventListener(ev,fn);
 const stats=()=>deriveStats(state.level,state.equipment);
 if(state.hp==null)state.hp=stats().maxHp;
 function persist(){if(preview||authenticatedProfile)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(state))}catch{}}
 function msg(text,seconds=2.35){
  toast.textContent=text;toast.hidden=false;toast.classList.add('show');
  messageUntil=clock+Math.min(4,Math.max(1,seconds));
 }
 function setModelAt(entity,x=entity.x,z=entity.z,yaw=entity.yaw){
  const normal=toNormal(x,z,getRadius());
  entity.root.position.copy(normal).multiplyScalar(getRadius()+heightAt(normal)+.09);
  anchorQuat.setFromUnitVectors(up,normal);
  entity.root.quaternion.copy(anchorQuat).multiply(spinQuat.setFromAxisAngle(up,yaw||0));
 }
 // Identical native NexGame spriteText typography and palette, no backdrop.
 function makeLabel(name,color='#f9df91',size=32){
  const canvasLabel=document.createElement('canvas');canvasLabel.width=512;canvasLabel.height=96;
  const ctx=canvasLabel.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+size+'px Georgia';
  ctx.lineWidth=5;ctx.strokeStyle='#302817';ctx.fillStyle=color;
  ctx.strokeText(String(name).slice(0,42),256,48);
  ctx.fillText(String(name).slice(0,42),256,48);
  const texture=new THREE.CanvasTexture(canvasLabel);texture.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthWrite:false,transparent:true}));
  sprite.scale.set(4.3,.81,1);
  return sprite;
 }
 function npc(kind,x,z,name){
  const root=new THREE.Group();root.name='planet-'+kind;group.add(root);
  // Residents share the lightweight rig but keep individual palettes and sizes.
  const looks={
   mentor:{fur:0x725438,clothColor:0x427b70,scale:.95},
   vendor:{fur:0x665043,clothColor:0x987046,scale:.94},
   herbalist:{fur:0x978064,clothColor:0x9d7d50,scale:.89},
   highWatchScout:{fur:0x8b806e,clothColor:0xa47045,scale:.84}
  };
  const appearance=looks[kind]||looks.mentor;
  const npcActor=makeCharacter({...appearance,npcStyle:kind,costume:kind==='mentor'?'stonehorn':null});
  npcActor.root.scale.setScalar(appearance.scale);
  if(kind==='herbalist'&&!preview)dressHerbalist(THREE,npcActor);
  if(kind==='banditQuest'&&!preview)dressCopperArrow(THREE,npcActor);
  root.add(npcActor.root);
  const tag=makeLabel(name,'#d9e2a1',25);tag.position.y=4.45;
  if(kind==='mentor'){tag.name='mentor-name';tag.material.depthTest=false;tag.renderOrder=20;}
  root.add(tag);
  const e={kind,name,x,z,yaw:.2,root,radius:1.5,actor:npcActor};entities.push(e);citizens.push(e);setModelAt(e);return e;
 }
 const banditGuide=npc('banditQuest',BANDIT_QUEST_GIVER.x,BANDIT_QUEST_GIVER.z,'Следопыт Медная Стрела');
 for(const glyph of ['!','?','·'])banditGuide.root.add(questMarkers.create(glyph,5.55));
 const mentor=npc('mentor',-1.5,-5,'Наставник Каменный Рог');
 for(const glyph of ['!','?','·'])mentor.root.add(questMarkers.create(glyph,5.55));
 const vendor=npc('vendor',6,11,'Борун Крепкая Ладонь');
 const merchantLabel=makeLabel('Оружие и доспехи','#e5c574',23);
 merchantLabel.position.y=3.85;vendor.root.add(merchantLabel);
 const expeditionScout=authenticatedProfile?
  npc('expedition',EXPEDITION_SCOUT.x,EXPEDITION_SCOUT.z,'Следопыт Дальний Ветер'):null;
 if(expeditionScout)for(const glyph of ['!','?','·'])expeditionScout.root.add(questMarkers.create(glyph,5.58));
 const expeditionSites=authenticatedProfile?EXPEDITION_SITES.map(site=>{
  const root=new THREE.Group();group.add(root);
  root.add(createExpeditionLandmarkArt(THREE,site.index));
  const label=makeLabel(site.title,'#c3d1b5',23);label.position.y=[4.55,3.08,4.45][site.index];root.add(label);
  const entity={kind:'expeditionSite',name:site.title,index:site.index,
    x:site.x,z:site.z,root,radius:1.1,yaw:.1};
  entities.push(entity);setModelAt(entity);return entity;
 }):[];
 if(authenticatedProfile&&!preview){
  const root=new THREE.Group();group.add(root);
  const marker={kind:'naracheSmokehouse',x:NARACHE_SMOKEHOUSE.x,z:NARACHE_SMOKEHOUSE.z,root,yaw:0};
  entities.push(marker);setModelAt(marker);
 }
 const northScoutMarker=authenticatedProfile&&!preview?questMarkers.create('?',2.48):null;
 const northScoutSites=northScoutMarker?[
  ['northScoutFork',NORTH_SCOUT_FORK],['northScoutBridge',NORTH_SCOUT_CROSSING],
  ['northScoutRidge',NORTH_SCOUT_RIDGE_MARK],['northScoutDepot',NORTH_SCOUT_SUPPLY]
 ].map(([kind,point])=>{
  const root=new THREE.Group();root.visible=false;group.add(root);
  const entity={kind,point,name:northLabels[kind],x:point.x,z:point.z,root,yaw:0};
  entities.push(entity);setModelAt(entity);return entity;
 }):[];
 let lastNorthScoutStage=null;
 function updateNorthScoutSites(){
  const q=state.northScout;
  const objective=northScoutObjective(q).point;
  let activeSite=null;
  for(const [i,entity] of northScoutSites.entries()){
   const active=entity.point===objective;
   entity.root.visible=active||(i===0&&q?.stage===2);
   if(active)activeSite=entity.root;
  }
  northScoutMarker.visible=!!activeSite;
  if(activeSite&&northScoutMarker.parent!==activeSite)activeSite.add(northScoutMarker);
 }
 let highWatchPending=null,highWatchActor=null,highWatchPose=null;
 const highWatchControls={highWatchAccept:['Начать сопровождение','accept'],
  highWatchRope:['Освободить трос','release-rope'],highWatchFinish:['Сдать задание','finish']};
 const highWatchTargets=authenticatedProfile&&!preview?[
  ['highWatchAccept',HIGH_WATCH_TRAIL[0]],['highWatchRope',HIGH_WATCH_ROPE],
  ['highWatchFinish',HIGH_WATCH_TRAIL.at(-1)]
 ].map(([kind,point])=>{
  const root=new THREE.Group();root.visible=false;group.add(root);
  root.add(questMarkers.create(kind==='highWatchAccept'?'!':'?',kind==='highWatchRope'?1.1:4.7));
  const e={kind,x:point.x,z:point.z,root,yaw:0};entities.push(e);setModelAt(e);return e;
 }):[];
 function onHighWatchEscort(e){
  if(e&&(!Array.isArray(e.normal)||e.normal.length!==3||!e.normal.every(Number.isFinite)||
     !Number.isFinite(e.meters)||e.meters<0||e.meters>HIGH_WATCH_DISTANCE||
     !['first-leg','checkpoint','second-leg','arrived'].includes(e.phase)))return;
  const prev=state.highWatchEscort;
  state.highWatchEscort=e?{phase:e.phase,waiting:e.waiting===true,meters:e.meters,
   point:toLocal(new THREE.Vector3(...e.normal),getRadius())}:null;
  if(e&&(!prev||prev.phase!==e.phase||prev.waiting!==e.waiting))draw(false);
  if(!e&&highWatchActor)highWatchActor.root.visible=false;
 }
 // Keep the guide alongside the lean-to, rather than inside the
 // player's usual stopping point. This does not move the server 'turn in' circle.
 const highWatchStand={x:HIGH_WATCH_TRAIL.at(-1).x+.92,z:HIGH_WATCH_TRAIL.at(-1).z-.83};
 function updateHighWatch(dt){
  if(!highWatchTargets.length)return;
  const e=state.highWatchEscort,ready=isOnline()&&getRadius()===261,offer=ready&&highWatchAvailable(state);
  highWatchTargets[0].root.visible=offer;
  highWatchTargets[1].root.visible=ready&&e?.phase==='checkpoint';
  highWatchTargets[2].root.visible=ready&&e?.phase==='arrived';
  if(highWatchPending&&Date.now()-highWatchPending.at>6000)highWatchPending=null;
  if(ready&&(e||(offer&&distance(HIGH_WATCH_TRAIL[0])<35))){
   if(!highWatchActor){
    highWatchActor=npc('highWatchScout',HIGH_WATCH_TRAIL[0].x,HIGH_WATCH_TRAIL[0].z,HIGH_WATCH_SCOUT);
    citizens.pop(); // own walking/idle animation, no generic citizen update
   }
   highWatchActor.root.visible=true;
   const p=e?.phase==='arrived'?highWatchStand:(e?.point??HIGH_WATCH_TRAIL[0]);
   if(!highWatchPose||Math.hypot(p.x-highWatchPose.x,p.z-highWatchPose.z)>5)
    highWatchPose={x:p.x,z:p.z,gait:0,yaw:.45};
   const pose=highWatchPose,dx=p.x-pose.x,dz=p.z-pose.z;
   const moving=Math.hypot(dx,dz)>.025;
   if(moving){
    const from=toNormal(pose.x,pose.z,getRadius()),to=toNormal(p.x,p.z,getRadius());
    pose.yaw=turnSphereYaw(pose.yaw,sphereFacingYaw(THREE,from,to)??pose.yaw,dt,8);
    const mix=1-Math.exp(-11*dt);
    pose.x+=dx*mix;pose.z+=dz*mix;pose.gait+=Math.hypot(dx,dz)*mix;
   }
   highWatchActor.x=pose.x;highWatchActor.z=pose.z;highWatchActor.yaw=pose.yaw;
   setModelAt(highWatchActor);
   animateSphericalTauren(highWatchActor.actor,{dt,time:clock,walk:moving?.62:0,phase:pose.gait*4.2});
  }else if(highWatchActor){highWatchActor.root.visible=false;highWatchPose=null;}
 }
 const forestCacheProp=authenticatedProfile?(()=>{
  const root=new THREE.Group();
  root.name='forgotten-watch-cache';root.visible=false;group.add(root);
  root.add(createForestCacheArt(THREE));
  const label=makeLabel(FOREST_CACHE_SITE.title,'#d7e3bb',22);
  label.position.y=1.48;root.add(label);
  const entity={kind:'forestCache',name:FOREST_CACHE_SITE.title,x:FOREST_CACHE_SITE.x,
   z:FOREST_CACHE_SITE.z,radius:1,root,yaw:.51};
  entities.push(entity);setModelAt(entity);return entity;
 })():null;
 if(authenticatedProfile&&!preview){
  const root=new THREE.Group();
  root.name='scout-lantern-waypoint';root.add(createScoutLanternArt(THREE));group.add(root);
  const entity={kind:'scoutLantern',name:SCOUT_LANTERN.title,x:SCOUT_LANTERN.x,
   z:SCOUT_LANTERN.z,radius:1,root,yaw:3.1};
  entities.push(entity);setModelAt(entity);
 }
 // Wolves' visible den traces; these intentionally add NO world collision volumes.
 const forestDenSites=authenticatedProfile?FOREST_DEN_SITES.map(site=>{
  const root=new THREE.Group();group.add(root);
  root.add(createForestDenArt(THREE,site.index));
  const label=makeLabel(site.title,'#dcc9a5',21);
  label.position.y=1.5;root.add(label);
  const entity={kind:'forestDen',name:site.title,index:site.index,
   x:site.x,z:site.z,root,radius:1,yaw:0};
  entities.push(entity);setModelAt(entity);return entity;
 }):[];
 // Post-completion personal outpost upgrade: visible only, never collidable.
 const forestCampUpgrade=authenticatedProfile?(()=>{
  const root=new THREE.Group();group.add(root);
  const pos=forestCampPoint(-3,-14),point=forestLocalPoint(pos.lon,pos.lat);
  const wood=new THREE.MeshStandardMaterial({color:'#826849',roughness:1});
  const fabric=new THREE.MeshStandardMaterial({color:'#aa9776',roughness:1,side:THREE.DoubleSide});
  for(let i=0;i<3;i++){
   const crate=new THREE.Mesh(new THREE.BoxGeometry(1,.8,.97),wood);
   crate.position.set((i-1)*1.15,.43,0);root.add(crate);
  }
  for(const x of [-2,2]){
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,4.1,6),wood);
   pole.position.set(x,2.05,.9);root.add(pole);
  }
  const awning=new THREE.Mesh(new THREE.PlaneGeometry(4.5,2.4),fabric);
  awning.rotation.x=-Math.PI/2;awning.position.set(0,4.12,.9);root.add(awning);
  setModelAt({root,x:point.x,z:point.z,yaw:0});root.visible=false;return root;
 })():null;
 const herbalist=npc('herbalist',8,1,'Травница Тихая Заря');
 for(const glyph of ['!','?','·'])herbalist.root.add(questMarkers.create(glyph,5.58));
 // Shared radial ground-shadow texture. Only one transparent plane per mob.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
 const shadowContext=shadowCanvas.getContext('2d');
 const shadowGradient=shadowContext.createRadialGradient(32,32,2,32,32,32);
 shadowGradient.addColorStop(0,'rgba(12,24,16,0.36)');
 shadowGradient.addColorStop(.5,'rgba(12,24,16,0.22)');
 shadowGradient.addColorStop(1,'rgba(12,24,16,0)');
 shadowContext.fillStyle=shadowGradient;shadowContext.fillRect(0,0,64,64);
 const shadowTexture=new THREE.CanvasTexture(shadowCanvas);
 const shadowGeometry=new THREE.PlaneGeometry(2.7,2.3);
 const shadowMaterial=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,side:THREE.DoubleSide});
 function addContactShadow(parent,scale=1){
  const shadow=new THREE.Mesh(shadowGeometry,shadowMaterial);
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.06;
  shadow.scale.setScalar(scale);shadow.renderOrder=1;parent.add(shadow);
  return shadow;
 }
 function createBird(x,z,i){
  const root=new THREE.Group();group.add(root);
  const contactShadow=addContactShadow(root);
  const fallback=new THREE.Group();fallback.name='dolgonog-fallback';root.add(fallback);
  const mat=new THREE.MeshStandardMaterial({color:i%2?'#917044':'#826649',roughness:1});
  const body=new THREE.Mesh(new THREE.SphereGeometry(1,12,9),mat);
  body.scale.set(.58,.48,.8);body.position.y=1.25;fallback.add(body);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.13,.19,.9,7),mat);neck.position.set(0,1.83,.57);neck.rotation.x=.45;fallback.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.28,9,7),mat);head.position.set(0,2.25,.74);fallback.add(head);
  const beak=new THREE.Mesh(new THREE.ConeGeometry(.18,.5,7),new THREE.MeshStandardMaterial({color:'#d5b16f'}));
  beak.rotation.x=Math.PI/2;beak.position.set(0,2.17,1.1);fallback.add(beak);
  for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.08,.075,1.2,6),mat);leg.position.set(side*.25,.6,0);fallback.add(leg);}
  const entity={kind:'mob',id:'dolgonog-'+i,index:i,family:'dolgonog',level:mobLevelForIndex(i),name:'Равнинный долгоног',lootId:'dolgonog',root,x,z,yaw:.1,
   spawnX:x,spawnZ:z,creatureType:creatureTypeForMob(i),hp:monsterMaxHealth(mobLevelForIndex(i)),maxHp:monsterMaxHealth(mobLevelForIndex(i)),aggro:false,attackCd:1.2,stun:0,dead:0,loot:null,corpse:false,
   respawn:0,returning:false,walk:0,visual:null,hit:0,attackWindup:0,alertRemaining:0,corpseAge:0,boss:false,contactShadow,roamTime:i*1.73,navigation:null};
  const tag=makeLabel(entity.name+' · ур. '+entity.level,'#f9df91',26);tag.position.y=4.25;root.add(tag);entity.nameTag=tag;
  const alertTag=makeLabel('!','#ffc978',78);
  alertTag.position.y=4.95;alertTag.scale.set(1.55,1.4,1);alertTag.visible=false;
  root.add(alertTag);entity.alertTag=alertTag;
  const lootMarker=makeLabel('◆','#ffffff',68);
  lootMarker.position.y=1.58;lootMarker.scale.set(1.3,1.06,1);
  lootMarker.material.opacity=.95;lootMarker.visible=false;
  root.add(lootMarker);entity.lootMarker=lootMarker;
  entity.fallbackVisual=fallback;
  entity.deathAnimation=createMobDeath({THREE,entity,visual:fallback,getRadius,heightAt});
  mobs.push(entity);entities.push(entity);setModelAt(entity);return entity;
 }
 SPAWNS.forEach(([x,z],i)=>createBird(x,z,i));
 // The original Narache elite uses the same GLB at 1.8× scale.
 const giant=createBird(BOSS_POSITION.x,BOSS_POSITION.z,mobs.length);
 giant.name='Грозоклюв — огромный долгоног';giant.boss=true;giant.family='stormbeak';giant.lootId='stormbeak';
 giant.hp=giant.maxHp=monsterMaxHealth(giant.level,true);giant.root.scale.setScalar(1.8);
 const oldTag=giant.root.children.find(child=>child.isSprite&&child!==giant.alertTag);
 if(oldTag)oldTag.visible=false;
 const bossTag=makeLabel('Грозоклюв · ур. 3 · Элитный','#f9bd91',27);
 bossTag.position.y=3.4;bossTag.scale.set(4.7,.84,1);
 giant.root.add(bossTag);giant.nameTag=bossTag;giant.alertTag.position.y=4.0;
 function createBandit(x,z,i){
  const spec=creatureByIndex(DOLGONOG_SPAWNS.length+i);
  const root=new THREE.Group();group.add(root);
  const contactShadow=addContactShadow(root,.83),visual=createBanditVisual(THREE);
  root.add(visual.root);
  const hp=(64+(spec.level-2)*14)*(spec.boss?2:1);
  const mob={kind:'mob',id:spec.id,index:spec.index,family:'bandit',level:spec.level,
   name:spec.name,lootId:'bandit',creatureType:spec.type,root,x,z,yaw:0,
   spawnX:x,spawnZ:z,hp,maxHp:hp,aggro:false,attackCd:1.2,stun:0,dead:0,loot:null,corpse:false,
   respawn:0,returning:false,walk:0,hit:0,attackWindup:0,alertRemaining:0,corpseAge:0,
   boss:spec.boss,contactShadow,roamTime:spec.index*1.73,navigation:null,banditVisual:visual};
  if(spec.boss){visual.root.scale.setScalar(BANDIT_BOSS_SCALE);contactShadow.scale.setScalar(BANDIT_BOSS_SCALE);contactShadow.position.y=.02;}
  const nameTag=makeLabel(spec.name+' · ур. '+spec.level,'#e4c68f',24);
  nameTag.position.y=spec.boss?4.9:3.7;root.add(nameTag);mob.nameTag=nameTag;
  const alertTag=makeLabel('!','#ffc978',78);alertTag.position.y=spec.boss?5.35:4.25;alertTag.scale.set(1.55,1.4,1);
  alertTag.visible=false;root.add(alertTag);mob.alertTag=alertTag;
  const lootMarker=makeLabel('◆','#fff7df',68);lootMarker.position.y=1.45;
  lootMarker.scale.set(1.3,1.06,1);lootMarker.visible=false;root.add(lootMarker);mob.lootMarker=lootMarker;
  mob.fallbackVisual=visual.root;
  mob.deathAnimation=createMobDeath({THREE,entity:mob,visual:visual.root,getRadius,heightAt});
  mobs.push(mob);entities.push(mob);setModelAt(mob);return mob;
 }
 BANDIT_SPAWNS.forEach(([x,z],i)=>createBandit(x,z,i));
 for(const spec of CREATURE_SPAWNS.filter(row=>row.family==='forestWolf')){
  const root=new THREE.Group();group.add(root);
  const visual=createForestWolfVisual(THREE,spec.index);
  root.add(visual.root);
  const contactShadow=addContactShadow(root,.9);
  const hp=monsterMaxHealth(spec.level);
  const mob={kind:'mob',id:spec.id,index:spec.index,family:'forestWolf',
   level:spec.level,name:spec.name,lootId:'forestWolf',creatureType:spec.type,
   root,x:spec.x,z:spec.z,yaw:0,spawnX:spec.x,spawnZ:spec.z,
   hp,maxHp:hp,aggro:false,attackCd:1.2,stun:0,dead:0,loot:null,corpse:false,
   respawn:0,returning:false,walk:0,hit:0,attackWindup:0,alertRemaining:0,
   corpseAge:0,boss:false,contactShadow,roamTime:spec.index*1.73,
   navigation:null,forestWolfVisual:visual};
  const tag=makeLabel(spec.name+' · ур. '+spec.level,'#dfd3bf',25);
  tag.position.y=3.15;root.add(tag);mob.nameTag=tag;
  const alert=makeLabel('!','#ffc978',78);
  alert.position.y=3.65;alert.scale.set(1.5,1.4,1);alert.visible=false;
  root.add(alert);mob.alertTag=alert;
  const loot=makeLabel('◆','#fff5dc',68);
  loot.position.y=1.12;loot.scale.set(1.3,1.06,1);loot.visible=false;
  root.add(loot);mob.lootMarker=loot;
  mob.fallbackVisual=visual.root;
  mob.deathAnimation=createMobDeath({THREE,entity:mob,visual:visual.root,getRadius,heightAt});
  mobs.push(mob);entities.push(mob);setModelAt(mob);
 }
 const dummyRoot=new THREE.Group();group.add(dummyRoot);addContactShadow(dummyRoot,1.1);
 const straw=new THREE.MeshStandardMaterial({color:'#bb9665',roughness:1});
 const dummyBody=new THREE.Mesh(new THREE.CylinderGeometry(.56,.63,2.2,12),straw);
 dummyBody.position.y=1.45;dummyRoot.add(dummyBody);
 for(const s of [-1,1]){const arm=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,1.65,8),straw);arm.rotation.z=Math.PI/2;arm.position.set(s*.7,2.2,0);dummyRoot.add(arm);}
 const dummyTag=makeLabel(TRAINING_DUMMY.name,'#f4dfa6',26);dummyTag.position.y=4.04;dummyTag.scale.set(4.7,.82,1);dummyRoot.add(dummyTag);
 const dummy={kind:'dummy',name:TRAINING_DUMMY.name,root:dummyRoot,x:TRAINING_DUMMY.x,z:TRAINING_DUMMY.z,
  yaw:0,trainingDummy:true,maxHp:TRAINING_DUMMY.maxHp,hp:TRAINING_DUMMY.maxHp,trainingStats:createTrainingStats()};
 entities.push(dummy);setModelAt(dummy);
 // Preserve original locations in metres and project every mesh onto the sphere.
 const gathering=createGatherWorld({THREE,parent:group,place:e=>{entities.push(e);setModelAt(e);}});
 const gatherNodes=gathering.nodes;
 const banditWeapons=createBanditWeaponWorld({THREE,parent:group,place:e=>{entities.push(e);setModelAt(e);}});
 // Two-line live label; keep one canvas and update pixels without replacing meshes.
 const chestCanvas=document.createElement('canvas');
 chestCanvas.width=512;chestCanvas.height=160;
 const chestContext=chestCanvas.getContext('2d');
 const chestTexture=new THREE.CanvasTexture(chestCanvas);
 chestTexture.colorSpace=THREE.SRGBColorSpace;
 const chestLabel=new THREE.Sprite(new THREE.SpriteMaterial({
  map:chestTexture,transparent:true,depthWrite:false
 }));
 chestLabel.position.y=2.75;chestLabel.scale.set(4.75,1.5,1);
 gathering.chest.root.add(chestLabel);
 let lastChestLabel=null,lastChestRevision=-1,knownChestUsed=null;
 function setChestUsed(slots,revision=null){
  if(!Array.isArray(slots)||slots.length!==OFFLINE_CHEST.slots)return;
  if(Number.isInteger(revision)&&revision<lastChestRevision)return;
  if(Number.isInteger(revision))lastChestRevision=revision;
  knownChestUsed=slots.filter(Boolean).length;
  paintChestLabel();
 }
 function paintChestLabel(){
  const occupied=isOnline()?knownChestUsed:state.chestInventory.length;
  const count=Number.isInteger(occupied)?occupied+'/'+OFFLINE_CHEST.slots:
   '—/'+OFFLINE_CHEST.slots;
  if(count===lastChestLabel)return;
  lastChestLabel=count;
  chestContext.clearRect(0,0,512,160);
  chestContext.textAlign='center';chestContext.textBaseline='middle';
  chestContext.lineJoin='round';chestContext.strokeStyle='#2d2017';
  chestContext.font='bold 33px Georgia,serif';chestContext.lineWidth=6;
  chestContext.strokeText('Общий сундук',256,55,476);
  chestContext.fillStyle='#ffe0a0';chestContext.fillText('Общий сундук',256,55,476);
  chestContext.font='bold 30px Georgia,serif';chestContext.lineWidth=5;
  chestContext.strokeText(count,256,112,440);
  chestContext.fillStyle='#d9cba9';chestContext.fillText(count,256,112,440);
  chestTexture.needsUpdate=true;
 }
 paintChestLabel();
 let nextChestStatusCheck=-1;
 // Atlas GLB: use the authored hinge node, opening angle and clip duration.
 // Atlas' current-pose transitions prevent Close snapping from the wrong pose.
 void (async()=>{
  try{
   const loader=await modelLoader;
   if(!loader)throw Error('GLTFLoader unavailable');
   const asset=await loader.loadAsync('../bestiary/models/village-chest-v0.1.glb?v=1');
   const openClip=asset.animations?.find(clip=>clip.name==='Open');
   const closeClip=asset.animations?.find(clip=>clip.name==='Close');
   if(!openClip||!closeClip)throw Error('Chest Open/Close clips missing');
   const rotation=openClip.tracks.find(track=>track.name.includes('Lid_Hinge')&&
    track.ValueTypeName==='quaternion');
   let openAngle=-1.65;
   if(rotation?.values?.length>=4){
    const values=rotation.values;
    const q=new THREE.Quaternion(...values.slice(values.length-4));
    openAngle=new THREE.Euler().setFromQuaternion(q,'XYZ').x;
   }
   if(!gathering.installChestModel(asset.scene,{openAngle,duration:openClip.duration}))
    throw Error('Chest hinge missing');
  }catch(error){console.warn('Shared chest Atlas GLB fallback:',error);}
 })();
 const mentorWorld=createMentorWorld({THREE,parent:group,
  place:e=>{entities.push(e);setModelAt(e);},getRadius,toNormal,heightAt});
 // Shared refined Raider GLB v0.3: Atlas and all three in-world humanoids display the same model.
 // The previous procedural geometry stays available only as a network fallback.
 void (async()=>{
  try{
   const loader=await modelLoader;
   if(!loader)throw Error('GLTFLoader unavailable');
   const asset=await loader.loadAsync('../bestiary/models/dust-trail-raider-v0.3.glb?v=0.3');
   if(!['Idle','Walk','Attack','Hurt','Death'].every(name=>asset.animations.some(a=>a.name===name))||
      !asset.scene.getObjectByName('Arm_R')||!asset.scene.getObjectByName('Leg_L'))
    throw Error('Raider GLB rig or animation missing');
   for(const mob of mobs.filter(m=>m.family==='bandit')){
    if(mob.corpse)mob.pendingBanditAsset=asset;
    else attachBanditVisual(mob,asset);
   }
  }catch(err){console.warn('Shared raider GLB fallback:',err);}
 })();
 function attachBanditVisual(mob,asset){
  if(mob.banditGltf){mob.banditGltf.mixer.stopAllAction();mob.banditGltf.container.removeFromParent();}
  const rig=asset.scene.clone(true);
  const container=new THREE.Group();container.name='dust-trail-raider-v0.3';
  const motionPivot=new THREE.Group();motionPivot.name='raider-secondary-motion';
  motionPivot.add(rig);container.add(motionPivot);
  mob.root.add(container);mob.fallbackVisual.visible=false;
  if(mob.boss)container.scale.setScalar(BANDIT_BOSS_SCALE);
  rig.traverse(part=>{if(part.isMesh){part.castShadow=true;part.receiveShadow=false;}});
  const mixer=new THREE.AnimationMixer(rig);
  const actions=Object.fromEntries(asset.animations.map(clip=>[clip.name,mixer.clipAction(clip)]));
  mob.banditGltf={container,rig,motionPivot,secondary:{},mixer,actions,mode:null,action:null,walkBlend:0,walkGrace:0,
   gait:{},wasWindup:false,attackRemaining:0,
   impact:{seen:mob.visualHitSequence||0,wasHit:false},
   strike:{cueSeen:mob.visualStrikeCue||0,hitSeen:mob.visualStrikeHitSequence||0,phase:'idle'}};
  mob.deathAnimation=createMobDeath({THREE,entity:mob,visual:container,getRadius,heightAt,mixer});
  banditAnimation(mob,0,0);
 }
function resetCreatureImpact(mob){
   resetLongstriderSnapshot(mob);
  // Death poses freeze the mixer; reset cosmetic state for a new life.
  // Preserve server position, aggro, inventory, combat and equipment.
  mob.visualHitSequence=0;
  mob.visualStrikeCue=0;mob.visualStrikeHitSequence=0;mob.visualStrikeWindupSeconds=.4;
  mob.hit=0;
  mob.forestWolfVisual?.resetAttack();
  if(mob.banditGltf){
   const gltf=mob.banditGltf;
   gltf.mixer.stopAllAction();
   gltf.mode=null;gltf.action=null;gltf.wasWindup=false;gltf.attackRemaining=0;
   gltf.impact={seen:0,wasHit:false};gltf.gait={};
   resetCreatureStrike(gltf.strike);
   gltf.container.rotation.set(0,0,0);
   gltf.container.position.set(0,0,0);
   resetCreatureSecondary(gltf.secondary,gltf.motionPivot);
  }
  if(mob.birdVisual){
   const bird=mob.birdVisual;
   bird.impact={seen:0,wasHit:false};
   resetCreatureStrike(bird.strike);
   bird.impactPivot?.rotation.set(0,0,0);
   bird.impactPivot?.position.set(0,0,0);
   bird.gait={};
   resetLongstriderHeadRig(bird.headRig);
   bird.attackRemaining=0;bird.lastAttackCd=mob.attackCd||0;bird.walkGrace=0;
   resetCreatureSecondary(bird.secondary,bird.motionPivot);
  }
 }
 // Use the rendered yaw, not target-heading intent: blocked creatures should
 // never bank as if they had completed a turn. Large teleports are ignored.
 function creatureSteering(visual,mob,dt){
  const yaw=mob.renderYaw??mob.yaw,prev=visual?.lastVisualYaw;
  if(visual)visual.lastVisualYaw=yaw;
  if(!Number.isFinite(yaw)||!Number.isFinite(prev)||!Number.isFinite(dt)||dt<=0)return 0;
  const delta=Math.atan2(Math.sin(yaw-prev),Math.cos(yaw-prev));
  return Math.abs(delta)>1?0:clamp(delta/(Math.max(.016,dt)*2.5),-1,1);
 }
 function banditAnimation(mob,dt,moved=0){
  const gltf=mob.banditGltf;
  if(!gltf)return mob.banditVisual?.animate(clock,moved,mob.attackWindup>0?1:0,
   creatureSteering(mob.banditVisual,mob,dt));
  if(mob.corpse)return;
  const delta=Math.min(Math.max(0,dt),.12);
  // Animate from the actual rendered movement; network pauses retain a brief
  // walk grace instead of repeatedly resetting the raider's feet.
  const gait=advanceCreatureGait(gltf.gait,delta,moved,{
   nominalSpeed:2.05,holdSeconds:.22,strideLength:1.48
  });
  gltf.walkBlend=gltf.gait.rate;gltf.walkGrace=gltf.gait.hold;
  const windup=mob.attackWindup>0;
  if(windup&&!gltf.wasWindup){
   const duration=gltf.actions.Attack?.getClip?.()?.duration;
   gltf.attackRemaining=Number.isFinite(duration)?Math.max(.45,Math.min(1.05,duration)):.7;
  }
  gltf.wasWindup=windup;
  gltf.attackRemaining=Math.max(0,gltf.attackRemaining-delta);
  // Finish each authored strike instead of interrupting it when the server
  // clears its windup. Damage timing and target selection stay authoritative.
  const attacking=windup||gltf.attackRemaining>0;
  const impact=advanceMobImpact(gltf.impact,delta,{
   sequence:mob.visualHitSequence||0,hitRemaining:mob.hit,duration:.34
  });
  // Recoil is only visual: collision and server locations never change.
  gltf.container.rotation.x=-.085*impact.weight;
  gltf.container.rotation.z=.075*impact.weight*impact.side;
  gltf.container.position.z=-.09*impact.weight;
  const strike=advanceCreatureStrike(gltf.strike,delta,{
   cueSequence:mob.visualStrikeCue||0,hitSequence:mob.visualStrikeHitSequence||0,
   windupRemaining:mob.attackWindup,windupDuration:mob.visualStrikeWindupSeconds||.4
  });
  const mode=mobVisualMode({hit:impact.active&&!!gltf.actions.Hurt,
   attack:attacking,walking:gait.walking});
  // A second hit during Hurt restarts its clip instead of freezing on its last frame.
  if(mode!==gltf.mode||(mode==='Hurt'&&shouldReplayCreatureHurt(gltf.action,impact.started))){
   const fade=mode==='Attack'?.085:mode==='Hurt'?.10:.22;
   const nextAction=gltf.actions[mode]||gltf.actions.Idle;
   const replay=gltf.action===nextAction;
   if(gltf.action&&!replay)gltf.action.fadeOut(fade);
   gltf.action=nextAction;
   if(mode==='Attack'||mode==='Hurt'){
    gltf.action.setLoop(THREE.LoopOnce,1);
    gltf.action.clampWhenFinished=true;
   }else{
    gltf.action.setLoop(THREE.LoopRepeat,Infinity);
    gltf.action.clampWhenFinished=false;
   }
   if(mode==='Walk')resetWalkingClip(gltf.action);
   else gltf.action.reset();
   if(!replay)gltf.action.fadeIn(fade);
   gltf.action.play();
   gltf.mode=mode;
  }
  if(mode==='Walk')gltf.action?.setEffectiveTimeScale?.(gait.playbackRate);
  // Base animation first, then restrained weight transfer and turn inertia
  // on a parent pivot (no accumulated bone rotations or root movement).
  gltf.mixer.update(delta);
  const stance=advanceCreatureSecondary(gltf.secondary,delta,{
   kind:'raider',yaw:isOnline()?mob.renderYaw??mob.yaw:mob.yaw,
   walking:gait.walking,speed:Math.min(1,gltf.gait.rate||0),
   attacking,attackRemaining:gltf.attackRemaining,hitWeight:impact.weight,hitSide:impact.side,
   strikePrepare:strike.prepare,strikeImpact:strike.impact,strikeRecover:strike.recover,
   stridePhase:gait.stridePhase,stepWeight:gait.stepWeight
  });
  applyCreatureSecondary(gltf.motionPivot,stance);
 }
 // Use the exact approved longstrider model and clips when the shared GLB loads.
 // Procedural fallback remains available if the CDN or asset fails.
 void (async()=>{
  try{
   const loader=await modelLoader;
   if(!loader)throw Error('GLTFLoader unavailable');
   const asset=await loader.loadAsync('../bestiary/models/dolgonog-v0.1.glb?v=0.3.5.43');
   if(!validatePlainstriderGltf(asset))throw Error('Unexpected Dolgonog clips');
   for(const mob of mobs.filter(m=>m.family==='dolgonog'||m.family==='stormbeak')){
    // Never swap an already falling/settled corpse to a freshly loaded rig.
    if(mob.corpse)mob.pendingBirdAsset=asset;
    else attachBirdVisual(mob,asset);
   }
  }catch(err){console.warn('Planet offline Dolgonog fallback:',err);}
 })();
 function attachBirdVisual(mob,asset){
  // A deferred GLB swap after respawn must replace, not overlay, the previous rig.
  if(mob.birdVisual){
   mob.birdVisual.mixer.stopAllAction();
   mob.birdVisual.container.removeFromParent();
   mob.birdVisual=null;
  }
  const bird=asset.scene.clone(true);
  const container=new THREE.Group();container.name='dolgonog-original-v0.1';
  container.scale.setScalar(PLAINSTRIDER_VISUAL_SCALE);
  const impactPivot=new THREE.Group();impactPivot.name='dolgonog-hit-response';
  const motionPivot=new THREE.Group();motionPivot.name='dolgonog-secondary-motion';
  impactPivot.add(bird);motionPivot.add(impactPivot);container.add(motionPivot);
  mob.root.add(container);mob.fallbackVisual.visible=false;
  bird.traverse(obj=>{if(obj.isMesh){obj.castShadow=/^(Body|Head|Neck|Wing)/.test(obj.name);obj.receiveShadow=false;}});
  const mixer=new THREE.AnimationMixer(bird);
  const actions=Object.fromEntries(PLAINSTRIDER_REQUIRED_CLIPS.map(k=>[k,mixer.clipAction(asset.animations.find(a=>a.name===k))]));
  mob.birdVisual={container,bird,impactPivot,motionPivot,secondary:{},headRig:createLongstriderHeadRig(bird),spherical:true,mixer,actions,mode:null,walkGrace:0,attackRemaining:0,
   lastAttackCd:mob.attackCd,impact:{seen:mob.visualHitSequence||0,wasHit:false},
   strike:{cueSeen:mob.visualStrikeCue||0,hitSeen:mob.visualStrikeHitSequence||0,phase:'idle'}};
  mob.deathAnimation=createMobDeath({THREE,entity:mob,visual:container,getRadius,heightAt,mixer});
  advancePlainstriderVisual(THREE,mob,1/60,0,false);
 }
 // Smooth original NexGame GLB Idle, Walk, Peck and hit reactions.
 function birdAnimation(mob,dt,moved=0){
  if(mob.forestWolfVisual){
   if(!mob.corpse)mob.forestWolfVisual.animate(clock,moved,mob.attackWindup>0?1:0,
    mob.howlRemaining>0?Math.min(1,mob.howlRemaining*1.5):0,mob.hit||0,{
     cueSequence:mob.visualStrikeCue||0,
     hitSequence:mob.visualStrikeHitSequence||0,
     windupDuration:mob.visualStrikeWindupSeconds||.4
    },{turn:creatureSteering(mob.forestWolfVisual,mob,dt)});
   return;
  }
  if(mob.banditVisual){banditAnimation(mob,dt,moved);return;}
  if(mob.birdVisual&&!mob.corpse){
   const bird=mob.birdVisual;
   clearLongstriderHeadPose(bird.headRig);
   advancePlainstriderVisual(THREE,mob,dt,moved,false);
   const gait=advanceCreatureGait(bird.gait??(bird.gait={}),dt,moved,{
    nominalSpeed:2.05,holdSeconds:.32,strideLength:1.72
   });
   if(bird.mode==='Walk')bird.actions.Walk?.setEffectiveTimeScale?.(gait.playbackRate);
   // Native GLB Walk clip controls the footfall phase, independent of 5Hz packets.
   const phase=longstriderWalkPhase(bird.actions.Walk,gait.stridePhase);
   applyLongstriderHeadPose(bird.headRig,advanceLongstriderHead(bird.headRig.motion,dt,{
    phase,stepWeight:gait.stepWeight,motion:bird.gait?.rate||0,
    turn:bird.secondary.turn,attacking:bird.mode==='Peck'
   }));
   // Approved longstrider v0.1 contains no Hurt clip: apply visual-only
   // head/body flinch after the authored walk/peck pose has been evaluated.
   const impact=advanceMobImpact(bird.impact,dt,{
    sequence:mob.visualHitSequence||0,hitRemaining:mob.hit,duration:.30
   });
   bird.impactPivot.rotation.x=-.105*impact.weight;
   bird.impactPivot.rotation.z=.087*impact.weight*impact.side;
   bird.impactPivot.position.y=.04*impact.weight;
   bird.impactPivot.position.z=-.09*impact.weight;
   // Living wildlife has breathing and natural lean on turns; the authored
   // Walk/Peck GLB remains untouched and controls both legs.
   const strike=advanceCreatureStrike(bird.strike,dt,{
    cueSequence:mob.visualStrikeCue||0,hitSequence:mob.visualStrikeHitSequence||0,
    windupRemaining:mob.attackWindup,windupDuration:mob.visualStrikeWindupSeconds||.4
   });
   const stance=advanceCreatureSecondary(bird.secondary,dt,{
    kind:'longstrider',yaw:isOnline()?mob.renderYaw??mob.yaw:mob.yaw,
    walking:gait.walking,speed:Math.min(1,bird.gait?.rate||0),
    attacking:bird.mode==='Peck',attackRemaining:bird.attackRemaining,
    hitWeight:impact.weight,hitSide:impact.side,
    strikePrepare:strike.prepare,strikeImpact:strike.impact,strikeRecover:strike.recover,
    stridePhase:phase,stepWeight:gait.stepWeight
   });
   applyCreatureSecondary(bird.motionPivot,stance);
  }
 }
 function player(){return toLocal(playerNormal(),getRadius());}
 function distance(entity){
  const a=playerNormal(),b=toNormal(entity.x,entity.z,getRadius());
  return getRadius()*Math.acos(clamp(a.dot(b),-1,1));
 }
 // Align target positions with the character's real forward direction (+Z)
 // in the tangent plane of the planet; camera rotation is irrelevant.
 const aimForward=new THREE.Vector3(),aimTarget=new THREE.Vector3();
 function targetFacingAlignment(entity){
  const normal=playerNormal(),other=toNormal(entity.x,entity.z,getRadius());
  aimTarget.copy(other).addScaledVector(normal,-other.dot(normal));
  if(aimTarget.lengthSq()<1e-12)return NaN;
  aimForward.set(0,0,1).applyQuaternion(hero.root.quaternion);
  aimForward.addScaledVector(normal,-aimForward.dot(normal));
  if(aimForward.lengthSq()<1e-12)return NaN;
  return clamp(aimForward.normalize().dot(aimTarget.normalize()),-1,1);
 }
 function updateSelection(){targetRing.update(target);}
 function addItem(id,qty=1){
  if(!ITEM_CATALOG[id]&&id!=='healingPotion')return false;
  // Reject the complete stack before any mutation; partial additions duplicate loot.
  if(!canStoreCorpseRow(state.inventory,{id,qty},itemStackLimit,12))return false;
  const cap=itemStackLimit(id);
  let left=qty;
  for(const slot of state.inventory){if(slot.id===id&&slot.qty<cap){const n=Math.min(left,cap-slot.qty);slot.qty+=n;left-=n;}}
  while(left>0&&state.inventory.length<12){const n=Math.min(left,cap);state.inventory.push({id,qty:n});left-=n;}
  persist();return left===0;
 }
 function takeItem(id,qty=1){
  let remaining=qty;
  for(let i=state.inventory.length-1;i>=0&&remaining>0;i--){
   const item=state.inventory[i];if(item.id!==id)continue;
   const n=Math.min(remaining,item.qty);item.qty-=n;remaining-=n;
   if(!item.qty)state.inventory.splice(i,1);
  }
  if(remaining===0)persist();return remaining===0;
 }
 const itemCount=id=>state.inventory.filter(x=>x.id===id).reduce((sum,x)=>sum+x.qty,0);
 const camp=createCampActions({state,herbalist,gathering,mobs,hero,distance,addItem,takeItem,
  itemCount,persist,levelCheck,draw,openWindow,closeWindow,msg,getClock:()=>clock});
 const mentorChain=createMentorChain({state,persist,levelCheck,closeWindow,draw,msg});
 function finishEquipmentChange(slot){
  if(slot!=='weapon'){autoplay=false;approach=null;timeline.clear();swing=0;}
  persist();draw();void updateEquipmentVisuals();
 }
 function equip(id){
  if(authenticatedProfile){
   const bagSlot=serverBagSlots.findIndex(row=>row?.id===id);
   if(bagSlot<0)return msg('Предмет отсутствует на сервере');
   return sendAccountAction('equip',{bagSlot,equipmentSlot:ITEM_CATALOG[id]?.slot});
  }
  const result=equipFromBag(state,id,inCombat());
  if(!result.ok)return msg(result.error);
  finishEquipmentChange(result.slot);msg('Надето: '+ITEM_CATALOG[id].name);
 }
 function updateLootMarker(mob){
  if(!mob?.lootMarker)return;
  const available=mob.corpse&&!mob.dying&&mob.root.visible&&
   (mob.loot?.length>0||authenticatedProfile&&!mob.lootKnown);
  mob.lootMarker.visible=!!available;
  if(!available)return;
  const rarity=mob.loot?.length?highestLootRarity(mob.loot,ITEM_CATALOG):'poor';
  mob.lootMarker.material.color.setHex(QUALITY_VISUALS[rarity].marker);
  mob.lootMarker.userData.rarity=rarity;
 }
 function showCorpseLoot(mob){
  if(!mob?.corpse||!mob.root.visible)return msg('Тело уже исчезло');
  if(distance(mob)>CORPSE_LOOT_RANGE)return msg('Подойди к телу ближе');
  if(authenticatedProfile){sendAccountAction('lootOpen',{mobId:mob.id,life:mob.life});return;}
  if(!mob.loot?.length)return msg('На теле ничего нет');
  pendingLoot=mob;openWindow('loot');
 }
 function finishCorpseLoot(mob){
  // Looting never removes the body or starts/restarts its respawn clock.
  mob.loot=[];updateLootMarker(mob);
  if(target===mob){target=null;autoplay=false;updateSelection();}
  closeWindow();draw();
 }
 function lootNotice(message){
  const label=$('mbody').querySelector('.planet-loot-notice');
  if(label)label.textContent=message;
  else msg(message);
 }
 function corpseLootServices(){
  return {inventory:state.inventory,stackLimit:itemStackLimit,store:addItem,slotCount:12};
 }
 function takeLootFromCorpse(mob,index){
  if(pendingLoot!==mob||modal.hidden||modal.dataset.kind!=='loot')return;
  if(distance(mob)>CORPSE_LOOT_RANGE)return msg('Подойди к телу ближе');
  if(authenticatedProfile){
   if(pendingLootTake)return;
   const row=mob.loot?.[index];
   if(row&&sendAccountAction('lootTake',{mobId:mob.id,life:mob.life,itemId:row.id})){
    pendingLootTake={mobId:mob.index,life:mob.life,at:Date.now()};
    renderModal();
   }
   return;
  }
  const selected=mob.loot?.[index];
  if(selected?.id===CORPSE_COIN_ID){
   if(!isValidCorpseCoins(selected))return lootNotice('Некорректная сумма монет');
   state.gold+=selected.qty;mob.loot.splice(index,1);persist();updateLootMarker(mob);
   const received='Получено монет: '+selected.qty;
   if(!mob.loot.length){finishCorpseLoot(mob);msg(received);}
   else{renderModal();lootNotice(received);draw();}
   return;
  }
  const result=takeCorpseRow(mob,index,corpseLootServices());
  if(!result.ok)return lootNotice(result.reason==='full'?'Рюкзак заполнен — предмет остался в теле':'Добыча недоступна');
  updateLootMarker(mob);
  const def=ITEM_CATALOG[result.item.id];
  const received='Получено: '+(def?.name||result.item.id)+(result.item.qty>1?' ×'+result.item.qty:'');
  if(!result.remaining){finishCorpseLoot(mob);msg(received);}
  else{renderModal();lootNotice(received);draw();}
 }
 function takeAllFromCorpse(mob){
  if(pendingLoot!==mob||modal.hidden||modal.dataset.kind!=='loot')return;
  if(distance(mob)>CORPSE_LOOT_RANGE)return msg('Подойди к телу ближе');
  if(authenticatedProfile){
   if(pendingLootTake)return;
   if(sendAccountAction('lootTake',{mobId:mob.id,life:mob.life})){
    pendingLootTake={mobId:mob.index,life:mob.life,at:Date.now()};
    renderModal();
   }
   return;
  }
  let collectedCoins=0;
  mob.loot=mob.loot.filter(row=>{
   if(row.id!==CORPSE_COIN_ID||!isValidCorpseCoins(row))return true;
   collectedCoins+=row.qty;return false;
  });
  if(collectedCoins){state.gold+=collectedCoins;persist();}
  const result=takeAllCorpseRows(mob,corpseLootServices());
  updateLootMarker(mob);
  if(!result.taken.length&&!collectedCoins)return lootNotice('Рюкзак заполнен — добыча осталась в теле');
  if(!result.remaining){
   finishCorpseLoot(mob);msg('Собрано предметов: '+result.taken.length+(collectedCoins?' · Монеты: +'+collectedCoins:''));
  }else{
   renderModal();lootNotice('Часть добычи осталась в теле — рюкзак заполнен');draw();
  }
 }
 const targetCycle=createHostileTargetCycle();
 function targetEntity(entity,fromCycle=false){
  if(!fromCycle)targetCycle.reset();
  if(entity&&!['mob','dummy'].includes(entity.kind))entity=null;
  if(entity&&(entity.hp<=0||entity.dead||!entity.root.visible))entity=null;
  if(target!==entity){autoplay=false;approach=null;}
  if(!entity&&timeline.current?.skill!=='thunderStomp')timeline.clear();
  target=entity;
  selectedAllyId=null;
  updateSelection();draw();
 }
 function targetNearest(step=1){
  if(!modal.hidden)return;
  const position=player(),normal=playerNormal();
  const facing=new THREE.Vector3(0,0,1).applyQuaternion(hero.root.quaternion);
  facing.addScaledVector(normal,-facing.dot(normal)).normalize();
  const start=normal.clone().multiplyScalar(getRadius()+heightAt(normal)+2);
  const inCamera=createCameraTargetFilter(THREE,camera);
  const canSee=entity=>{
   if(!inCamera(entity))return false;
   const n=toNormal(entity.x,entity.z,getRadius());
   const desired=n.clone().multiplyScalar(getRadius()+heightAt(n)+1.6);
   return !cameraObstruction(THREE,{start,desired,getRadius,toLocal,heightAt,
    heroLocal:position,clearance:.05,maxSamples:180});
  };
  const next=targetCycle.next({mobs,dummy,current:target,dist:distance,step,
   alignment:targetFacingAlignment,canSee,now:clock,position,facing});
  if(next)targetEntity(next,true);
  else if(!target)msg('В кадре нет доступных противников в радиусе 40 м');
 }

 const weaponsStage=()=>state.banditWeaponsQuest?.stage??(state.banditChiefQuest?.stage>0?2:0);
 const weaponsAvailable=node=>!!authenticatedProfile&&weaponsStage()===1&&
  itemCount(BANDIT_WEAPON_ITEM)<BANDIT_WEAPON_REQUIRED&&clock>=node.readyAt;
 function nearestInteraction(){
  return nearbyInteractable(entities,distance,node=>
   node.kind==='banditWeapon'?weaponsAvailable(node):camp.available(node),!!authenticatedProfile);
 }
 let dockSpeaker=null;
 const worldAvailable=()=>questDockAllowsWorld(modal);
 const layoutQuestDock=()=>{
  if(!modal.hidden&&isQuestDock(modal.dataset.kind)&&Number.isFinite(globalThis.window?.innerHeight))
   positionQuestDock(modal,document,window.innerHeight,window.innerWidth);
 };
 globalThis.window?.addEventListener?.('resize',layoutQuestDock);
 if(typeof ResizeObserver==='function'){
  const watchQuestDock=new ResizeObserver(layoutQuestDock);
  for(const id of ['hudTop','top','stick','actionsBar','hotbarUtilities']){
   const node=$(id);if(node)watchQuestDock.observe(node);
  }
 }
 const chestSheet=createChestSheet({items:ITEM_CATALOG,qualityColors:QUALITY_VISUALS,
  move:(...args)=>isOnline()?multiplayer.moveChest(...args):false,notify:msg});
 function openWindow(kind){
  const speaker=isQuestSpeaker(kind)?entities.find(entity=>isQuestSpeakerInReach(entity,kind,distance)):null;
  if(isQuestSpeaker(kind)&&!speaker)return;
  const openingJournal=kind==='quests'&&(modal.hidden||modal.dataset.kind!=='quests');
  if(openingJournal){journalReturnFocus=document.activeElement;questJournal.start();}
  const openingProfessions=kind==='professions'&&(modal.hidden||modal.dataset.kind!=='professions');
  if(openingProfessions){professionsReturnFocus=document.activeElement;professions.status('');}
  itemTooltip.hide();
  closeSpellbook();
  if(!modal.hidden&&modal.dataset.kind==='chest'&&kind!=='chest')closeWindow();
  if(kind==='chest'){clearChestRetry();chestSheet.reset();}
  if(kind==='character')selectedEquipmentSlot=null;
  if(kind==='banditQuest'&&(modal.hidden||modal.dataset.kind!=='banditQuest')){
   chiefRewardSelection=null;chiefRewardSubmitting=false;chiefRewardRenderSnapshot=null;
  }
  if(kind==='mounts'&&(modal.hidden||modal.dataset.kind!=='mounts'))mountCollectionFilter='all';
  if(kind==='bag'&&(modal.hidden||modal.dataset.kind!=='bag')){
   selectedBagSlot=-1;selectedBagItemId=null;bagRenderSnapshot=null;
  }
  if(kind!=='gatherLoot')camp.cancel();
  dockSpeaker=speaker;northDockSnapshot=null;
  modal.dataset.kind=kind;
  modal.classList.toggle('quest-dock',isQuestDock(kind));
  modal.setAttribute?.('aria-modal',String(!isQuestDock(kind)&&kind!=='bag'));
  modal.hidden=false;paintCooking();
  if(kind==='chest'&&!isOnline()&&!authenticatedProfile){gathering.setChestOpen(true);chestLabel.visible=false;}
  if(kind==='chest'&&isOnline()){
   const items=authenticatedProfile?serverBagSlots.map(row=>row?{...row}:null):[...state.inventory];
   while(items.length<12)items.push(null);
   onlineChest={slots:null,inventory:items};
   if(multiplayer.openChest(items)===false){closeWindow();msg('Нет связи с сервером');return;}
  }
  renderModal();
  layoutQuestDock();
  if(openingJournal)questJournal.focus();
  if(openingProfessions)professions.focus();
 }
 function closeWindow(){
  const closingJournal=!modal.hidden&&modal.dataset.kind==='quests';
  const closingProfessions=!modal.hidden&&modal.dataset.kind==='professions';
  itemTooltip.hide();
  pendingLootTake=null;
  characterPreview.release();
  if(modal.dataset.kind==='chest'){
   clearChestRetry();
   gathering.setChestOpen(false);chestLabel.visible=true;
   if(isOnline())multiplayer.closeChest();
  }
  if(modal.dataset.kind==='northScoutBridge')scene.getObjectByName('north-scout-clearing-draft')?.userData.setSignalPhase?.('idle');
  modal.hidden=true;dockSpeaker=null;pendingLoot=null;northDockSnapshot=null;
  selectedBagSlot=-1;selectedBagItemId=null;bagRenderSnapshot=null;
  if(closingJournal){
   const target=journalReturnFocus&&journalReturnFocus!==document.body&&journalReturnFocus.isConnected!==false&&
    (!journalReturnFocus.getClientRects||journalReturnFocus.getClientRects().length)?journalReturnFocus:$('journal');
   target?.focus?.({preventScroll:true});journalReturnFocus=null;
  }
  if(closingProfessions){
   const target=professionsReturnFocus&&professionsReturnFocus!==document.body&&professionsReturnFocus.isConnected!==false?professionsReturnFocus:$('professionsOpen');
   target?.focus?.({preventScroll:true});professionsReturnFocus=null;
  }
 }
 let resetProgressView=null;
 function onResetProgress(fn){resetProgressView=typeof fn==='function'?fn:null;}
 function resetProgress(){
  if(preview)return;
  if(authenticatedProfile)return msg('Прогресс этого героя хранится на сервере и не сбрасывается локально.');
  if(!window.confirm('Сбросить весь прогресс тестового персонажа? Задания, уровень, инвентарь, экипировка и сундук начнутся заново. Настройки графики сохранятся.'))return;
  if(!clearOfflineProgress(localStorage,{preview})){
   msg('Не удалось сбросить сохранение. Проверь разрешение на хранение данных.');return;
  }
  // The planet resets location before reload; a fresh game also resets
  // corpses, merchant buyback, ground loot and gathering cooldowns.
  if(resetProgressView)resetProgressView();
  window.location.reload();
 }
 function interact(){
  if(authenticatedProfile){
   if(!modal.hidden||pendingServerGather)return;
   if(!isOnline())return msg('Нет связи с сервером');
   const nearby=nearestInteraction();
   if(!nearby)return msg('Подойди ближе к жителю или предмету');
   if(nearby.kind==='naracheSmokehouse'){
    professions.selectSmokehouse();openWindow('professions');return;
   }
   if(highWatchControls[nearby.kind]){
    if(highWatchPending)return;
    const action=highWatchControls[nearby.kind][1],requestId=crypto.randomUUID();
    if(sendAccountAction('highWatch',{action,requestId}))highWatchPending={action,requestId,at:Date.now()};
    draw(false);return;
   }
   if(nearby.kind==='banditWeapon'){
    const job={kind:'banditWeapon',index:nearby.index,phase:'request'};
    if(sendAccountAction('banditWeaponStart',{index:job.index})){
     pendingServerGather=job;msg('Собираем кинжал разбойника… 1,5 с');
    }
    return;
   }
   if(nearby.kind==='gather'){
    const job={kind:'gather',stage:nearby.stage,index:nearby.index,phase:'request'};
    // Never forward the local job.kind: it would override economyAction.kind
    // and turn the authenticated gatherStart request into an unsupported action.
    if(sendAccountAction('gatherStart',{stage:job.stage,index:job.index})){
     pendingServerGather=job;msg('Сбор растения… 1,5 с');
    }
    return;
   }
   if(nearby.kind==='relic'||nearby.kind==='scout'){
    sendAccountAction('mentorInteract',{interaction:nearby.kind});return;
   }
   if(nearby.kind==='mob')return showCorpseLoot(nearby);
   if(nearby.kind==='forestDen'){
    const mount=readMountQuest(state.mountQuest),hunt=readForestHunt(state.forestHunt);
    if(mount.stage===1&&!mount.traces[nearby.index]){
     sendAccountAction('mountQuestInspect',{index:nearby.index});return;
    }
    if(hunt.stage===3&&!hunt.traces[nearby.index]){
     sendAccountAction('forestHuntInspect',{index:nearby.index});return;
    }
    return msg('Следы уже изучены');
   }
   if(nearby.kind==='forestCache'){sendAccountAction('forestCacheOpen');return}
   if(nearby.kind==='expeditionSite'){sendAccountAction('expeditionDiscover',{index:nearby.index});return}
   if(nearby.kind==='scoutLantern'){openWindow('scoutLantern');return}
   if(northLabels[nearby.kind]){openWindow(nearby.kind);return}
   if(nearby.kind==='expedition'){openWindow('expedition');return}
   if(nearby.kind==='mentor'){openWindow('mentor');return}
   if(nearby.kind==='banditQuest'){openWindow('banditQuest');return}
   if(nearby.kind==='vendor'){openWindow('merchant');return}
   if(nearby.kind==='herbalist'){openWindow('herbalist');return}
   if(nearby.kind==='chest'){openWindow('chest');return}
   return msg('Сейчас взаимодействие недоступно');
  }
  if(!modal.hidden||camp.casting)return;
  // Approach alone enables NPC dialogue, gathering, storage and corpse loot.
  // It never requires a selected combat target.
  const nearby=nearestInteraction();
  if(!nearby)return msg('Подойди к жителю или предмету ближе');
  if(camp.interact(nearby)){draw();return;}
  if(nearby.kind==='mentor')openWindow('mentor');
  else if(nearby.kind==='banditQuest')openWindow('banditQuest');
  else if(nearby.kind==='relic')mentorChain.pickedRelic();
  else if(nearby.kind==='vendor')openWindow('merchant');
  else if(nearby.kind==='mob'&&nearby.corpse)showCorpseLoot(nearby);
  draw();
 }
 function showLevelUp(previousLevel){
  const unlocked=getClassAbilities(classId,state.level)
   .filter(ability=>ability.level>previousLevel).sort((a,b)=>b.level-a.level)[0];
  levelUpFeedback.show(state.level,{unlockedAbilityName:unlocked?.name});
  return unlocked?.name;
 }
 function levelCheck(){
  const previousLevel=state.level;
  while(state.level<60&&state.xp>=xpRequired(state.level)){
   state.xp-=xpRequired(state.level);state.level++;
   state.hp=stats().maxHp;
  }
  if(state.level>previousLevel){
   const unlockedAbilityName=showLevelUp(previousLevel);
   msg('Новый уровень: '+state.level+'! Здоровье восстановлено.'+
    (unlockedAbilityName?' Открыта способность «'+unlockedAbilityName+'»!':''),3.5);
  }
  state.hotbar=normalizeHotbar(state.hotbar,classId,state.level);persist();
 }
 function harm(enemy,damage,skill='autoAttack'){
  if(authenticatedProfile&&!isOnline())return;
  if(!isLivingHostile(enemy))return;
  lastCombatAt=clock;
  if(classId==='warrior')state.resource=changeResource(state.resource,rageForHit(skill),classId);
  if(enemy.kind==='dummy'){applyTrainingHit(enemy,damage,clock,skill);combatFeedback.hit(enemy,damage,skill);combatVfx.trigger(enemy,skill==='heavyStrike'?'strong':skill==='thunderStomp'?'stomp':'hit');persist();draw();return;}
  if(enemy.kind!=='mob'||enemy.dead||isOnline())return;
  lastCombatAt=clock;enemy.hp=Math.max(0,enemy.hp-damage);enemy.aggro=true;enemy.returning=false;enemy.hit=HIT_REACTION_SECONDS;
  enemy.visualHitSequence=(enemy.visualHitSequence||0)+1;
  combatFeedback.hit(enemy,damage,skill);
  combatVfx.trigger(enemy,skill==='heavyStrike'?'strong':skill==='thunderStomp'?'stomp':'hit');
  if(enemy.hp===0){
   enemy.dead=6;enemy.corpse=true;enemy.aggro=false;enemy.attackCd=0;enemy.attackWindup=0;
   if(target===enemy){
    target=null;autoplay=false;approach=null;swing=0;
    if(timeline.current?.target===enemy)timeline.clear();
   }
   setModelAt(enemy);enemy.deathAnimation.begin(playerNormal());
   if(enemy.nameTag)enemy.nameTag.visible=false;
   enemy.loot=[...rollCreatureLoot(enemy.lootId),...rollCreatureCoins(enemy.creatureType,enemy.level)];
   updateLootMarker(enemy);
   const gainedXp=monsterKillExperience(state.level,enemy.level,mobBaseExperience(enemy.level,enemy.boss));
   state.xp+=gainedXp; // Beasts drop no coins.
   xpFeedback.show(gainedXp);
   levelCheck();mentorChain.killed(enemy);
   if(!enemy.boss)msg('Долгоног повержен · '+(gainedXp?'+'+gainedXp+' опыта · ':'0 опыта · ')+'доступна добыча');
   persist();
  }
  persist();draw();
 }
 function facesTarget(enemy){
  if(!enemy)return false;
  return sphericalMeleeFacing(THREE,playerNormal(),hero.root,
   toNormal(enemy.x,enemy.z,getRadius()));
 }
 function isLivingHostile(enemy){
  return !!enemy&&['mob','dummy'].includes(enemy.kind)&&enemy.root.visible&&enemy.hp>0&&!enemy.dead&&!enemy.corpse;
 }
 function hitEnemy(enemy,skill=classId==='hunter'?'autoShot':'autoAttack'){
  if(!isLivingHostile(enemy)||distance(enemy)>(getAbilityDefinition(skill)?.range||MELEE_RANGE)||!facesTarget(enemy)||timeline.busy)return false;
  beginTimedAttack(skill,enemy);lastCombatAt=clock;return true;
 }
 function abilityContext(){
  return {runtime,classId:classId,level:state.level,resource:state.resource,
   hasTarget:isLivingHostile(target),range:target?distance(target):Infinity,facing:!target||facesTarget(target),
   hasConsumable:itemCount('healingPotion')>0,needsHealing:state.hp<stats().maxHp};
 }
 function castAction(id,{fromBag=false}={}){
  if(id==='healingPotion'&&itemCount('healingPotion')===0){msg('Лечебных настоев нет в рюкзаке');return false;}
  if(authenticatedProfile&&id==='healingPotion')return sendAccountAction('usePotion');
  if(authenticatedProfile&&!isOnline()){
   msg('Связь с сервером отсутствует. Боевые действия приостановлены.');
   return false;
  }
  const usingFromBag=fromBag&&id==='healingPotion'&&modal.dataset.kind==='bag';
  if((!worldAvailable()&&!usingFromBag)||camp.casting||pendingServerGather||state.hp<=0)return false;
  const def=getAbilityDefinition(id);if(!def)return false;
  if(def.classId!==classId&&def.classId!=='all'){msg('Недоступно этому классу');return false;}
  // An active stance can always be turned off, including while moving or
  // after removing the bow. Requirements apply only when turning it on.
  if((id==='autoAttack'||id==='autoShot')&&autoplay){
   autoplay=false;approach=null;draw();return true;
  }
  if(def.classId==='hunter'&&ITEM_CATALOG[state.equipment.weapon?.id]?.weaponKind!=='bow'){msg('Нужен лук');return false;}
  if(id==='charge'){
   if(!isOnline()||target?.kind!=='mob'){
    msg('Рывок доступен только в онлайн-бою с противником');return false;
   }
   if(chargeRequestedAt&&Date.now()-chargeRequestedAt<2500)return false;
   const failure=abilityFailure(def,{...abilityContext(),facing:true});
   if(failure){msg(failure);return false;}
   if(!multiplayer.sendCharge(target.id)){msg('Рывок не отправлен на сервер');return false;}
   chargeRequestedAt=Date.now();
   return true;
  }
  if(['autoShot','aimedShot'].includes(id)&&(hero.root.userData.walkBlend||0)>.05){msg('Остановитесь для выстрела');return false;}
  if(id==='autoAttack'||id==='autoShot'){
   approach=null;
   if(!isLivingHostile(target)){
    const found=cycleHostileTarget(mobs,dummy,null,distance);
    if(!found){msg('В радиусе 40 м нет противников');return false;}
    target=found;
   }
   if(distance(target)>(classId==='hunter'?30:APPROACH_RANGE)){msg('Цель слишком далеко');draw();return false;}
   // Toggling autoattack must not reset the weapon's current cooldown.
   autoplay=true;draw();return true;
  }
  if((id==='heavyStrike'||id==='thunderStomp'||def.classId==='hunter')&&timeline.busy){msg('Дождитесь окончания удара');return false;}
  if(def.requiresTarget&&isLivingHostile(target)&&distance(target)>def.range){
   if(distance(target)>APPROACH_RANGE){msg('Цель слишком далеко');return false;}
   const error=abilityFailure(def,{...abilityContext(),range:null,facing:true});
   if(error){msg(error);return false;}
   approach={target,abilityId:id};return true;
  }
  const result=activateAbility(def,abilityContext());
  if(!result.ok){msg(result.error);return false;}
  approach=null;state.resource=result.resource;
  if(id==='healingPotion'){takeItem('healingPotion');state.hp=Math.min(stats().maxHp,state.hp+55);if(isOnline())multiplayer.sendHeal();msg('Здоровье восстановлено');}
  else if(id==='heavyStrike'||def.classId==='hunter'){beginTimedAttack(id,target);lastCombatAt=clock;}
  else if(id==='thunderStomp')timeline.start(id);
  persist();draw();return true;
 }
 function useAbility(slot){
  if(authenticatedProfile&&!isOnline())return msg('Сервер недоступен — атаки временно отключены.');
  const action=actionDefinition(state.hotbar[slot],classId,state.level);
  if(!action)return msg('Пустая ячейка');
  return castAction(action.abilityId);
 }
 function draw(refreshInteractive=true){
  const s=stats();state.hp=clamp(state.hp,0,s.maxHp);
  nameEl.textContent=authenticatedProfile?.nickname||'Странник';$('levelBadge').textContent=state.level;
  $('className').textContent=raceDisplayName(authenticatedProfile?.raceId)+' · '+getClassDefinition(classId).name;
  $('hpFill').style.width=clamp(state.hp/s.maxHp*100,0,100)+'%';
  $('hpText').textContent=Math.ceil(state.hp)+' / '+s.maxHp;
  $('rageFill').style.width=state.resource+'%';
  $('rageText').textContent=getClassDefinition(classId).resourceName+' '+Math.floor(state.resource)+' / 100';
  $('rageFill').style.background=getClassDefinition(classId).resourceColor;
  $('resourceBar').setAttribute('aria-valuenow',Math.floor(state.resource));
  $('combatState').textContent=inCombat()?'В бою':
   state.hp<s.maxHp?(clock-lastCombatAt<5?'Отдых после боя':'Восстановление'):'Готов к бою';
  $('xpFill').style.width=Math.min(100,state.xp/xpRequired(state.level)*100)+'%';
  $('xpText').textContent='Опыт '+state.xp+' / '+xpRequired(state.level);
  const hostile=target&&['mob','dummy'].includes(target.kind)&&target.root.visible&&target.hp>0&&!target.dead;
  const allySelected=paintAllyTarget();
  $('targetFrame').hidden=!hostile;$('targetPlaceholder').hidden=!!hostile||allySelected;
  if(hostile){
    const difficulty=target.kind==='mob'?monsterDifficulty(state.level,target.level):'yellow';
    // Keep the full creature name readable. The level is a separate compact
    // badge, so it never pushes the target name outside the fixed HUD slot.
    $('targetName').textContent=target.boss&&target.family==='stormbeak'?'Грозоклюв':target.name;
    $('targetName').title=target.name;
    $('targetLevel').hidden=target.kind!=='mob';
    if(target.kind==='mob'){
     $('targetLevel').textContent='ур. '+target.level;
     $('targetLevel').title='Уровень '+target.level+(target.boss?' · Элитный':'');
    }
    $('targetName').style.color='#'+MONSTER_LEVEL_COLORS[difficulty].toString(16).padStart(6,'0');
    $('targetFill').style.width=clamp(target.hp/target.maxHp*100,0,100)+'%';
    $('targetHp').textContent=Math.ceil(target.hp)+' / '+target.maxHp;
    $('targetDistance').textContent='Дистанция: '+pretty(distance(target))+' м';
    const status=target.corpse?'Доступна добыча':autoplay?'Автоатака':'Нажми 1 для автоатаки';
    $('targetStatus').textContent=target.kind==='mob'?
     (CREATURE_TYPE_LABELS[target.creatureType]||'Существо')+' · '+status:status;
    $('dummyStats').hidden=target.kind!=='dummy';
  }
  paintTargetAttackCue();
  // The minimap is the only navigation UI. Never overlay distance on the world.
  questTracking.sync();
  const panelRows=questTracking.trackedIds.map(id=>questProgressSummary(id,state,state.inventory)).filter(Boolean);
  const panelSnapshot=JSON.stringify(panelRows);
  if(panelSnapshot!==questPanelSnapshot){
   renderQuestProgressPanel(document,$('questProgressPanel'),panelRows);
   questPanelSnapshot=panelSnapshot;
  }
  $('quest').hidden=true;
  $('mainQuestTracker').hidden=true;
  $('gatherQuestTracker').hidden=true;
  $('banditQuestTracker').hidden=true;
  $('trackedQuestHint').hidden=true;
  $('questGuidance').hidden=true;
  const glyph=mentorGlyph(state.quest);
  for(const child of mentor.root.children)if(child.userData.questMarker)
   child.visible=child.userData.glyph===(glyph||
    (authenticatedProfile&&readExpedition(state.expedition).stage===0&&state.level>=EXPEDITION_LEVEL?'!':null));
  const supperStage=scoutSupperStage(state.scoutSupper);
  const supperReady=supperStage===1&&itemCount(NARACHE_BROTH.id)>0;
  if(authenticatedProfile)for(const child of herbalist.root.children)if(child.userData.questMarker)
   child.visible=scoutSupperAvailable(state)&&child.userData.glyph==='!';
  if(expeditionScout){
   const q=readExpedition(state.expedition),hunt=readForestHunt(state.forestHunt),mount=readMountQuest(state.mountQuest);
   const cache=forestCacheStage(state.forestCache);
   const mark=cache===2||supperReady?'?':mount.stage===0&&mountQuestOffer(state)?'!':mount.stage===2?'?':mount.stage===1?'·':
    hunt.stage===0&&forestHuntAvailable(state)?'!':
    hunt.stage===2||hunt.stage===4?'?':
    q.stage===1?'!':q.stage===2?'·':q.stage===3?'?':
    (forestCacheAvailable(state)||northScoutAvailable())?'!':hunt.stage===1||hunt.stage===3||cache===1?'·':null;
   for(const child of expeditionScout.root.children)if(child.userData.questMarker)child.visible=child.userData.glyph===mark;
   for(const site of expeditionSites){
    site.root.visible=q.stage>=1&&q.stage<4&&!q.visited[site.index];
    site.questEnabled=site.root.visible;
    if(cache===1&&site.index===FOREST_CACHE_WATCH.index)site.root.visible=true;
   }
   if(forestCacheProp)forestCacheProp.root.visible=cache===1;
   for(const site of forestDenSites)site.root.visible=
    hunt.stage===3&&!hunt.traces[site.index]||mount.stage===1&&!mount.traces[site.index];
   if(forestCampUpgrade)forestCampUpgrade.visible=hunt.stage===5;
  }
  const banditStage=state.banditQuest?.stage??0;
  const weaponStage=weaponsStage(),weaponCount=itemCount(BANDIT_WEAPON_ITEM);
  const chiefStage=state.banditChiefQuest?.stage??0;
  const banditGlyph=banditStage===0?(state.level>=BANDIT_QUEST_MIN_LEVEL?'!':null):
   banditStage===1?'·':banditStage===2?'?':
   weaponStage===0?'!':weaponStage===1?(weaponCount>=BANDIT_WEAPON_REQUIRED?'?':'·'):
   chiefStage===0?(state.level>=4?'!':null):chiefStage===1?'·':chiefStage===2?'?':null;
  for(const child of banditGuide.root.children)if(child.userData.questMarker)
   child.visible=child.userData.glyph===banditGlyph;
  const showWeapons=banditStage===3&&weaponStage===1;
  const showChief=banditStage===3&&weaponStage===2&&(chiefStage===1||chiefStage===2);
  // Historical secondary trackers are always suppressed; the one explicitly
  // selected task is rendered in trackedQuestHint above.
  const banditTrackerTitle=$('banditQuestTitle');
  if(banditTrackerTitle)banditTrackerTitle.textContent=showChief?'Главарь · 3/3':
   showWeapons?'Оружие разбойников · 2/3':'Разведка лагеря · 1/3';
  if(authenticatedProfile&&showChief)
   $('banditQuestText').textContent=chiefStage===2?'Главарь повержен! Вернись к следопыту.':'Главарь: 0 / 1';
  else if(authenticatedProfile&&showWeapons)
   $('banditQuestText').textContent=weaponCount>=BANDIT_WEAPON_REQUIRED?
    'Кинжалы собраны! Вернись к следопыту.':'Кинжалы: '+weaponCount+' / '+BANDIT_WEAPON_REQUIRED;
  else if(authenticatedProfile&&banditStage>0&&banditStage<3)
   $('banditQuestText').textContent=banditStage===2?'Готово! Вернись к следопыту.':
    'Разбойники: '+(state.banditQuest?.kills??0)+' / '+BANDIT_QUEST_KILLS;
  if(northScoutSites.length&&lastNorthScoutStage!==state.northScout){lastNorthScoutStage=state.northScout;updateNorthScoutSites();}
  const nearby=modal.hidden&&!camp.casting?nearestInteraction():null;
  $('interact').hidden=!nearby||!!pendingServerGather||!!(highWatchControls[nearby?.kind]&&highWatchPending);
  if(nearby)$('interact').textContent=(nearby.kind==='naracheSmokehouse'?'Коптильня':null)||highWatchControls[nearby.kind]?.[0]||northLabels[nearby.kind]|| (nearby.kind==='banditWeapon'?'Собрать кинжал':nearby.kind==='gather'?
    (nearby.pending?'Забрать':'Собрать'):nearby.kind==='relic'?'Взять перо':nearby.kind==='chest'?'Открыть сундук':
    nearby.kind==='scoutLantern'?'Осмотреть фонарь':nearby.kind==='mob'?'Обыскать':nearby.kind==='forestCache'?'Открыть тайник':(nearby.kind==='expeditionSite'||nearby.kind==='forestDen')?'Осмотреть':nearby.kind==='vendor'?'Торговец':'Поговорить');
  $('targetNext')?.classList.toggle('target-selected',!!target&&target.hp>0&&!target.dead);
  if(refreshInteractive){
  hotbar.replaceChildren();
  state.hotbar.forEach((entry,i)=>{
   const button=document.createElement('button');button.type='button';button.dataset.slot=String(i);
   button.className='ability';button.title=entry?.id||'Назначить умение';
   const key=document.createElement('kbd');key.textContent=String(i+1);
   const icon=document.createElement('span');icon.className='planetAbilityIcon';if(entry&&HOTBAR_ART[entry.id])icon.innerHTML=entry.id==='autoAttack'&&autoplay?HOTBAR_AUTO_ACTIVE:HOTBAR_ART[entry.id];else icon.textContent=ICON[entry?.id]||'＋';
   const caption=document.createElement('span');caption.className='planetAbilityName';
   const entryDef=entry?actionDefinition(entry,classId,state.level):null;
   caption.textContent=entry?HOTBAR_SHORT[entry.id]||entryDef?.name||'Умение':'Пусто';
   const cooldownShade=document.createElement('span');cooldownShade.className='planetCooldownShade';
   const gcdShade=document.createElement('span');gcdShade.className='planetGcdShade';
   const cooldownText=document.createElement('span');cooldownText.className='planetCooldownText';
   const quantity=document.createElement('span');quantity.className='planetItemQuantity';
   quantity.hidden=entry?.id!=='healingPotion';
   quantity.textContent=entry?.id==='healingPotion'?String(itemCount('healingPotion')):'';
   button.append(key,icon,caption,cooldownShade,gcdShade,cooldownText,quantity);
   button.classList.toggle('is-empty',!entry);
   if(['autoAttack','autoShot'].includes(entry?.id)&&autoplay)button.classList.add('is-active');
   const ability=entry?getAbilityDefinition(entry.id==='healingPotion'?'healingPotion':entry.id):null;
   if(ability?.cooldown&&runtime.cooldowns[ability.id]>0)button.classList.add('is-cooldown');
   button.addEventListener('click',()=>{if(!spellbook.hidden)return;useAbility(i)});
   if(!spellbook.hidden)attachClearDrag(button,i,entry);
   hotbar.append(button);
  });
  if(!modal.hidden)renderModal();
  }
  // Refresh attack range and resource readiness from live state every 200 ms without recreating buttons.
  const selectedHostile=isLivingHostile(target);
  const targetRange=selectedHostile?distance(target):Infinity;
  let areaRange=Infinity;
  if(state.hotbar.some(entry=>getAbilityDefinition(entry?.id)?.kind==='area')){
   for(const enemy of [...mobs,dummy])if(isLivingHostile(enemy))areaRange=Math.min(areaRange,distance(enemy));
  }
  // Don't destroy pressed buttons during each 200ms HUD refresh.
  for(const [i,entry] of state.hotbar.entries()){
   const button=hotbar.children[i];if(!button)continue;
   const def=entry?getAbilityDefinition(entry.id):null;
   const remain=def?(runtime.cooldowns[def.id]||0):0,ratio=def?.cooldown?clamp(remain/def.cooldown,0,1):0;
   const shade=button.querySelector('.planetCooldownShade');
   const cd=button.querySelector('.planetCooldownText');
   const gcd=button.querySelector('.planetGcdShade');
   if(shade)shade.style.height=(ratio*100).toFixed(2)+'%';
   if(cd)cd.textContent=remain>0?remain>=10?String(Math.ceil(remain)):remain.toFixed(1):'';
   if(gcd)gcd.style.transform='scaleY('+(def?.gcd?clamp(runtime.gcd/1.5,0,1):0)+')';
   button.classList.toggle('is-cooldown',remain>0);
   const rangeIndicator=getAbilityRangeIndicator(def,{targetDistance:targetRange,nearestHostileDistance:areaRange,approachRange:APPROACH_RANGE});
   button.classList.toggle('is-out-of-range',rangeIndicator.outOfRange);
   button.dataset.inRange=String(!rangeIndicator.outOfRange);
   const resourceIndicator=getAbilityResourceIndicator(def,{resource:state.resource});
   button.classList.toggle('is-resource-unavailable',resourceIndicator.insufficient);
   button.dataset.hasResource=String(!resourceIndicator.insufficient);
   const autoActive=['autoAttack','autoShot'].includes(entry?.id)&&autoplay;
   button.classList.toggle('is-active',autoActive);
   if(['autoAttack','autoShot'].includes(entry?.id)){
    const art=button.querySelector('.planetAbilityIcon');
    if(art&&button.dataset.autoActive!==String(autoActive)){
     art.innerHTML=entry.id==='autoShot'?HOTBAR_ART.autoShot:(autoActive?HOTBAR_AUTO_ACTIVE:HOTBAR_ART.autoAttack);
     button.dataset.autoActive=String(autoActive);
    }
    button.setAttribute('aria-pressed',String(autoActive));
    button.title=rangeIndicator.outOfRange?(selectedHostile?'Автоатака: цель дальше 20 м':'Автоатака: выберите цель в радиусе 20 м'):(autoActive?'Автоатака включена':'Автоатака выключена');
   }
   const isPotion=entry?.id==='healingPotion',count=isPotion?itemCount('healingPotion'):0;
   const quantity=button.querySelector('.planetItemQuantity');
   if(quantity){quantity.hidden=!isPotion;quantity.textContent=isPotion?String(count):'';}
   button.classList.toggle('is-unavailable',isPotion&&count===0);
   // Keep physical buttons clickable for hotbar reassignment; failed casts are
   // still rejected by abilityFailure, including on keyboard and mobile.
   button.setAttribute('aria-disabled',String(resourceIndicator.insufficient||(isPotion&&count===0)));
   if(isPotion)button.title=count>0?'Лечебных настоев: '+count:'Лечебных настоев нет';
   else if(def&&entry?.id!=='autoAttack'){
    const problems=[];
    if(resourceIndicator.insufficient){
     const resourceType=getClassDefinition(state.classId||'warrior').resource;
     const resourceName=resourceType==='rage'?'ярости':resourceType==='mana'?'маны':'ресурса';
     problems.push('Недостаточно '+resourceName+': '+pretty(resourceIndicator.available)+' / '+pretty(resourceIndicator.required));
    }
    if(rangeIndicator.outOfRange)problems.push(def.requiresTarget&&!selectedHostile?
     'Сначала выберите противника':def.name+': вне радиуса '+String(rangeIndicator.limit).replace('.',',')+' м');
    button.title=problems.length?problems.join(' · '):def.name;
   }
   // Out-of-range strikes may still trigger auto-approach inside 20 m;
   // resource-starved casts are already refused by the shared combat validator.
  }
 }
 function paintBagMoney(money){
  const amount=pretty(state.gold);
  if(!money||money.textContent===amount)return;
  money.textContent=amount;
  money.setAttribute('aria-label','Монеты: '+amount);
 }
 function renderModal(){
  const kind=modal.dataset.kind,title=$('mtitle'),body=$('mbody');
  if(northLabels[kind]){
   const snapshot=kind+'|'+state.northScout?.stage+'|'+state.northScout?.route;
   if(northDockSnapshot===snapshot)return;
   northDockSnapshot=snapshot;
  }
  // Keep the focused iPhone input mounted through HUD redraws and server/roster refreshes.
  if(kind==='party'&&isOnline()&&body.querySelector('.ngw-chat-message')){
   const roster=body.querySelector('.ngw-party-roster');
   if(roster){paintPartyRoster(roster);return;}
  }
  // iOS Safari scroll anchoring is disrupted whenever the inventory panel's
  // children are destroyed, even if scrollTop is restored synchronously.
  // Skip all DOM replacement when actual bag and equipment data are unchanged.
  // A checkpoint, combat HUD redraw or server ping must not scroll the sheet.
  if(kind==='mounts'){
   const c=mountControlsRef;
   const snapshot=JSON.stringify([state.level,state.mountQuest,state.mounts,
    mountCollectionFilter,c?.state,c?.owned,c?.connected]);
   if(snapshot===mountCollectionSnapshot&&body.querySelector('.ngw-mount-grid'))return;
   mountCollectionSnapshot=snapshot;
  }
  if(kind==='professions'&&body.querySelector('.ngw-professions')){refreshProfessions(body);return;}
  if(kind==='battlefuryTuner'&&body.querySelector('.battlefury-tuner'))return;
  if(kind==='bag'){
   const snapshot=JSON.stringify([state.inventory,state.equipment,state.level,playerTrade.active]);
   if(bagRenderSnapshot===snapshot&&body.querySelector('.inventory-grid')){
    paintBagMoney(body.querySelector('.wow-money'));
    return;
   }
   bagRenderSnapshot=snapshot;
  }
  if(kind==='banditQuest'&&authenticatedProfile&&state.banditChiefQuest?.stage===2){
   const snapshot=JSON.stringify([state.banditQuest,state.banditWeaponsQuest,state.banditChiefQuest,
    state.level,chiefRewardSelection,chiefRewardSubmitting]);
   if(chiefRewardRenderSnapshot===snapshot&&body.querySelector('.ngw-quest-rewards'))return;
   chiefRewardRenderSnapshot=snapshot;
  }
  if(kind==='quests'){
   questTracking.sync();
   const snapshot=JSON.stringify([journalTab,questTracking.trackedIds,state.quest,state.kills,state.level,
    state.gatherStage,state.gatherAvailable,state.banditQuest,state.banditWeaponsQuest,
    state.banditChiefQuest,state.expedition,state.forestHunt,state.mountQuest,state.forestCache,state.scoutSupper,state.northScout,state.highWatch,state.highWatchEscort?.phase,state.highWatchEscort?.waiting,state.mounts,state.fishing,state.inventory]);
   if(journalRenderSnapshot===snapshot&&body.querySelector('.ngw-journal'))return;
   journalRenderSnapshot=snapshot;
  }
  // Save the scroll offset before clearing DOM. On iOS the old contents
  // may be removed by a server refresh while the player is comparing gear.
  const previousBagScroll=kind==='bag'?(body.querySelector('.inventory-detail')?.scrollTop||0):0;
  const characterReuse=kind==='character'?{
   viewport:body.querySelector('.character-preview-viewport'),
   gesture:body.querySelector('.character-rotate')}:null;
  const characterScroll=kind==='character'?body.scrollTop:0;
  if(kind!=='character'&&kind!=='battlefuryTuner')characterPreview.release();
  modal.classList.toggle('world-sheet',kind==='chest');
  $('panel').classList.toggle('chest-sheet',kind==='chest');
  $('panel').classList.toggle('character-modal',kind==='character');
  $('panel').classList.toggle('ngw-mount-modal',kind==='mounts');
  $('panel').classList.toggle('ngw-professions-modal',kind==='professions');
  $('panel').classList.toggle('inventory-modal',kind==='bag');
  $('panel').classList.toggle('party-modal',kind==='party');
  $('panel').classList.toggle('battlefury-modal',kind==='battlefuryTuner');
  $('msub').textContent=isQuestSpeaker(kind)?'РАЗГОВОР':isOnline()?'NEXGAMEWORLD · ОБЩИЙ МИР':'NEXGAMEWORLD · ЛОКАЛЬНЫЙ РЕЖИМ';
  // Settings controls are shown exclusively in the dedicated settings view.
  // Never expose sliders inside the menu, NPC dialogues or any other modal.
  $('cameraControl').hidden=kind!=='settings';
  $('graphicsControl').hidden=kind!=='settings';
  $('panel').classList.toggle('settings-modal',kind==='settings');
  $('panel').classList.toggle('game-menu-modal',kind==='menu');
  title.textContent=({bag:'Рюкзак',character:'Персонаж',mounts:'Коллекция маунтов',professions:'Профессии',quests:'Журнал заданий',
   merchant:'Торговец',loot:'Добыча',menu:'Меню',settings:'Настройки',herbalist:'Травница Тихая Заря',chest:'Сундук',gatherLoot:'Собранный ресурс',mentor:'Наставник Каменный Рог',banditQuest:'Следопыт Медная Стрела',expedition:'Следопыт Дальний Ветер',party:'Группа',battlefuryTuner:'Тюнер · Боевой гнев'})[kind]||'NexGameWorld';
  itemTooltip.hide();
  if(kind!=='quests'||!body.querySelector('.ngw-journal'))body.replaceChildren();
  if(kind==='professions'){refreshProfessions(body,professionsSnapshot(),true);return;}
  const line=(label,caption,actions=[])=>{
   const row=document.createElement('div');row.className='rpgRow';
   const name=document.createElement('div');name.innerHTML='<strong></strong><small></small>';
   name.querySelector('strong').textContent=label;name.querySelector('small').textContent=caption;
   row.append(name);for(const [caption,fn] of actions){const b=document.createElement('button');b.type='button';b.textContent=caption;b.addEventListener('click',fn);row.append(b);}
   body.append(row);
  };
  if(northLabels[kind]){
   title.textContent=northLabels[kind];
   $('msub').textContent='ОЛЕНИЙ КЛЮЧ';
   if(kind==='northScoutFork'){
    line('Две дороги к складу','На мостике жди сигнала. На гребне ищи метку.',
     [['Через мостик',()=>northAction('choose',{route:'crossing'})],['По гребню',()=>northAction('choose',{route:'ridge'})]]);
   }else if(kind==='northScoutBridge'){
    line('Мостик над ключом','Ветер натягивает ленту над мостом. Дождись, когда она опустится.',
     [['Проверить ленту',()=>northAction(northSignal?.armedAt===state.northScout?.armedAt&&body.querySelector('[data-north-signal-button]')?.dataset.phase==='clear'?'cross':'arm')]]);
    const status=body.querySelector('small');
    status.dataset.northSignalStatus='';status.setAttribute('role','status');
    body.querySelector('button').dataset.northSignalButton='';
    northPainted='';paintNorthSignal();
   }else if(kind==='northScoutRidge'){
    line('◬  Две вершины','Найди ящик с таким же знаком.',
     [['Запомнить знак',()=>northAction('read')]]);
   }else if(state.northScout?.route==='ridge'){
    line('Какой ящик открыть?','Выбери знак, который видел на гребне.',
     [['❧  Лист',()=>northAction('finish',{symbol:'leaf'})],['≋  Вода',()=>northAction('finish',{symbol:'water'})],
      ['◬  Две вершины',()=>northAction('finish',{symbol:'peak'})]]);
    const status=body.querySelector('small');status.dataset.northDepotStatus='';
    status.setAttribute('role','status');
   }else line('Припасы под навесом','Отметь склад на карте разведчиков.',
     [['Отметить склад',()=>northAction('finish')]]);
   return;
  }
  if(kind==='scoutLantern'){
   title.textContent=SCOUT_LANTERN.title;
   $('msub').textContent='ШЕПЧУЩИЙ ЛЕС · У ТРОПЫ';
   line('Записка разведчика',SCOUT_LANTERN.clue);
   line('Под деревянным скатом',SCOUT_LANTERN.detail);
   return;
  }
  if(kind==='mounts'){
   const current=mountControlsRef;
   renderMountCollection(document,body,{
    ownedMountIds:authenticatedProfile?state.mounts:[],
    level:state.level,mountQuest:state.mountQuest,
    connected:!!authenticatedProfile&&!!isOnline()&&!!current?.connected,
    mountState:current?.state||'foot',
    activeMountId:current?.state&&current.state!=='foot'?'forest_wolf':null,
    filter:mountCollectionFilter,
    onFilter:next=>{mountCollectionFilter=next;renderModal();},
    onToggle:mountId=>{
     if(mountId!=='forest_wolf'||!current?.owned||!isOnline())return;
     if(current.activate())closeWindow();
    },
    onQuest:()=>{
     journalTab=readMountQuest(state.mountQuest).stage>=1?'current':'available';
     openWindow('quests');
    }
   });
   return;
  }
  if(kind==='battlefuryTuner'){
   if(state.equipment.weapon?.id!==BATTLEFURY_ITEM_ID){
    line('Топор не экипирован','Надень «Боевой гнев», чтобы настроить его модель.');return;
   }
   const editor=document.createElement('section');editor.className='battlefury-tuner';
   const intro=document.createElement('p');intro.className='battlefury-tuner-description';
   intro.textContent='Поворачивай персонажа и настраивай положение, кисть и размер топора в 3D-просмотре.';
   editor.append(intro);
   const stage=document.createElement('div');stage.className='battlefury-tuner-stage';
   const viewport=document.createElement('div');viewport.className='character-preview-viewport';
   const gesture=document.createElement('div');gesture.className='character-rotate';
   const hint=document.createElement('span');hint.className='character-rotate-hint';
   hint.textContent='Проведи пальцем, чтобы повернуть персонажа';
   gesture.append(hint);stage.append(viewport,gesture);editor.append(stage);
   const inputs=new Map();
   for(const group of BATTLEFURY_TUNER_GROUPS){
    const section=document.createElement('section');section.className='battlefury-tuner-group';
    const heading=document.createElement('h3');heading.textContent=group.title;section.append(heading);
    for(const key of group.fields){
     const spec=BATTLEFURY_TUNER_FIELDS[key];
     const row=document.createElement('div');row.className='battlefury-tuner-field';
     const label=document.createElement('label');label.textContent=spec.label;
     const input=document.createElement('input');input.type='range';
     input.min=String(spec.min);input.max=String(spec.max);input.step=String(spec.step);
     input.id='battlefury-'+key;label.htmlFor=input.id;
     input.value=String(battlefuryTuning[key]);input.dataset.axis=key;
     const out=document.createElement('output');out.className='battlefury-tuner-value';
     const show=()=>{out.textContent=key==='scale'?Math.round(battlefuryTuning[key]*100)+'%':
      String(battlefuryTuning[key])+spec.unit};
     show();row.append(label,input,out);
     input.setAttribute('aria-label',group.title+' · '+spec.label);
     input.addEventListener('input',()=>{
      tuneBattlefury({...battlefuryTuning,[key]:Number(input.value)});
      show();
     });
     inputs.set(key,{input,show});section.append(row);
    }
    editor.append(section);
   }
   const actions=document.createElement('div');actions.className='battlefury-tuner-actions';
   const reset=document.createElement('button');reset.type='button';reset.textContent='Сбросить настройки';
   reset.addEventListener('click',()=>{
    tuneBattlefury(BATTLEFURY_TUNER_DEFAULTS);
    for(const [key,entry] of inputs){entry.input.value=String(battlefuryTuning[key]);entry.show();}
   });
   const back=document.createElement('button');back.type='button';back.textContent='К персонажу';
   back.addEventListener('click',()=>openWindow('character'));
   actions.append(reset,back);editor.append(actions);
   const note=document.createElement('p');note.className='battlefury-tuner-footnote';
   note.textContent='Настройки сохраняются только в этом браузере и влияют исключительно на «Боевой гнев». Исходный GLB и характеристики не изменяются.';
   editor.append(note);body.append(editor);
   characterPreview.mount(viewport,gesture);
   return;
  }
  if(kind==='party'){
   if(!isOnline()){line('Нет подключения','Группы и чат доступны при подключении к общему миру.');return;}
   const roster=document.createElement('section');roster.className='ngw-party-roster';
   body.append(roster);paintPartyRoster(roster);
   const log=document.createElement('div');
   log.id='partyChatLog';log.className='ngw-chat-log';log.setAttribute('role','log');
   log.setAttribute('aria-label','Последние сообщения чата');
   body.append(log);paintChatHistory();
   const message=document.createElement('input');message.type='text';message.maxLength=180;
   message.className='ngw-chat-message';
   message.placeholder='Написать сообщение…';message.style.cssText='width:100%;margin:8px 0;padding:9px';
   body.append(message);
   const sendMessage=channel=>{
    if(message.value.trim()&&multiplayer.sendChat(channel,message.value.trim())){
     message.value='';msg('Сообщение отправлено',1.2);
    }
   };
   message.addEventListener('keydown',event=>{
    if(event.key==='Enter'){event.preventDefault();sendMessage('world');}
   });
   line('Чат','Enter — в мир · сообщения текущей сессии',[
    ['В мир',()=>sendMessage('world')],['В группу',()=>sendMessage('party')]
   ]);
   return;
  }
  if(kind==='chest'&&(isOnline()||authenticatedProfile)){
   title.textContent='Общий сундук';
   chestSheet.render(body,onlineChest,{connected:isOnline(),syncing:chestRetryCount>0});
   return;
  }
  if(authenticatedProfile&&kind==='herbalist'){
   const supper=scoutSupperStage(state.scoutSupper);
   if(scoutSupperAvailable(state))line(SCOUT_SUPPER_TITLE,SCOUT_SUPPER_OFFER+' Награда: '+
    SCOUT_SUPPER_REWARD.xp+' опыта и '+SCOUT_SUPPER_REWARD.gold+' монет.',
    [['Взять поручение на ужин',()=>sendAccountAction('scoutSupperAccept')]]);
   else if(supper===1)line(SCOUT_SUPPER_TITLE,scoutSupperObjective(state.inventory).detail+'.');
   const quest=GATHER_QUESTS[state.gatherStage];
   if(state.gatherStage===0){
    line('Цветы равнин','Помоги собрать первые цветы для травницы.',
     [['Принять',()=>sendAccountAction('gatherAccept')]]);
   }else if(state.gatherStage>=4){
    line('Все поручения выполнены','Травница благодарит за помощь.');
   }else if(state.gatherAvailable){
    line(quest.title,'Готово следующее поручение. '+quest.hint,
     [['Принять',()=>sendAccountAction('gatherAccept')]]);
   }else{
    const count=itemCount(quest.item);
    line(quest.title,'Собрано '+count+' / '+quest.count+'. '+quest.hint,
     count>=quest.count?[['Сдать',()=>sendAccountAction('gatherTurnIn')]]:[]);
   }
   return;
  }
  if(authenticatedProfile&&kind==='banditQuest'){
   const q=state.banditQuest||{stage:0,kills:0};
   if(q.stage===0&&state.level<BANDIT_QUEST_MIN_LEVEL)
    line('Пока рано отправляться на тропу','Задание «Разбойники Пыльной тропы» доступно с 3-го уровня. Сейчас у тебя '+state.level+'-й уровень.');
   else if(q.stage===0)
    line('Разведка лагеря разбойников','Найди лагерь Пыльной тропы на западной границе долины, победи трёх разбойников и возвращайся. Награда: 85 опыта и 18 монет.',
     [['Принять задание',()=>sendAccountAction('banditAccept')]]);
   else if(q.stage===1)
    line('Разведка лагеря разбойников','Побеждено разбойников: '+q.kills+' / '+BANDIT_QUEST_KILLS+'. Ищи их в западном лагере.');
   else if(q.stage===2)
    line('Разведка лагеря разбойников','Трое разбойников побеждены. Награда: 85 опыта и 18 монет.',
     [['Сдать задание',()=>sendAccountAction('banditTurnIn')]]);
   else if(weaponsStage()===0)
    line('Оружие разбойников','Разбойники бросили кинжалы возле своего западного лагеря. Найди на земле и собери три кинжала, затем принеси их мне. Награда: 90 опыта и 20 монет.',
     [['Принять задание',()=>sendAccountAction('banditWeaponsAccept')]]);
   else if(weaponsStage()===1){
    const count=itemCount(BANDIT_WEAPON_ITEM);
    line('Оружие разбойников','Собрано кинжалов: '+count+' / '+BANDIT_WEAPON_REQUIRED+'. Осмотри землю вокруг лагеря Пыльной тропы. Награда: 90 опыта и 20 монет.',
     count>=BANDIT_WEAPON_REQUIRED?[['Сдать оружие',()=>sendAccountAction('banditWeaponsTurnIn')]]:[]);
   }
   else if((state.banditChiefQuest?.stage??0)===0&&state.level<4)
    line('Последний противник','Ты справился с разбойниками. Вернись на 4-м уровне, чтобы получить задание на главаря.');
   else if((state.banditChiefQuest?.stage??0)===0)
    line('Главарь Пыльной тропы','На отдельной площадке к северо-западу от лагеря стоит главарь 5-го уровня. Найди тропу, победи его и возвращайся. Награда: 180 опыта и 35 монет.',
     [['Принять задание',()=>sendAccountAction('banditChiefAccept')]]);
   else if(state.banditChiefQuest.stage===1)
    line('Главарь Пыльной тропы','Победи главаря разбойников у отдельной стоянки в конце тропы.');
   else if(state.banditChiefQuest.stage===2){
    renderChiefRewardChoice({
     document,body,items:ITEM_CATALOG,selectedId:chiefRewardSelection,
     pending:chiefRewardSubmitting,
     onSelect:id=>{
      chiefRewardSelection=id;
      chiefRewardRenderSnapshot=JSON.stringify([state.banditQuest,state.banditWeaponsQuest,state.banditChiefQuest,
       state.level,chiefRewardSelection,chiefRewardSubmitting]);
     },
     onSubmit:id=>{
      const sent=sendAccountAction('banditChiefTurnIn',{rewardItemId:id});
      if(sent)chiefRewardSubmitting=true;
      return sent;
     }
    });
   }
   else line('Тропа снова безопасна','Главарь повержен. Благодарю за службу.');
   return;
  }
  if(authenticatedProfile&&kind==='expedition'){
   if(northScoutAvailable())line(NORTH_SCOUT_NAME+' · ур. '+NORTH_SCOUT_LEVEL,
    'Разведай дорогу к складу за лагерем.',
    [['Разведать Олений ключ',()=>northAction('accept')]]);
   else if(state.northScout?.stage===4)line(NORTH_SCOUT_NAME,'Путь к припасам отмечен на карте. Спасибо, разведчик.');

   const supper=scoutSupperStage(state.scoutSupper);
   if(supper===1){
    const step=scoutSupperObjective(state.inventory);
    line(SCOUT_SUPPER_TITLE,step.ready?'Поставь порцию рядом с картами. Сдача заберёт одну порцию ухи из рюкзака.':step.detail+'.',
     step.ready?[['Передать порцию ухи',()=>sendAccountAction('scoutSupperTurnIn')]]:[]);
   }else if(supper===2)line(SCOUT_SUPPER_TITLE,SCOUT_SUPPER_DONE);
   const q=readExpedition(state.expedition);
   if(q.stage===0)line('За пределами родных земель','Поручение ожидает у наставника Каменного Рога.');
   else if(q.stage===1)line('Первый костёр',
    'Наш лагерь держится в тени древних деревьев. Помоги нанести на карту три ориентира.',
    [['Начать разведку',()=>sendAccountAction('expeditionArrive')]]);
   else if(q.stage===2)line('Три лесных ориентира',
    'Отыщи расколотый камень, корни великана и развалины дозора. Найдено '+q.visited.filter(Boolean).length+' / 3.');
   else if(q.stage===3)line('Путь открыт',
    'Теперь дорога известна! Награда: '+EXPEDITION_REWARD.xp+' опыта и '+EXPEDITION_REWARD.gold+' монет.',
    [['Сдать донесение',()=>sendAccountAction('expeditionTurnIn')]]);
   else line('Первый маршрут нанесён на карту',
    'Ты открыл Шепчущий лес. Наши разведчики готовят новую экспедицию.');
   const cache=forestCacheStage(state.forestCache);
   if(forestCacheAvailable(state))
    line(FOREST_CACHE_TITLE,'Дозорные оставили одно письмо и так и не вернулись за ним. '+FOREST_CACHE_CLUE,
     [['Искать письмо',()=>sendAccountAction('forestCacheAccept')]]);
   else if(cache===1)line(FOREST_CACHE_TITLE,FOREST_CACHE_CLUE);
   else if(cache===2)line(FOREST_CACHE_TITLE,
    'Здесь записан путь, которым дозорные вышли из чащи. Вложу карту в твой журнал. Награда: '+FOREST_CACHE_REWARD.xp+
    ' опыта и '+FOREST_CACHE_REWARD.gold+' монеты.',
    [['Передать письмо',()=>sendAccountAction('forestCacheTurnIn')]]);
   const hunt=readForestHunt(state.forestHunt);
   if(hunt.stage===0&&forestHuntAvailable(state))
    line('Тени между стволами · ур. 5',
     'Стая рыскает вокруг лесной стоянки. Победи трёх лесных волков; затем мы найдём их логово.',
     [['Принять поручение',()=>sendAccountAction('forestHuntAccept')]]);
   else if(hunt.stage===1)
    line('Хищники на границе','Убито волков: '+hunt.kills+' / '+FOREST_HUNT_KILLS+'. Они живут в чаще, вдали от тропы.');
   else if(hunt.stage===2)
    line('Следы стаи','Стая отступила. Найди два следа их логова, затем возвращайся.',
     [['Начать поиск логова',()=>sendAccountAction('forestHuntReport')]]);
   else if(hunt.stage===3)
    line('Чужая территория','Исследовано следов: '+hunt.traces.filter(Boolean).length+' / 2. Они отмечены на миникарте.');
   else if(hunt.stage===4)
    line('Тихая стоянка','Логово найдено. Я укреплю наш лагерь и выплачу тебе '+
     FOREST_HUNT_REWARD.xp+' опыта и '+FOREST_HUNT_REWARD.gold+' монеты.',
     [['Сдать разведку',()=>sendAccountAction('forestHuntTurnIn')]]);
   else if(hunt.stage===5)
    line('Стоянка укреплена','Провизия сложена под навесом. Спасибо за защиту лагеря!');
   const mount=readMountQuest(state.mountQuest);
   if(mount.stage===0&&mountQuestOffer(state))
    line('Верность леса · ур. 10',
     'Ты защитил наш лагерь. В чаще ждёт молодой лесной волк, готовый принять всадника. Изучи два волчьих следа и вернись ко мне.',
     [['Принять задание',()=>sendAccountAction('mountQuestAccept')]]);
   else if(mount.stage===1)
    line('Верность леса','Найдено следов: '+mount.traces.filter(Boolean).length+
     ' / 2. Ищи отметки в Шепчущем лесу. Они показаны на миникарте.');
   else if(mount.stage===2)
    line('Верность леса','Ты нашёл оба следа. Лесной волк ждёт тебя. Получи право ездить верхом!',
     [['Получить лесного волка',()=>sendAccountAction('mountQuestTurnIn')]]);
   else if(mount.stage===3)
    line('Верность леса завершена','Лесной волк теперь твой. Призывай его кнопкой маунта или клавишей M.');
   return;
  }
  if(authenticatedProfile&&kind==='mentor'){
   const expedition=readExpedition(state.expedition);
   if(expedition.stage===0&&state.level>=EXPEDITION_LEVEL)
    line('Зов горизонта · ур. 4',
     'Степь не должна ограничивать наши дороги. Найди следопыта Дальнего Ветра за восточными скалами и помоги исследовать Шепчущий лес.',
     [['Принять экспедицию',()=>sendAccountAction('expeditionAccept')]]);
   const q=state.quest;
   if([0,3,6,9].includes(q))
    line((QUEST_LINES[q]||[])[0]||'Наставник',(QUEST_LINES[q]||[])[1]||'Начни новое испытание.',
     [['Принять испытание',()=>sendAccountAction('mentorAccept')]]);
   else if([2,5,8,11].includes(q))
    line('Испытание выполнено','Наставник готов вручить заслуженную награду.',
     [['Получить награду',()=>sendAccountAction('mentorTurnIn')]]);
   else if(q===12)line('Все испытания пройдены','Ты завершил обучение!');
   else line((QUEST_LINES[q]||[])[0]||'Испытание',
    q===1?'Долгоноги: '+state.kills+' / 3':(QUEST_LINES[q]||[])[1]||'Выполняется.');
   return;
  }
  if(camp.render(kind,body,line))return;
  if(kind==='mentor'){mentorChain.render(line);return;}
  if(kind==='loot'){
   const corpse=pendingLoot;
   if(!corpse?.corpse||!corpse.root.visible||!corpse.loot?.length){
    line('Нет добычи','Тело уже обыскано или исчезло.');
    const close=document.createElement('button');close.type='button';close.className='choice';
    close.textContent='Закрыть';close.addEventListener('click',closeWindow);body.append(close);
    return;
   }
   $('msub').textContent='ДОБЫЧА С ТЕЛА · '+corpse.name;
   const summary=document.createElement('div');summary.className='planet-loot-summary';
   const summaryLeft=document.createElement('span');
   summaryLeft.textContent='На теле: '+corpse.loot.length+' '+(corpse.loot.length===1?'предмет':'предм.');
   const summaryRight=document.createElement('span');
   summaryRight.textContent='Рюкзак: '+state.inventory.length+' / 12';
   summary.append(summaryLeft,summaryRight);body.append(summary);
   const notice=document.createElement('p');notice.className='planet-loot-notice';
   notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
   notice.textContent=pendingLootTake?'Ожидаем подтверждение сервера…':'Нажми на предмет, чтобы забрать его.';
   body.append(notice);
   const list=document.createElement('div');list.className='loot-list';
   list.setAttribute('aria-label','Предметы, оставшиеся на теле');
   corpse.loot.forEach((item,index)=>{
    const isMoney=item.id===CORPSE_COIN_ID;
    const def=ITEM_CATALOG[item.id],rarity=itemRarity(def?.rarity);
    const button=document.createElement('button');button.type='button';button.className='loot-item';
    button.dataset.rarity=rarity;
    button.dataset.money=String(isMoney);
    button.style.setProperty('--item-quality-color',QUALITY_VISUALS[rarity]?.color||'#bda67b');
    button.disabled=!!pendingLootTake;
    button.setAttribute('aria-label',isMoney?'Забрать '+item.qty+' монет':'Взять '+(def?.name||item.id)+', '+item.qty+' шт.');
    const icon=createItemIcon(document,item.id,def,'loot-item-icon');
    const copy=document.createElement('span');copy.className='loot-item-copy';
    const name=document.createElement('span');name.className='loot-item-name';
    name.textContent=isMoney?'Монеты':def?.name||item.id;
    name.style.color=QUALITY_VISUALS[rarity]?.color||'#e6d2aa';
    const sub=document.createElement('small');sub.className='loot-item-stats';
    const stats=[def?.armor?'Броня '+def.armor:null,def?.strength?'Сила +'+def.strength:null,
     def?.stamina?'Выносливость +'+def.stamina:null].filter(Boolean).join(' · ');
    sub.textContent=isMoney?'В кошелёк персонажа':stats||(def?.slot?LABEL[def.slot]+' · '+(def.quality||'Снаряжение'):
     def?.description||'Предмет для продажи');
    copy.append(name,sub);
    const count=document.createElement('span');count.className='loot-item-count';
    count.textContent=isMoney?'+'+item.qty:item.qty>1?'×'+item.qty:'';
    button.append(icon,copy,count);
    itemTooltip.bind(button,item.id);
    button.addEventListener('click',()=>takeLootFromCorpse(corpse,index));
    list.append(button);
   });
   body.append(list);
   const actions=document.createElement('div');actions.className='planet-loot-actions';
   const takeAll=document.createElement('button');takeAll.type='button';takeAll.className='choice';
   takeAll.textContent=pendingLootTake?'Получаем добычу…':'Забрать всё';
   takeAll.disabled=!!pendingLootTake;
   takeAll.addEventListener('click',()=>takeAllFromCorpse(corpse));
   const leave=document.createElement('button');leave.type='button';leave.className='choice planet-loot-leave';
   leave.textContent='Закрыть';leave.addEventListener('click',closeWindow);
   actions.append(takeAll,leave);body.append(actions);
   return;
  }
  if(kind==='menu'){
   const actions=document.createElement('div');actions.className='ngw-menu-actions';
   const item=(label,description,onClick)=>{
    const button=document.createElement('button');button.type='button';
    button.className='ngw-menu-action';
    const name=document.createElement('strong');name.textContent=label;
    const hint=document.createElement('small');hint.textContent=description;
    const arrow=document.createElement('span');arrow.textContent='›';arrow.setAttribute('aria-hidden','true');
    button.append(name,hint,arrow);button.addEventListener('click',onClick);
    actions.append(button);
   };
   item('Выбор персонажа','Вернуться к своим героям или создать нового',
    ()=>goToCharacterSelection(globalThis.sessionStorage,globalThis.location));
   item('Маунты','Коллекция ездовых животных и призыв',()=>openWindow('mounts'));
   item('Настройки','Камера, следование, графика и счётчик FPS',
    ()=>openWindow('settings'));
   body.append(actions);
  }else if(kind==='settings'){
   const soundLabel=document.createElement('label');
   soundLabel.style.cssText='display:flex;align-items:center;gap:12px;padding:12px 8px;margin:7px 0;color:#e4d6b7;cursor:pointer';
   const soundCheck=document.createElement('input');soundCheck.type='checkbox';
   soundCheck.checked=forestAmbience.enabled;
   soundCheck.style.cssText='width:19px;height:19px;accent-color:#b0aa79';
   soundCheck.addEventListener('change',()=>forestAmbience.setEnabled(soundCheck.checked));
   const soundText=document.createElement('span');
   soundText.textContent='Звуки леса · ветер и далёкие птицы';
   soundLabel.append(soundCheck,soundText);body.append(soundLabel);
   const back=document.createElement('button');back.type='button';
   back.className='ngw-settings-back';
   back.textContent='‹ К меню';
   back.addEventListener('click',()=>openWindow('menu'));
   body.append(back);
  }else if(kind==='bag'){
    // Periodic HUD and server inventory updates rebuild this panel. Keep the
    // inspected item selected, and preserve scroll position across redraws.
    const bagScroll=previousBagScroll;
    const summary=document.createElement('div');summary.className='inventory-summary';
    const free=document.createElement('span');free.className='wow-bag-free';
    free.textContent='Свободно: '+Math.max(0,12-state.inventory.length)+' / 12';
    const money=document.createElement('span');money.className='wow-money';money.title='Монеты';
    paintBagMoney(money);summary.append(free,money);
    const grid=document.createElement('div');grid.className='inventory-grid';
    const card=document.createElement('section');card.className='inventory-card';
    const heading=document.createElement('strong');heading.className='inventory-item-title';heading.hidden=true;
    const detail=document.createElement('div');detail.className='inventory-detail';
    const actions=document.createElement('div');actions.className='inventory-actions';actions.hidden=true;
    card.append(heading,detail,actions);
    detail.textContent='Нажми на предмет, чтобы узнать подробности.';
    const dropHelp=document.createElement('small');
    dropHelp.className='ngw-bag-discard-help';
    dropHelp.textContent=playerTrade.active?
     'Перетащи предмет в окно обмена.':
     'Удержи и перетащи за край, чтобы выбросить.';
    for(let i=0;i<12;i++){
      const item=state.inventory[i],def=item&&ITEM_CATALOG[item.id];
      const cell=document.createElement('button');cell.type='button';
      cell.className='inventory-slot'+(item?' occupied':' empty');
      if(def){cell.classList.add('rarity-'+itemRarity(def.rarity));
       cell.style.setProperty('--item-quality-color',QUALITY_VISUALS[itemRarity(def.rarity)].color);}
      cell.setAttribute('aria-label',item?(def?.name||'Лечебный настой'):'Пустая ячейка '+(i+1));
      if(item){
        cell.setAttribute('aria-pressed','false');
        const icon=createItemIcon(document,item.id,def,'slot-icon');
        const qty=document.createElement('span');qty.className='slot-count';qty.textContent=item.qty>1?item.qty:'';
        cell.append(icon,qty);
        if(authenticatedProfile){
         cell.draggable=playerTrade.active;
         cell.addEventListener('pointerdown',()=>{cell.draggable=playerTrade.active;});
         cell.addEventListener('dragstart',event=>{
          if(!playerTrade.active){event.preventDefault?.();return;}
          const physical=serverBagSlot(i);
          if(physical<0||!event.dataTransfer){event.preventDefault?.();return;}
          event.dataTransfer.setData(TRADE_BAG_MIME,String(physical));
          event.dataTransfer.effectAllowed='copy';
         });
        }
        itemTooltip.bind(cell,item.id);
        let inputType='mouse';
        cell.addEventListener('pointerdown',event=>{inputType=event.pointerType||'mouse';});
        cell.addEventListener('contextmenu',event=>{
         event.preventDefault();
         // A long press still belongs to touch dragging/discard confirmation.
         if(event.pointerType==='touch'||inputType==='touch'||event.button!==2)return;
         itemTooltip.hide();
         const current=state.inventory[i];
         if(!current||current.id!==item.id||current.qty!==item.qty)return;
         if(def?.slot){
          const comparison=compareEquipment(item.id,state.level,state.equipment);
          if(!comparison.requirementsMet){msg(comparison.requirementMessage);return;}
          equip(item.id);
         }else if(item.id==='healingPotion')castAction('healingPotion',{fromBag:true});
         else if(authenticatedProfile&&foodForItem(item.id))cookingAction(foodForItem(item.id).eat);
        });
        attachBagDiscardDrag(cell,{document,panel:$('panel'),
         canDiscard:()=>!playerTrade.active,
         item:{id:item.id,qty:item.qty,name:def?.name||'Предмет'},
         onDiscard:()=>{
          if(pendingBagDiscard)return msg('Предыдущее удаление ещё сохраняется');
          // Check both the currently displayed position and the physical
          // server slot before showing the irreversible confirmation.
          const current=state.inventory[i];
          const physicalSlot=authenticatedProfile?serverBagSlot(i):i;
          const physical=authenticatedProfile?serverBagSlots[physicalSlot]:current;
          if(!current||current.id!==item.id||current.qty!==item.qty||
             !physical||physical.id!==item.id||physical.qty!==item.qty){
           msg('Ячейка изменилась — выбери предмет заново');return;
          }
          const name=def?.name||item.id;
          if(!window.confirm('Удалить '+name+(item.qty>1?' ×'+item.qty:'')+
            ' из рюкзака?\nВосстановить удалённый предмет нельзя.'))return;
          if(authenticatedProfile){
           if(!isOnline())return msg('Нет связи с сервером — удаление отменено');
           pendingBagDiscard=true;
           const accepted=sendAccountAction('inventoryDiscard',{
            bagSlot:physicalSlot,itemId:item.id,qty:item.qty,requestId:crypto.randomUUID()
           });
           if(accepted===false)pendingBagDiscard=false;
          }else{
           state.inventory.splice(i,1);
           selectedBagSlot=-1;selectedBagItemId=null;bagRenderSnapshot=null;
           persist();renderModal();draw();msg('Удалено: '+name);
          }
         }});
        cell.addEventListener('click',()=>{
          selectedBagSlot=i;selectedBagItemId=item.id;
          detail.replaceChildren();detail.scrollTop=0;
          actions.replaceChildren();
          heading.hidden=false;heading.textContent=def?.name||'Лечебный настой';
          heading.style.color=def?QUALITY_VISUALS[itemRarity(def.rarity)].color:'';
          const description=document.createElement('p');description.textContent=def?.description||'Восстанавливает здоровье';
          if(def?.slot){
           const comparison=compareEquipment(item.id,state.level,state.equipment);
           const stats=document.createElement('div');stats.className='ngw-item-stats';
           for(const stat of itemStatRows(item.id)){
            const row=document.createElement('div');row.className='ngw-item-stat';
            row.textContent=stat.label+': '+stat.value;
            stats.append(row);
           }
           if(stats.children.length)detail.append(stats);
           const box=document.createElement('div');
           box.className='ngw-gear-compare '+comparison.overall;
           const changes=formatBagEquipmentChanges(comparison);
           if(changes.length){
            for(const change of changes){
             const row=document.createElement('div');row.className='ngw-compare-row '+change.trend;
             row.textContent=change.text;
             box.append(row);
            }
           }else{
            const note=document.createElement('p');note.textContent='Без изменений';
            box.append(note);
           }
           if(!comparison.requirementsMet){
            const levelNote=document.createElement('div');levelNote.className='ngw-compare-level';
            levelNote.textContent=comparison.requirementMessage;
            box.append(levelNote);
           }
           detail.append(box);
          }
          detail.append(description);
          const food=foodForItem(item.id);
          const commands=[...(authenticatedProfile&&food?
            [['Съесть',()=>cookingAction(food.eat)]]:[]),...(def?.slot?[['Надеть',()=>equip(item.id)]]:[]),
            ...(authenticatedProfile?[]:[['🗑 Удалить',()=>{takeItem(item.id,1);draw();}]])];
          for(const [label,action] of commands){
            const b=document.createElement('button');b.type='button';b.className='choice';b.textContent=label;
            if(label==='Надеть')b.disabled=!compareEquipment(item.id,state.level,state.equipment).requirementsMet;
            b.addEventListener('click',action);actions.append(b);
          }
          actions.hidden=!commands.length;
          for(const el of grid.children){
           if(!el.classList.contains('active'))continue;
           el.classList.remove('active');el.setAttribute('aria-pressed','false');
          }
          cell.classList.add('active');cell.setAttribute('aria-pressed','true');
        });
      }else{const dot=document.createElement('span');dot.className='slot-empty-mark';dot.textContent='·';cell.append(dot);}
      grid.append(cell);
    }
    body.append(summary,grid,card,dropHelp);
    const selected=state.inventory[selectedBagSlot];
    if(selected&&selected.id===selectedBagItemId){
     grid.children[selectedBagSlot]?.click();
     detail.scrollTop=bagScroll;
    }else{selectedBagSlot=-1;selectedBagItemId=null;}
  }else if(kind==='character'){
    renderCharacterSheet({
     document,body,profile:authenticatedProfile,state,stats:stats(),items:ITEM_CATALOG,
     labels:LABEL,qualities:QUALITY_VISUALS,xpRequired,pretty,preview:characterPreview,
     reuse:characterReuse,selectedSlot:selectedEquipmentSlot,
     onSelectSlot:slot=>{selectedEquipmentSlot=slot},
     onOpenBag:()=>openWindow('bag'),
     onTuneWeapon:()=>openWindow('battlefuryTuner'),
     onUnequip:(slot,def)=>{
      if(!def)return msg('Пустой слот. Надеть предмет можно из рюкзака.');
      if(authenticatedProfile){
       const bagSlot=serverBagSlots.findIndex(row=>!row);
       if(bagSlot<0)return msg('В рюкзаке нет места');
       sendAccountAction('unequip',{equipmentSlot:slot,bagSlot});return;
      }
      const result=unequipToBag(state,slot,inCombat());
      if(!result.ok)return msg(result.error);
      finishEquipmentChange(slot);
     }
    });
    const mountsButton=document.createElement('button');
    mountsButton.type='button';mountsButton.className='choice ngw-open-mounts';
    mountsButton.textContent='Ездовые животные · коллекция';
    mountsButton.addEventListener('click',()=>openWindow('mounts'));
    body.append(mountsButton);
    body.scrollTop=characterScroll;
  }else if(kind==='quests'){
   const entries=mentorJournalRows(state).map(item=>({...item,routeId:'mentor',region:'Начальные земли',npc:'Наставник Каменный Рог'}));
   if(authenticatedProfile){
    const fish=state.fishing,qFish=FISHING_GUIDE_QUEST;
    entries.push({id:'first-bite',status:fish?.stage===2?'completed':fish?.stage===1?'current':'available',
     title:qFish.title,region:'Озеро Нараче',level:1,npc:FISHING_GUIDE.name,
     description:'Тихий Камыш учит рыбачить на берегу озера. Возьми ивовую удочку и дождись настоящей поклёвки.',
     objective:'Поймать и принести двух нарачских окуней',
     progress:fish?.stage===2?'Сдано':fish?.stage===1?(fish.questFish+' / '+qFish.count):'Доступно у Тихого Камыша',
     reward:qFish.xp+' опыта · '+qFish.gold+' монеты'});
    const ex=expeditionJournal(state.expedition,state.level);
    if(ex.status!=='locked')entries.push({...ex,id:'expedition',
      reward:EXPEDITION_REWARD.xp+' опыта · '+EXPEDITION_REWARD.gold+' монет',
      region:'Шепчущий лес',level:EXPEDITION_LEVEL,description:'За холмами начинается Шепчущий лес. Следопыт Дальний Ветер ждёт помощи в разведке новых земель.',
      npc:ex.status==='available'?'Наставник Каменный Рог':'Следопыт Дальний Ветер'});
    if(northScoutAvailable()||state.northScout?.stage>0){
     const step=northScoutObjective(state.northScout),stage=state.northScout?.stage;
     entries.push({id:NORTH_SCOUT_ID,title:NORTH_SCOUT_NAME,region:'Шепчущий лес',level:NORTH_SCOUT_LEVEL,
      npc:'Следопыт Дальний Ветер',status:stage===4?'completed':stage===0?'available':'current',
      description:'За лагерем разведчиков две дороги ведут к полевому складу.',
      objective:step.title,progress:step.text,reward:NORTH_SCOUT_REWARD.xp+' опыта · '+NORTH_SCOUT_REWARD.gold+' монет'});
    }
    const watch=highWatchObjective(state),watchStage=state.highWatch?.stage??0;
    if(watch)entries.push({id:HIGH_WATCH_ID,title:HIGH_WATCH_NAME,region:'Шепчущий лес',level:HIGH_WATCH_LEVEL,
     npc:HIGH_WATCH_SCOUT,status:watchStage===3?'completed':watchStage===0?'available':'current',
     description:'Иней ждёт у полевого склада за Оленьим ключом. Проведи его через ветровал до нового лесного укрытия.',
     objective:watch.title,progress:watchStage===3?'Сдано':watchStage===0?'Начать у склада':'Держись рядом с разведчиком',
     reward:HIGH_WATCH_REWARD.xp+' опыта · '+HIGH_WATCH_REWARD.gold+' монеты'});
    const forestJournal=forestHuntJournal(state.forestHunt,state);
    if(forestJournal.status!=='locked')entries.push({...forestJournal,
      reward:FOREST_HUNT_REWARD.xp+' опыта · '+FOREST_HUNT_REWARD.gold+' монеты',
      region:'Шепчущий лес',level:5,description:'Волки угрожают лесной стоянке. Помоги следопыту защитить лагерь и изучить следы стаи.',
      npc:'Следопыт Дальний Ветер'});
    const supperJournal=scoutSupperJournal(state,state.inventory);
    if(supperJournal.status!=='locked')entries.push(supperJournal);
    const cacheJournal=forestCacheJournal(state);
    if(cacheJournal.status!=='locked')entries.push(cacheJournal);
    const mountJournal=mountQuestJournal(state.mountQuest,state);
    if(mountJournal.status!=='locked')entries.push({...mountJournal,region:'Шепчущий лес',level:10,description:'Следопыт Дальний Ветер поможет заслужить доверие лесного волка. Изучи следы и вернись к нему.',npc:'Следопыт Дальний Ветер'});
    const q=state.banditQuest||{stage:0,kills:0};
    entries.push({id:'bandit-trail',
     status:q.stage===0?(state.level>=BANDIT_QUEST_MIN_LEVEL?'available':'locked'):q.stage===3?'completed':'current',
     title:'1/3 · Разведка лагеря разбойников',region:'Пыльная тропа',level:BANDIT_QUEST_MIN_LEVEL,description:'Следопыт Медная Стрела просит разведать западный лагерь и ослабить разбойников.',objective:'Найти западный лагерь и победить 3 разбойников',
     progress:q.stage===3?'Сдано':q.stage===2?'Готово к сдаче':q.kills+' / '+BANDIT_QUEST_KILLS,
     reward:'85 опыта · 18 монет',npc:'Следопыт Медная Стрела'});
    if(q.stage===3){
     const weaponStage=weaponsStage(),collected=itemCount(BANDIT_WEAPON_ITEM);
     entries.push({id:'bandit-weapons',
      status:weaponStage===0?'available':weaponStage===2?'completed':'current',
      title:'2/3 · Оружие разбойников',region:'Пыльная тропа',level:BANDIT_QUEST_MIN_LEVEL,description:'В лагере остались кинжалы разбойников. Собери оружие и доставь его следопыту Медной Стреле.',objective:'Собрать 3 кинжала с земли у лагеря',
      progress:weaponStage===2?'Сдано':weaponStage===0?'Доступно у следопыта':
       collected>=BANDIT_WEAPON_REQUIRED?'Готово к сдаче':collected+' / '+BANDIT_WEAPON_REQUIRED,
      reward:'90 опыта · 20 монет',npc:'Следопыт Медная Стрела'});
     if(weaponStage===2){
      const chief=state.banditChiefQuest||{stage:0};
      entries.push({id:'bandit-chief',
       status:chief.stage===0?(state.level>=4?'available':'locked'):chief.stage===3?'completed':'current',
       title:'3/3 · Главарь Пыльной тропы',region:'Пыльная тропа',level:4,description:'За разгромленным лагерем скрывается главарь разбойников. Отыщи его отдельную стоянку и положи конец набегам.',objective:'Победить главаря у отдельной стоянки',
       progress:chief.stage===3?'Сдано':chief.stage===2?'Готово к сдаче':chief.stage===1?'0 / 1':'Не принято',
       reward:'180 опыта · 35 монет',npc:'Следопыт Медная Стрела'});
     }
    }
   }
   for(let i=1;i<=3;i++){
    const quest=GATHER_QUESTS[i],stage=state.gatherStage;
    const status=stage>i?'completed':stage===i?(state.gatherAvailable?'available':'current'):i===1&&stage===0?'available':null;
    if(!status)continue;
    const count=status==='completed'?quest.count:state.inventory.filter(entry=>entry?.id===quest.item).reduce((sum,entry)=>sum+entry.qty,0);
    entries.push({id:'gather-'+i,status,title:quest.title,region:'Начальные земли',
     description:quest.hint,
     objective:'Собрать '+quest.count+' шт.: '+(ITEM_CATALOG[quest.item]?.name||quest.item),
     progress:status==='completed'?'Сдано травнице':status==='available'?'Доступно у травницы':'Собрано '+count+' / '+quest.count,
     reward:quest.gold+' монет · '+quest.xp+' опыта',npc:'Травница Тихая Заря'});
   }
   for(const entry of entries){
    const routeId=entry.routeId||String(entry.id);
    entry.trackable=entry.status==='current'&&isAcceptedQuest(routeId,state)&&
     !!questWaypoint(routeId,state,state.inventory,player());
    entry.ready=entry.status==='current'&&!!questProgressSummary(routeId,state,state.inventory)?.complete;
    if(entry.status==='locked')entry.progress=entry.id==='bandit-chief'?
     'Для финального задания требуется 4-й уровень и сдача трёх кинжалов.':
     'Откроется на '+entry.level+'-м уровне у '+entry.npc+'.';
   }
   questJournal.render(body,{entries,tab:journalTab,trackedIds:questTracking.trackedIds});
  }else if(kind==='merchant'){
   line('Борун Крепкая Ладонь','Твои монеты: '+pretty(state.gold));
   const tabs=document.createElement('div');tabs.className='planet-journal-tabs';
   for(const [tab,label] of [['buy','Купить'],['sell','Продать'],['buyback','Выкупить обратно']]){
    const button=document.createElement('button');button.type='button';
    button.className='choice'+(merchantTab===tab?' is-selected':'');
    button.textContent=label;button.addEventListener('click',()=>{merchantTab=tab;renderModal();});
    tabs.append(button);
   }
   body.append(tabs);
   if(merchantTab==='buy'){
    for(const id of MERCHANT_STOCK){
     const item=ITEM_CATALOG[id];if(!item?.buy)continue;
     line((item.icon||'📦')+' '+item.name,item.buy+' монет · '+LABEL[item.slot],
      [['Купить',()=>{
       if(authenticatedProfile)return sendAccountAction('merchantBuy',{itemId:id,qty:1});
       if(state.gold<item.buy)return msg('Недостаточно монет');
       if(!addItem(id))return msg('Сумка заполнена');
       state.gold-=item.buy;persist();renderModal();draw();msg('Куплено: '+item.name);
      }]]);
    }
   }else if(merchantTab==='sell'){
    let available=0;
    state.inventory.forEach((row,index)=>{
     const item=ITEM_CATALOG[row.id];if(!item?.sell||item.quest)return;
     available++;
     line((item.icon||'📦')+' '+item.name+(row.qty>1?' ×'+row.qty:''),
      'Продажа всего слота · '+(item.sell*row.qty)+' монет',
      [['Продать',()=>{
       if(authenticatedProfile)return sendAccountAction('merchantSell',{
        bagSlot:serverBagSlot(index),qty:row.qty});
       const result=sellInventorySlot(state,index);
       if(!result.ok)return msg('Этот предмет нельзя продать');
       persist();renderModal();draw();msg('Продано: '+item.name);
      }]]);
    });
    if(!available)line('Нет предметов на продажу','Квестовые вещи нельзя продавать.');
   }else{
    if(authenticatedProfile){line('Выкуп недоступен','Серверная история продаж появится позже.');return;}
    if(!state.buyback.length)line('Выкуп пуст','Недавно проданные предметы появятся здесь.');
    state.buyback.forEach((row,index)=>{
     const item=ITEM_CATALOG[row.id];
     line((item?.icon||'📦')+' '+(item?.name||row.id)+(row.qty>1?' ×'+row.qty:''),
      row.price+' монет · цена последней продажи',
      [['Выкупить',()=>{
       const result=buyBackFromMerchant(state,index);
       if(!result.ok)return msg(result.reason==='gold'?'Недостаточно монет':
        result.reason==='full'?'Рюкзак заполнен':'Предмет недоступен');
       persist();renderModal();draw();msg('Возвращено: '+(item?.name||row.id));
      }]]);
    });
   }

  }
 }
 // A non-modal popover anchored immediately above the actual action bar.
 // It leaves all eight drop targets visible and usable on iPhone and PC.
 function placeSpellbook(){
  if(spellbook.hidden)return;
  const rect=hotbar.getBoundingClientRect();
  const vw=document.documentElement.clientWidth||globalThis.window?.innerWidth||844;
  const vh=document.documentElement.clientHeight||globalThis.window?.innerHeight||390;
  const width=Math.min(590,Math.max(220,vw-16));
  const left=Math.max(8,Math.min(vw-width-8,rect.left+(rect.width-width)/2));
  const height=Math.max(104,Math.min(440,rect.top-12));
  spellbook.style.width=width+'px';
  spellbook.style.left=left+'px';
  spellbook.style.bottom=Math.max(0,vh-rect.top+8)+'px';
  spellbook.style.maxHeight=height+'px';
 }
 function closeSpellbook(){
  spellbook.hidden=true;
  $('spellbookButton')?.setAttribute('aria-expanded','false');
  hotbar.classList.remove('ngw-hotbar-editing');
 }
 function setHotbarEntry(slot,entry){
  if(!Number.isInteger(slot)||slot<0||slot>=8)return;
  if(authenticatedProfile){
   if(!isOnline()){msg('Сервер недоступен — назначение не сохранено');return;}
   if(!sendAccountAction('hotbarSet',{slot,entry}))return;
   // Keep the book and its existing drag sources mounted while the server
   // persists the assignment; the server reply redraws only the hotbar.
   msg('Сохраняем ячейку '+(slot+1)+'…',1.2);
   return;
  }
  state.hotbar=assignHotbarSlot(state.hotbar,slot,entry,classId,state.level);
  // Refresh destination slots and their trash drag handlers, not the popover.
  // Users can assign, replace and remove multiple actions without reopening it.
  persist();draw();
  msg(entry?'Назначено в ячейку '+(slot+1):'Ячейка '+(slot+1)+' очищена');
 }
 function renderSpellbook(){
  const list=$('spellbookAbilities');list.replaceChildren();
  const abilities=availableHotbarActions(classId,state.level);
  const tabs=$('spellbookTabs');tabs.replaceChildren();
  for(const [id,label] of [['class',getClassDefinition(classId).name],['general','Общие']]){
   const tab=document.createElement('button');tab.type='button';tab.className='wow-tab';
   tab.textContent=label;tab.dataset.spellbookTab=id;tab.id='spellbook-tab-'+id;tab.setAttribute('role','tab');
   tab.tabIndex=spellbookTab===id?0:-1;
   tab.setAttribute('aria-selected',String(spellbookTab===id));tab.setAttribute('aria-controls','spellbookAbilities');
   tab.addEventListener('click',()=>{spellbookTab=id;renderSpellbook();
    [...tabs.children].find(node=>node.dataset.spellbookTab===id)?.focus?.();});
   tab.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    event.preventDefault();
    spellbookTab=event.key==='Home'?'class':event.key==='End'?'general':id==='class'?'general':'class';
    renderSpellbook();[...tabs.children].find(node=>node.dataset.spellbookTab===spellbookTab)?.focus?.();
   });
   tabs.append(tab);
  }
  const heading=$('spellbookPageHeading');heading.replaceChildren();
  const sectionName=document.createElement('span');
  sectionName.textContent=spellbookTab==='general'?'Общие навыки':getClassDefinition(classId).name;
  const pageNumber=document.createElement('small');
  pageNumber.textContent='Уровень '+state.level+' · '+(spellbookTab==='general'?'2 / 2':'1 / 2');
  heading.append(sectionName,pageNumber);
  list.setAttribute('aria-label',sectionName.textContent);
  list.setAttribute('aria-labelledby','spellbook-tab-'+spellbookTab);
  const future=Object.values(ABILITY_DEFINITIONS).filter(def=>def.classId===classId&&def.level>state.level)
   .map(def=>({...def,kind:'ability',locked:true}));
  const entries=spellbookTab==='general'?abilities.items:[...abilities.abilities,...future];
  for(const info of entries){
   const definition=getAbilityDefinition(info.id);
   const tile=document.createElement('button');tile.type='button';
   tile.className='ngw-spell-drag-entry'+(info.locked?' is-locked':'');tile.dataset.abilityId=info.id;
   tile.disabled=!!info.locked;
   tile.setAttribute('aria-label',info.name+(info.locked?'. Требуется '+info.level+' уровень':'. Удерживайте и перетащите на ячейку 1–8. С клавиатуры: Alt и номер ячейки'));
   tile.title=(info.description||definition?.description||'')+(info.locked?'\nТребуется '+info.level+' уровень':'');
   const icon=document.createElement('span');icon.className='ngw-spell-drag-icon';
   if(HOTBAR_ART[info.id])icon.innerHTML=HOTBAR_ART[info.id];
   else icon.textContent=ICON[info.id]||'✦';
   const content=document.createElement('span');content.className='ngw-spell-drag-content';
   const name=document.createElement('strong');name.textContent=info.name;
   const detail=document.createElement('small');detail.textContent=
    info.kind==='item'?'Расходуемый предмет':info.resourceCost?info.resourceCost+' '+(classId==='hunter'?'маны':'ярости'):'Без затрат';
   const status=document.createElement('span');status.className='wow-spell-status';
   status.textContent=info.locked?'Уровень '+info.level:info.kind==='item'?'В рюкзаке: '+itemCount(info.id):'Изучено';
   content.append(name,detail,status);tile.append(icon,content);
   if(info.locked){list.append(tile);continue;}
   // A tap is informational only: no automatic assignment to a free slot.
   tile.addEventListener('click',()=>msg('Удерживай способность и перетащи на ячейку 1–8'));
   tile.addEventListener('keydown',event=>{
    if(!event.altKey||event.ctrlKey||event.metaKey||!(/^[1-8]$/).test(event.key))return;
    event.preventDefault();setHotbarEntry(Number(event.key)-1,{kind:info.kind,id:info.id});
   });
   attachAbilityDrag(tile,{document,hotbar,entry:info,
    onDrop:(slot,value)=>setHotbarEntry(slot,{kind:value.kind,id:value.id})});
   list.append(tile);
  }
  placeSpellbook();
 }
 function toggleSpellbook(){
  if(!modal.hidden)return;
  if(!spellbook.hidden){closeSpellbook();return;}
  spellbook.hidden=false;hotbar.classList.add('ngw-hotbar-editing');
  $('spellbookButton').setAttribute('aria-expanded','true');
  renderSpellbook();
  // Attach trash drags after the book is opened; normal hotbar clicks stay inert.
  draw();
 }
 bind($('spellbookClose'),'click',closeSpellbook);
 // The book also includes a trash drop zone for removing an existing entry.
 // Drag a hotbar action onto it to clear that slot without old selection menus.
 function attachClearDrag(button,slot,entry){
  if(!entry)return;
  attachAbilityDrag(button,{document,hotbar,entry:{...entry,name:actionDefinition(entry,classId,state.level)?.name||entry.id},
   trash:$('spellbookTrash'),onDrop:()=>{},onDiscard:()=>setHotbarEntry(slot,null)});
 }
 document.addEventListener('pointerdown',event=>{
  if(spellbook.hidden||spellbook.contains(event.target)||hotbar.contains(event.target)||
   $('spellbookButton').contains(event.target))return;
  closeSpellbook();
 },true);
 globalThis.window?.addEventListener('resize',placeSpellbook);
 globalThis.window?.addEventListener('orientationchange',placeSpellbook);

 const actions=[
  ['targetNext',()=>targetNearest(1)],['interact',interact],
  ['bag',()=>openWindow('bag')],['character',()=>openWindow('character')],
  ['mountCollectionOpen',()=>openWindow('mounts')],
  ['professionsOpen',()=>openWindow('professions')],
  ['journal',()=>openWindow('quests')],['questJournalOpen',()=>openWindow('quests')],
  ['untrackQuest',()=>{setTrackedQuest(null);draw(false);} ],
  ['spellbookButton',toggleSpellbook],
  ['pause',()=>openWindow('menu')],
  ['partyOpen',()=>openWindow('party')],
  ['targetClear',()=>{targetEntity(null);autoplay=false;draw()}],
  ['allyClear',()=>{selectedAllyId=null;draw()}],
  ['allyInvite',inviteSelectedAlly],
  ['allyActions',()=>{if(selectedAllyId)partyInterface.openMenu(selectedAllyId,$('allyActions'));}],
  ['dummyReset',()=>{dummy.trainingStats=createTrainingStats();draw();}]
 ];
 for(const [id,fn] of actions){const node=$(id);if(node)bind(node,'click',fn);}
 bind($('modalClose'),'click',closeWindow);
 // Prevent actions retained by a late resize/frame or interrupted move from
 // dispatching once the effective NPC range has been left.
 $('mbody').addEventListener('click',event=>{
  if(modal.hidden||!isQuestSpeaker(modal.dataset.kind)||!event.target?.closest?.('button'))return;
  if(isQuestSpeakerInReach(dockSpeaker,modal.dataset.kind,distance))return;
  event.preventDefault();event.stopImmediatePropagation();closeWindow();draw(false);
 },true);
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented)return;
  if(e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/i.test(e.target?.tagName||''))return;
  const key=String(e.key||'').toLowerCase();
  if(key==='escape'&&!spellbook.hidden){closeSpellbook();e.preventDefault();return;}
  if(key==='escape'&&!modal.hidden){closeWindow();e.preventDefault();return;}
  const panel=interfaceShortcut(e);
  if(panel==='spellbook'&&(modal.hidden||modal.dataset.kind==='bag')){
   if(!modal.hidden)closeWindow();toggleSpellbook();e.preventDefault();return;
  }
  if(panel&&(!modal.hidden&&modal.dataset.kind===panel)){
   closeWindow();e.preventDefault();return;
  }
  if(!worldAvailable())return;
  if(panel){openWindow(panel);e.preventDefault();return;}
  if(!modal.hidden&&modal.contains(e.target))return;
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(key==='tab'){if(!e.repeat)targetNearest(e.shiftKey?-1:1);e.preventDefault();}
  if(key==='e'){interact();e.preventDefault();}
 });
 // Tap actors by their actual Three.js shapes; ordinary terrain taps clear selection.
 const picker=new THREE.Raycaster(),startPointer=new Map();
 canvas.addEventListener('pointerdown',e=>{startPointer.set(e.pointerId,{x:e.clientX,y:e.clientY});});
 canvas.addEventListener('pointercancel',e=>startPointer.delete(e.pointerId));
 canvas.addEventListener('pointerup',e=>{
  const start=startPointer.get(e.pointerId);startPointer.delete(e.pointerId);
  if(!worldAvailable()||!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>14)return;
  const rect=canvas.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width*2-1,y=-((e.clientY-rect.top)/rect.height*2-1);
  picker.setFromCamera(new THREE.Vector2(x,y),camera);
  const visible=entities.filter(o=>o.root.visible&&!(o.kind==='mob'&&o.dead&&!o.corpse));
  const roots=visible.map(o=>o.root);
  const intersects=picker.intersectObjects(roots,true);
  const entityHit=intersects.find(v=>v.distance<100);
  const hit=entityHit?.object;
  const selected=hit?visible.find(o=>{let p=hit;while(p){if(p===o.root)return true;p=p.parent;}return false;}):null;
  const allyHit=multiplayer?.pickPlayer?.(picker,100);
  if(allyHit?.peer&&(!entityHit||allyHit.distance<entityHit.distance)){
   selectAlly(allyHit.peer.id);return;
  }
  if(selected?.kind==='mob'&&selected.corpse){
   if(distance(selected)<=CORPSE_LOOT_RANGE)showCorpseLoot(selected);
   return;
  }
  targetEntity(selected||null);
 });
 function resetWorldTransforms(){for(const e of entities){setModelAt(e);e.deathAnimation?.refresh();}mentorWorld.rebuild();targetRing.invalidate();stompEffect.invalidate();updateSelection();draw();}
 function canMoveTo(x,z){
  // Friendly NPCs are interaction targets, not physical colliders in the
  // main NexGame. Use the shared geometry for houses, furniture and nature.
  return canWalkCamp(x,z);
 }
 function cancelAutoApproach(){approach=null;}
 function getApproachTarget(){
  if(!worldAvailable()||camp.casting||state.hp<=0||timeline.stompProgress>=0)return null;
  if(approach&&(!isLivingHostile(approach.target)||target!==approach.target||distance(approach.target)>APPROACH_RANGE))approach=null;
  // Auto Shot is a ranged stance: never drive a hunter into melee with the bow.
  // A manually selected ranged ability may still close only to its own range.
  if(classId==='hunter'&&!approach)return null;
  const enemy=approach?.target||(autoplay?target:null);
  if(!isLivingHostile(enemy))return null;
  const d=distance(enemy),stopRange=approach?
   Math.max(MELEE_RANGE,getAbilityDefinition(approach.abilityId)?.range||MELEE_RANGE):3.25;
  return d>stopRange&&d<=APPROACH_RANGE?enemy:null;
 }
 function stopAutoApproach(){
  if(autoplay||approach){autoplay=false;approach=null;msg('Путь к цели перекрыт');draw();}
 }
 function update(dt){
  clock+=dt;
  if(smokehouseJob&&announcedSmokehouseAt!==smokehouseJob.readyAt&&currentSmokehouseView().phase==='ready'&&
     isOnline()&&modal.hidden&&getRadius()===261&&!inCombat()){
   announcedSmokehouseAt=smokehouseJob.readyAt;
   msg('Копчёный окунь готов. Коптильня отмечена на миникарте.');
  }
  updateHighWatch(dt);
  paintNorthSignal();
  if(dockSpeaker&&(state.hp<=0||!isQuestSpeakerInReach(dockSpeaker,modal.dataset.kind,distance))){
   closeWindow();draw(false);
  }
  itemTooltip.refresh();
  partyInterface.tick();
  if(forestAmbience.enabled){
   const normal=playerNormal();
   forestAmbience.update(clock,
    forestMoodAt(Math.atan2(normal.x,normal.z),Math.asin(clamp(normal.y,-1,1))),document.hidden);
  }
  updateServerGatherCast();
  characterPreview.tick(dt);
  hunterProjectiles.update(dt);
  // Recover a mobile connection that stopped responding after a loot request.
  if(pendingLootTake&&(!isOnline()||Date.now()-pendingLootTake.at>8500)){
   pendingLootTake=null;
   if(!modal.hidden&&modal.dataset.kind==='loot'){
    renderModal();
    lootNotice('Ответ сервера задержался. Проверь соединение и попробуй снова.');
   }
  }
  gathering.updateChestMotion(dt);
  if(isOnline()&&distance(gathering.chest)<12&&clock>=nextChestStatusCheck){
   // A lost/too-early proximity response must not leave the label at —/18
   // until the player opens the chest. Retry faster until a count is known.
   if(multiplayer.requestChestStatus())
    nextChestStatusCheck=clock+(knownChestUsed===null?1.5:8);
  }
  if(!isOnline()){
   knownChestUsed=null;lastChestRevision=-1;nextChestStatusCheck=-1;
  }
  paintChestLabel();
  blockRemaining=Math.max(0,blockRemaining-dt);
  // Never convert unconfirmed online swings into local damage on disconnect.
  if(authenticatedProfile&&!isOnline())timeline.clear();
  if(bowAttack&&!bowShotValid(bowAttack))cancelBowShot();
  const impact=authenticatedProfile&&!isOnline()?null:timeline.update(dt);
  if(impact?.skill==='thunderStomp'){
   stompEffect.trigger(playerNormal());
   if(isOnline())multiplayer.sendAttack('thunderStomp');
   let hits=0;
   for(const enemy of [...mobs,dummy])if(isLivingHostile(enemy)&&distance(enemy)<4.5){
    if(enemy.kind==='mob'&&!isOnline())enemy.stun=2.5;
    if(enemy.kind==='dummy'||!isOnline())harm(enemy,6,impact.skill);
    hits++;
   }
   msg('Громовая поступь: '+hits+' целей');
  }else if(impact?.visualOnly){
   // Cosmetic follow-through only: the authoritative charge strike has landed.
  }else if(impact&&getAbilityDefinition(impact.skill)?.classId==='hunter'){
   const shot=bowAttack;bowAttack=null;
   if(shot&&shot.abilityId===impact.skill&&shot.target===impact.target&&bowShotValid(shot)){
    pendingBowRelease={...shot,point:arrowTarget(shot.target)};
    if(isOnline()&&shot.target.kind==='mob')multiplayer.sendAttack(impact.skill,shot.target.id);
    else harm(shot.target,rollHunterDamage(state.level,impact.skill),impact.skill);
   }
  }else if(impact&&isLivingHostile(impact.target)&&distance(impact.target)<=(getAbilityDefinition(impact.skill)?.range||MELEE_RANGE)){
   if(facesTarget(impact.target)){
    const bonus=impact.skill==='heavyStrike'?(getAbilityDefinition(impact.skill).damageBonus||0):0;
    if(isOnline()&&impact.target.kind==='mob')multiplayer.sendAttack(impact.skill,impact.target.id);
    else harm(impact.target,classId==='hunter'?rollHunterDamage(state.level,impact.skill):rollMeleeDamage(stats(),bonus),impact.skill);
   }else if(impact.skill!=='autoAttack')msg('Цель не перед вами',1.1);
  }
  if(!toast.hidden&&clock>messageUntil){toast.classList.remove('show');toast.hidden=true;}
  tickAbilityRuntime(runtime,dt);
  // Original NexGame regenerates +3 HP/s and loses 5 rage/s after five
  // seconds of peace. This local test does not depend on network snapshots.
  if(inCombat()){lastCombatAt=clock;bowCombatUntil=clock+BOW_COMBAT_HOLD_SECONDS;}
  else if(!authenticatedProfile&&clock-lastCombatAt>5){
   const hpBefore=state.hp,rageBefore=state.resource;
   state.hp=Math.min(stats().maxHp,state.hp+3*dt);
   if(state.resource>0)state.resource=changeResource(state.resource,-WARRIOR_RAGE_DECAY*dt,'warrior');
   if((state.hp!==hpBefore||state.resource!==rageBefore)&&Math.floor(clock/2)!==Math.floor((clock-dt)/2))persist();
  }
  camp.update(dt);
  banditWeapons.update(clock,weaponsAvailable,distance);
  // The original inhabitants have subtle idle breathing instead of frozen T-poses.
  for(let i=0;i<citizens.length;i++){
   animateSphericalTauren(citizens[i].actor,{dt,time:clock+i*1.47,walk:0,phase:0});
  }
  mentorWorld.update(state,clock);
  if(state.quest===7&&distance(mentorWorld.scout)<5.5){
   if(authenticatedProfile){
    if(isOnline()&&(!lastServerScoutRequest||Date.now()-lastServerScoutRequest>4500)){
     lastServerScoutRequest=Date.now();
     sendAccountAction('mentorInteract',{interaction:'scout'});
    }
   }else mentorChain.discoveredScout();
  }
  const local=player();
  swing-=dt;
  if(approach){
   if(!isLivingHostile(approach.target)||target!==approach.target||distance(approach.target)>APPROACH_RANGE)approach=null;
   else if(distance(approach.target)<=Math.max(MELEE_RANGE,getAbilityDefinition(approach.abilityId)?.range||MELEE_RANGE)&&facesTarget(approach.target)&&!timeline.busy){
    const id=approach.abilityId;approach=null;castAction(id);
   }
  }
  if(autoplay&&(!authenticatedProfile||isOnline())&&!approach&&worldAvailable()&&!camp.casting&&swing<=0){
   if(classId!=='hunter'||((hero.root.userData.walkBlend||0)<.05&&ITEM_CATALOG[state.equipment.weapon?.id]?.weaponKind==='bow')){if(hitEnemy(target))swing=classId==='hunter'?2:stats().speed;}
  }
  for(const mob of mobs){
   if(isOnline())mob.attackWindup=Math.max(0,(mob.attackWindup||0)-dt);
   mob.hit=Math.max(0,(mob.hit||0)-dt);
   mob.alertRemaining=Math.max(0,(mob.alertRemaining||0)-dt);
   mob.howlRemaining=Math.max(0,(mob.howlRemaining||0)-dt);
   if(mob.lootMarker?.visible){
    const tier=mob.lootMarker.userData.rarity;
    const t=tier==='rare'?.12:tier==='uncommon'?.065:.02;
    const pulse=Math.sin(clock*(tier==='rare'?4:2.7)+mob.index);
    const markerScale=1+.12*pulse*t;
     mob.lootMarker.scale.set(1.3*markerScale,1.06*markerScale,markerScale);
    mob.lootMarker.position.y=1.58+.12*Math.sin(clock*3.6);
    mob.lootMarker.material.opacity=.86+.13*Math.pow(Math.sin(clock*2.6),2);
   }
   if(mob.contactShadow)mob.contactShadow.visible=mob.root.visible;
   // Exactly one pose evaluation per living mob: the movement branch below
   // provides its actual travel distance to birdAnimation/banditAnimation.
   if(mob.nameTag){
    mob.nameTag.visible=mob.root.visible&&!mob.corpse;
    // Match the WoW-style relative-difficulty tint with target level.
    if(mob.nameTag.material?.color&&mob.level)
     mob.nameTag.material.color.setHex(MONSTER_LEVEL_COLORS[monsterDifficulty(state.level,mob.level)]);
   }
   if(mob.alertTag){
    mob.alertTag.visible=mob.alertRemaining>0&&mob.root.visible&&!mob.corpse;
    if(mob.alertTag.visible)mob.alertTag.position.y=(mob.family==='bandit'?4.25:mob.family==='forestWolf'?3.65:mob.boss?4:4.95)+Math.sin(clock*7)*.1;
   }
   if(isOnline()||authenticatedProfile){
    if(authenticatedProfile&&isOnline()&&mob.corpse&&!mob.lootKnown&&distance(mob)<=CORPSE_LOOT_RANGE&&clock>=(mob.lootInspectAt||0)){
     mob.lootInspectAt=clock+3;
     sendAccountAction('lootInspect',{mobId:mob.id,life:mob.life});
    }
    if(mob.corpse){
     const wasDying=mob.dying;mob.deathAnimation.update(dt);
     if(wasDying&&!mob.dying)updateLootMarker(mob);
    }else if(mob.root.visible){
     // Smooth authoritative 100ms server snapshots without altering hit detection.
     const bx=mob.renderX??mob.x,bz=mob.renderZ??mob.z;
     const delta=Math.hypot(mob.x-bx,mob.z-bz);
     const interpolated=(mob.family==='dolgonog'||mob.family==='stormbeak')&&sampleLongstriderSnapshot(mob,dt);
     if(!interpolated){
      const t=delta>7?1:1-Math.exp(-Math.min(.1,Math.max(0,dt))*15);
      mob.renderX=bx+(mob.x-bx)*t;mob.renderZ=bz+(mob.z-bz)*t;
      const priorYaw=mob.renderYaw??mob.yaw;
      const turn=Math.atan2(Math.sin(mob.yaw-priorYaw),Math.cos(mob.yaw-priorYaw));
      mob.renderYaw=priorYaw+turn*t;
     }
     setModelAt(mob,mob.renderX,mob.renderZ,mob.renderYaw);
     // Render the server-authoritative movement and turn on EVERY frame.
     // Only far-away, noncombat GLB pose updates may run at 15/30 Hz.
     mob.animationTravel=(mob.animationTravel||0)+Math.hypot(mob.renderX-bx,mob.renderZ-bz);
     const animationDt=consumeAnimationTime(mob,dt,distance(mob),{
      urgent:mob.aggro||mob.attackWindup>0||mob.hit>0||mob===target
     });
     if(animationDt>0){
      birdAnimation(mob,animationDt,mob.animationTravel);
      mob.animationTravel=0;
     }
    }
    continue;
   }
   if(!mob.root.visible){
    if(advanceRespawnTimer(mob,dt)){mob.dead=0;mob.corpse=false;mob.hp=mob.maxHp;mob.x=mob.spawnX;mob.z=mob.spawnZ;
     mob.navigation=null;
     mob.root.visible=true;mob.returning=false;mob.aggro=false;mob.attackCd=1.2;mob.attackWindup=0;mob.hit=0;mob.corpseAge=0;mob.alertRemaining=0;
     mob.deathAnimation.reset();
     if(mob.family==='dolgonog'||mob.family==='stormbeak')resetPlainstriderVisual(mob);
     resetCreatureImpact(mob);
     if(mob.pendingBirdAsset){attachBirdVisual(mob,mob.pendingBirdAsset);mob.pendingBirdAsset=null;}
     if(mob.pendingBanditAsset){attachBanditVisual(mob,mob.pendingBanditAsset);mob.pendingBanditAsset=null;}
     updateLootMarker(mob);setModelAt(mob);}
    continue;
   }
   if(mob.corpse){
    const wasDying=mob.dying;mob.deathAnimation.update(dt);
    if(wasDying&&!mob.dying)updateLootMarker(mob);
    // A settled body has one fixed lifetime, even when empty or being looted.
    if(advanceCorpseTimer(mob,dt)){
     mob.corpse=false;mob.root.visible=false;
     mob.respawn=mob.boss?12:NORMAL_MOB_RESPAWN_SECONDS;
     mob.loot=[];updateLootMarker(mob);
     if(pendingLoot===mob)closeWindow();
     if(target===mob){target=null;autoplay=false;}
    }
    continue;
   }
   if(mob.dead>0){mob.dead=Math.max(0,mob.dead-dt);continue;}
   mob.attackCd=Math.max(0,mob.attackCd-dt);mob.stun=Math.max(0,mob.stun-dt);mob.roamTime+=dt;
   const spawnNormal=toNormal(mob.spawnX,mob.spawnZ,getRadius());
   const playerSpawnDistance=getRadius()*Math.acos(clamp(playerNormal().dot(spawnNormal),-1,1));
   const dist=distance(mob);
   if(mob.aggro&&playerSpawnDistance>23){mob.aggro=false;mob.returning=true;mob.hp=mob.maxHp;mob.attackWindup=0;mob.navigation=null;}
   if(!mob.aggro&&!mob.returning&&dist<(mob.boss?9:7)&&playerSpawnDistance<23&&state.hp>0){
    mob.aggro=true;mob.alertRemaining=1.05;
   }
   let dx=0,dz=0;
   if(mob.returning){dx=mob.spawnX-mob.x;dz=mob.spawnZ-mob.z;if(Math.hypot(dx,dz)<.25){mob.returning=false;mob.hp=mob.maxHp;mob.navigation=null;}}
   else if(mob.aggro){dx=local.x-mob.x;dz=local.z-mob.z;}
   else{
    // Original calm wildlife slowly wanders within a couple of metres.
    const tx=mob.spawnX+Math.sin(mob.roamTime*.18+mob.index)*2.2;
    const tz=mob.spawnZ+Math.cos(mob.roamTime*.14+mob.index)*2.2;
    dx=tx-mob.x;dz=tz-mob.z;
   }
   const len=Math.hypot(dx,dz),moving=len>.06&&mob.stun<=0;
   const beforeX=mob.x,beforeZ=mob.z;
   const mobCanWalk=(x,z)=>canWalkCamp(x,z,mob.boss?.94:.52)&&canWadeAtLocal(x,z);
   if(moving&&(!mob.aggro||len>(mob.boss?3:2.35))&&mob.attackWindup<=0){
    moveMobToward(mob,{
     goalX:mob.x+dx,goalZ:mob.z+dz,dt,
     speed:mob.aggro?(mob.boss?1.75:2.05):1.45,
     mode:mob.returning?'return':mob.aggro?'chase':'roam',
     canWalk:mobCanWalk,detour:mob.aggro||mob.returning
    });
   }
   // Face the actual travel direction when navigating around a building,
   // then turn back toward the hero in attack range. This also respects
   // the radial "up" and turns smoothly on the sphere.
   const travelled=Math.hypot(mob.x-beforeX,mob.z-beforeZ);
   const travelAim=travelled>.0001?toNormal(mob.x+(mob.x-beforeX)/travelled,
    mob.z+(mob.z-beforeZ)/travelled,getRadius()):null;
   const aim=mob.aggro&&state.hp>0?
    (travelAim&&distance(mob)>(mob.boss?3:2.6)?travelAim:playerNormal()):
    mob.returning?travelAim||toNormal(mob.spawnX,mob.spawnZ,getRadius()):
    travelAim||(len>.05?toNormal(mob.x+dx/len,mob.z+dz/len,getRadius()):null);
   const normal=toNormal(mob.x,mob.z,getRadius());
   const desiredYaw=aim?sphereFacingYaw(THREE,normal,aim):null;
   // Face the moving player on EVERY frame, including stationary melee/Peck.
   mob.yaw=turnSphereYaw(mob.yaw,desiredYaw,dt,mob.attackWindup>0?16:12);
   // No pecking through solid tents, rocks or house walls.
   const close=distance(mob)<(mob.boss?3:2.6)&&
    mobSegmentClear(mob.x,mob.z,local.x,local.z,(x,z)=>canWalkCamp(x,z,.12)&&canWadeAtLocal(x,z));
   if(mob.stun>0||!mob.aggro||state.hp<=0||!close){
    mob.attackWindup=0;
   }else if(mob.attackCd<=0){
    if(mob.attackWindup<=0){
     mob.attackWindup=mob.boss?.45:.4;
     mob.visualStrikeCue=(mob.visualStrikeCue||0)+1;
     mob.visualStrikeWindupSeconds=mob.attackWindup;
     if(mob.birdVisual)mob.birdVisual.attackRemaining=Math.max(
      mob.birdVisual.attackRemaining||0,.8);
    }
    else{
     mob.attackWindup=Math.max(0,mob.attackWindup-dt);
     // An attack cannot land until the bird is visibly facing the player.
     if(mob.attackWindup<=0&&sphereFacingError(mob.yaw,desiredYaw)>.32)
      mob.attackWindup=.09;
     else if(mob.attackWindup<=0){
      const result=incomingShieldHit({
       THREE,heroNormal:playerNormal(),heroRoot:hero.root,
       enemyNormal:toNormal(mob.x,mob.z,getRadius()),stats:stats(),
       raw:monsterAttackDamage(mob.level,mob.boss),attackerLevel:mob.level
      });
      lastCombatAt=clock;state.hp=Math.max(0,state.hp-result.damage);
      if(result.blocked){
       blockRemaining=result.blockSeconds;
       hero.root.userData.blockRecoil=.65;
       combatVfx.trigger({root:hero.root},'block');
       msg('Блок щитом · отражено '+result.absorbed+' урона',1.1);
      }
      mob.attackCd=mob.boss?1.8:2.1;
      mob.visualStrikeHitSequence=(mob.visualStrikeHitSequence||0)+1;
      state.resource=changeResource(state.resource,WARRIOR_RAGE_ON_HURT,'warrior');
      if(state.hp<=0){
       // End the ENTIRE encounter before moving the hero back to the fire.
       // Otherwise other aggro mobs keep swinging at the old position or
       // instantly damage the freshly respawned hero during the same tick.
       state.hp=stats().maxHp;state.resource=0;
       autoplay=false;blockRemaining=0;approach=null;timeline.clear();
       target=null;swing=stats().speed;
       lastCombatAt=clock;
       for(const enemy of mobs){
        enemy.aggro=false;enemy.returning=!enemy.corpse&&enemy.hp>0;
        enemy.attackWindup=0;enemy.attackCd=1.5;enemy.alertRemaining=0;
       }
       msg('Герой возродился у костра');resetPosition?.();
       updateSelection();
      }
      persist();
     }
    }
   }
   setModelAt(mob);
   birdAnimation(mob,dt,Math.hypot(mob.x-beforeX,mob.z-beforeZ));
  }
  updateTrainingTarget(dummy,clock);
  combatFeedback.update(dt);
  combatVfx.update(dt);
  stompEffect.update(dt);
  updateSelection();
  paintTargetAttackCue();
  if(Math.floor(clock*5)!==Math.floor((clock-dt)*5))draw(false);
 }
 let resetPosition=null;
 function onRespawn(fn){resetPosition=fn;}
 let questMarkerQuality=.68;
 function updateQuestMarkers(){
  const name=mentor.root.getObjectByName('mentor-name');
  if(name)name.material.depthTest=distance(mentor)>16;
  questMarkers.update(clock,questMarkerQuality);
 }
 function setVisualQuality(detail){
  combatVfx.setQuality(detail);
  camp.setVisualQuality(detail);
  questMarkerQuality=Number.isFinite(detail)?detail:.68;
 }
 function getAnimationState(){
  return {gather:camp.casting||['casting','finishing'].includes(pendingServerGather?.phase),combat:inCombat(),attack:timeline.attackProgress,
   bowCombat:state.hp>0&&(!authenticatedProfile||isOnline())&&
    (inCombat()||clock<bowCombatUntil||autoplay&&isLivingHostile(target)),
   stomp:timeline.stompProgress,blockRemaining,weaponKind:hero.root.userData.weaponKind||'none'};
 }
 function getQuestMapState(){
  questTracking.sync();
  const maps=questTracking.trackedIds.map(id=>trackedQuestMap(id,state,state.inventory,player())).filter(Boolean);
  if(authenticatedProfile&&highWatchAvailable(state)){
   const lead=HIGH_WATCH_TRAIL[0];
   maps.push({target:lead,points:[lead],label:'Каменный кордон · Склад',kind:'waypoint'});
  }
  if(isOnline()&&smokehouseJob&&currentSmokehouseView().phase==='ready')
   maps.push({points:[NARACHE_SMOKEHOUSE],label:'Копчёный окунь готов',kind:'waypoint'});
  return maps.length?{...maps[0],overlays:maps.slice(1)}:null;
 }
 function handleSlotKey(key){
  const n=Number(key);if(Number.isInteger(n)&&n>=1&&n<=8){useAbility(n-1);return true;}
  return false;
 }
 persist();draw();void updateEquipmentVisuals();
 return {update,paintCooking,hasActiveSmokehouse:()=>!!smokehouseJob&&isOnline()&&currentSmokehouseView().phase==='smoking',flushBowReleases,onBowRelease,targetNearest,interact,resetWorldTransforms,canMoveTo,onRespawn,onResetProgress,handleSlotKey,getApproachTarget,stopAutoApproach,cancelAutoApproach,
  setMountControls(controller){mountControlsRef=controller},
  refreshMountCollection(){
   if(!modal.hidden&&modal.dataset.kind==='mounts')renderModal();
  },
  setMultiplayer,onNetworkDisconnect,networkCharacter,onOnlinePlayers,onPartyState,onPartyInvite,onPartyNotice,onChat,onChestState,onChestStatus,onChestResult,
  inviteTrade,onTradeInvite,onTradeState,onTradeClosed,onTradeNotice,
  onVitals,onCombatEvent,onChargeAccepted,onChargeRejected,onKillCredit,applyServerProgress,onEconomyResult,onHighWatchEscort,onMobAttack,onMobStrike,onMobTelegraph,onMobHowl,onNetworkRespawn,onMobSnapshot,
  // Only the active owner's cosmetic pose is sent; item entitlement remains on server.
  getBattlefuryPose:()=>authenticatedProfile&&state.equipment.weapon?.id===BATTLEFURY_ITEM_ID?
   {...battlefuryTuning}:null,
  get combatActive(){return !!inCombat()},
  get movementLocked(){return (!worldAvailable()&&modal.dataset.kind!=='bag')||timeline.stompProgress>=0||
   ['casting','finishing'].includes(pendingServerGather?.phase)},
  getWindowView(){
   if(modal.hidden||!modal.className.split(' ').includes('world-sheet'))return null;
   let focus=null;
   if(modal.dataset.kind==='chest'&&(!(isOnline()||authenticatedProfile)||Array.isArray(onlineChest?.slots))){
    focus=gathering.chest.root.localToWorld(new THREE.Vector3(0,1.1,0));
    focus.lerp(hero.root.position.clone().addScaledVector(playerNormal(),1.8),.5);
   }
   return {height:$('panel').getBoundingClientRect().height,focus};
  },
  getAnimationState,getQuestMapState,setVisualQuality,updateQuestMarkers,draw,get state(){return state}};
}
