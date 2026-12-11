import {HIGH_WATCH_ID,highWatchObjective} from './high-watch-trail.js?v=64685';
import {SCOUT_SUPPER_ID,scoutSupperStage,scoutSupperObjective} from './scout-supper.js?v=64669';
import {FISHING_GUIDE,FISHING_GUIDE_QUEST,FISHING_ROD,FISHING_SPOTS} from './fishing-data.js?v=3';
// Client-only wayfinding. All quest state and rewards remain authoritative on
// the server; waypoints never mutate objectives or certify interactions.
import {DOLGONOG_SPAWNS,DOLGONOG_BOSS_INDEX} from './mob-levels.js';
import {GATHER_QUESTS} from './gather-world.js?v=64609';
import {BANDIT_SPAWNS,BANDIT_QUEST_GIVER,BANDIT_QUEST_MIN_LEVEL} from './creature-registry.js';
import {BANDIT_WEAPON_LOCATIONS,BANDIT_WEAPON_ITEM,BANDIT_WEAPON_REQUIRED} from './bandit-weapons.js';
import {RELIC_POSITION,SCOUT_POSITION,BOSS_POSITION} from './mentor-chain.js';
import {readExpedition,expeditionNextPoint,EXPEDITION_SITES} from './expedition-quest.js';
import {readForestHunt,forestHuntNextPoint,FOREST_DEN_SITES} from './forest-hunt-quest.js';
import {readMountQuest,mountQuestWaypoint,MOUNT_QUEST_SITES} from './mount-quest.js';
import {FOREST_CACHE_ID,FOREST_CACHE_SCOUT,FOREST_CACHE_WATCH,forestCacheStage} from './forest-cache-quest.js?v=64659';
import {FOREST_WOLF_SPAWNS} from './forest-wolf-spawns.js';
import {NORTH_SCOUT_ID,northScoutObjective} from './north-scout-survey.js?v=64685';
export const QUEST_GIVERS=Object.freeze({
 mentor:Object.freeze({x:-1.5,z:-5}),herbalist:Object.freeze({x:8,z:1}),
 bandit:BANDIT_QUEST_GIVER
});
const arrived=(label,point)=>({title:label,x:point.x,z:point.z});
const count=(inventory,id)=>Array.isArray(inventory)?
 inventory.reduce((n,row)=>n+(row?.id===id?row.qty||0:0),0):0;
const closest=(points,position)=>{
 let chosen=null,best=Infinity;
 for(const p of points){
  const x=Array.isArray(p)?p[0]:p.x,z=Array.isArray(p)?p[1]:p.z;
  const distance=(x-position.x)**2+(z-position.z)**2;
  if(distance<best){best=distance;chosen={x,z};}
 }
 return chosen;
};
export function questWaypoint(id,state,inventory=[],position={x:0,z:0}){
 if(id===HIGH_WATCH_ID){
  const step=highWatchObjective(state);return step?.point?arrived(step.title,step.point):null;
 }
 if(id===NORTH_SCOUT_ID){
  if(!isAcceptedQuest(id,state))return null;
  const {point,title}=northScoutObjective(state.northScout);
  return point?arrived(title,point):null;
 }
 if(id==='first-bite'){
  const q=state.fishing;
  if(q?.stage!==1)return null;
  if(!count(inventory,FISHING_ROD)||(q.questFish>=FISHING_GUIDE_QUEST.count&&
     count(inventory,FISHING_GUIDE_QUEST.item)>=FISHING_GUIDE_QUEST.count))
   return arrived(FISHING_GUIDE.name,FISHING_GUIDE);
  return arrived('Место ловли',closest(FISHING_SPOTS,position));
 }
 if(id===SCOUT_SUPPER_ID){
  if(scoutSupperStage(state?.scoutSupper)!==1)return null;
  const step=scoutSupperObjective(inventory,position);return arrived(step.title,step.point);
 }
 if(id===FOREST_CACHE_ID){
  const stage=forestCacheStage(state?.forestCache);
  if(stage===1)return arrived(FOREST_CACHE_WATCH.title,FOREST_CACHE_WATCH);
  if(stage===2)return arrived('Следопыт Дальний Ветер',FOREST_CACHE_SCOUT);
  return null;
 }
 const mentor=state.quest,bandit=state.banditQuest?.stage??0;
 if(id==='forest-wolf'){
  const q=readMountQuest(state.mountQuest),point=mountQuestWaypoint(q);
  return point?arrived(q.stage===1?point.title:'Следопыт Дальний Ветер',point):null;
 }
 if(id==='forest-hunt'){
  const q=readForestHunt(state.forestHunt);
  if(q.stage<1||q.stage>4)return null;
  const point=forestHuntNextPoint(q);
  return arrived(q.stage===1?'Лесные волки':q.stage===3?point.title:'Следопыт Дальний Ветер',point);
 }
 if(id==='expedition'){
  const q=readExpedition(state.expedition);
  if(q.stage===0||q.stage===4)return null;
  const site=expeditionNextPoint(q);
  return arrived(site.title||'Лагерь разведчиков',site);
 }
 const weapons=state.banditWeaponsQuest?.stage??(state.banditChiefQuest?.stage>0?2:0);
 const chief=state.banditChiefQuest?.stage??0;
 if(id==='mentor'){
  if(mentor===12)return null;
  if([0,2,3,5,6,8,9,11].includes(mentor))
   return arrived('Наставник Каменный Рог',QUEST_GIVERS.mentor);
  if(mentor===1)return arrived('Равнинные долгоноги',
   closest(DOLGONOG_SPAWNS.slice(0,DOLGONOG_BOSS_INDEX),position));
  if(mentor===4)return arrived('Перо у восточного тотема',RELIC_POSITION);
  if(mentor===7)return arrived('Каменная развилка',SCOUT_POSITION);
  if(mentor===10)return arrived('Грозоклюв',BOSS_POSITION);
 }
 if(/^gather-[1-3]$/.test(id)){
  const questIndex=Number(id.slice(-1)),current=state.gatherStage??0;
  if(current>questIndex||current<questIndex&&!(current===0&&questIndex===1))return null;
  if(current<questIndex||state.gatherAvailable)
   return arrived('Травница Тихая Заря',QUEST_GIVERS.herbalist);
  const q=GATHER_QUESTS[questIndex];
  if(count(inventory,q.item)>=q.count)
   return arrived('Сдать растения травнице',QUEST_GIVERS.herbalist);
  return arrived(q.title,closest(q.locations,position));
 }
 if(id==='bandit-trail'){
  if(bandit===3)return null;
  if(bandit===0||bandit===2)
   return state.level<BANDIT_QUEST_MIN_LEVEL?null:
    arrived('Следопыт Медная Стрела',QUEST_GIVERS.bandit);
  return arrived('Лагерь разбойников',closest(BANDIT_SPAWNS.slice(0,-1),position));
 }
 if(id==='bandit-weapons'){
  if(bandit!==3||weapons===2)return null;
  if(weapons===0||count(inventory,BANDIT_WEAPON_ITEM)>=BANDIT_WEAPON_REQUIRED)
   return arrived('Следопыт Медная Стрела',QUEST_GIVERS.bandit);
  return arrived('Кинжалы у лагеря',closest(BANDIT_WEAPON_LOCATIONS,position));
 }
 if(id==='bandit-chief'){
  if(bandit!==3||weapons!==2||chief===3||chief===0&&state.level<4)return null;
  if(chief===0||chief===2)return arrived('Следопыт Медная Стрела',QUEST_GIVERS.bandit);
  return arrived('Главарь Пыльной тропы',BANDIT_SPAWNS[BANDIT_SPAWNS.length-1]
    ?{x:BANDIT_SPAWNS.at(-1)[0],z:BANDIT_SPAWNS.at(-1)[1]}:QUEST_GIVERS.bandit);
 }
 return null;
}
export function questDirection(point,position){
 if(!point||!Number.isFinite(position?.x)||!Number.isFinite(position?.z))return null;
 const dx=point.x-position.x,dz=point.z-position.z;
 const distance=Math.round(Math.hypot(dx,dz));
 // The small spherical starter zone uses positive z for north and x for east.
 const azimuth=Math.atan2(dx,dz)*180/Math.PI;
 const sectors=['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ'];
 const compass=sectors[Math.round(((azimuth+360)%360)/45)%8];
 return {distance,compass,description:distance<=4?'Рядом · '+point.title:
  point.title+' · '+compass+' · ~'+distance+' м'};
}
export function preferredQuestId(state,inventory=[]){
 const b=state.banditQuest?.stage??0,w=state.banditWeaponsQuest?.stage??0,
  chief=state.banditChiefQuest?.stage??0;
 if(chief>0&&chief<3)return 'bandit-chief';
 if(b===3&&w===1)return 'bandit-weapons';
 if(b>0&&b<3)return 'bandit-trail';
 if(state.gatherStage>=1&&state.gatherStage<=3&&!state.gatherAvailable)
  return 'gather-'+state.gatherStage;
 if(state.quest<12)return 'mentor';
 if(chief===0&&b===3&&w===2&&state.level>=4)return 'bandit-chief';
 if(b===3&&w===0)return 'bandit-weapons';
 if(b===0&&state.level>=BANDIT_QUEST_MIN_LEVEL)return 'bandit-trail';
 if(state.gatherStage===0)return 'gather-1';
 return null;
}

// An offer is NOT an active objective. Only accepted quests can be pinned.
// This predicate is client-only; gameplay rewards remain server authoritative.
export function acceptedQuestIds(state){
 const ids=['mentor','gather-'+(state?.gatherStage??0),'bandit-trail','bandit-weapons','bandit-chief','expedition','forest-hunt','forest-wolf','first-bite',FOREST_CACHE_ID,SCOUT_SUPPER_ID,NORTH_SCOUT_ID,HIGH_WATCH_ID];
 return ids.filter(id=>isAcceptedQuest(id,state));
}
export function isAcceptedQuest(id,state){
 if(id===HIGH_WATCH_ID)return [1,2].includes(state?.highWatch?.stage);
 const mentor=state?.quest??0,bandit=state?.banditQuest?.stage??0,
  weapons=state?.banditWeaponsQuest?.stage??0,chief=state?.banditChiefQuest?.stage??0;
 if(id===NORTH_SCOUT_ID)return [1,2,3].includes(state?.northScout?.stage);
 if(id===SCOUT_SUPPER_ID)return scoutSupperStage(state?.scoutSupper)===1;
 if(id===FOREST_CACHE_ID){const stage=forestCacheStage(state?.forestCache);return stage===1||stage===2;}
 if(id==='first-bite')return state?.fishing?.stage===1;
 if(id==='mentor')return [1,2,4,5,7,8,10,11].includes(mentor);
 if(id==='expedition'){const stage=readExpedition(state?.expedition).stage;return stage>=1&&stage<=3;}
 if(id==='forest-hunt'){const stage=readForestHunt(state?.forestHunt).stage;return stage>=1&&stage<=4;}
 if(id==='forest-wolf'){const stage=readMountQuest(state?.mountQuest).stage;return stage===1||stage===2;}
 if(id==='bandit-trail')return bandit===1||bandit===2;
 if(id==='bandit-weapons')return bandit===3&&weapons===1;
 if(id==='bandit-chief')return bandit===3&&weapons===2&&(chief===1||chief===2);
 if(/^gather-[1-3]$/.test(id||'')){
  const stage=Number(id.slice(-1));
  return state.gatherStage===stage&&!state.gatherAvailable;
 }
 return false;
}
const pointMap=(points,label,kind='waypoint')=>({
 kind,label,
 points:points.map(row=>Array.isArray(row)?{x:row[0],z:row[1]}:{x:row.x,z:row.z})
});
const searchArea=(points,label)=>{
 const xs=points.map(p=>Array.isArray(p)?p[0]:p.x),
  zs=points.map(p=>Array.isArray(p)?p[1]:p.z);
 const minX=Math.min(...xs),maxX=Math.max(...xs),
  minZ=Math.min(...zs),maxZ=Math.max(...zs);
 // The area represents possible spawn territory, not exact live resources.
 return {kind:'area',label,center:{x:(minX+maxX)/2,z:(minZ+maxZ)/2},
  radiusX:Math.max(8,(maxX-minX)/2+6),
  radiusZ:Math.max(8,(maxZ-minZ)/2+6)};
};
export function trackedQuestMap(id,state,inventory=[],position={x:0,z:0}){
 if(!isAcceptedQuest(id,state))return null;
 const waypoint=questWaypoint(id,state,inventory,position);
 if(!waypoint)return null;
 if(id==='forest-wolf'){
  const q=readMountQuest(state.mountQuest);
  if(q.stage===1)return pointMap(MOUNT_QUEST_SITES.filter(site=>!q.traces[site.index]),'Волчьи следы','landmarks');
  return pointMap([waypoint],waypoint.title);
 }
 if(id==='forest-hunt'){
  const q=readForestHunt(state.forestHunt);
  if(q.stage===1)return pointMap(FOREST_WOLF_SPAWNS,'Лесные волки','targets');
  if(q.stage===3)return pointMap(FOREST_DEN_SITES.filter(p=>!q.traces[p.index]),'Следы волков','landmarks');
  return pointMap([waypoint],waypoint.title);
 }
 if(id==='expedition'){
  const q=readExpedition(state.expedition);
  if(q.stage===2)return pointMap(EXPEDITION_SITES.filter(p=>!q.visited[p.index]),'Лесные ориентиры','landmarks');
  return pointMap([waypoint],waypoint.title);
 }
 if(id==='mentor'){
  if(state.quest===1)return pointMap(DOLGONOG_SPAWNS.slice(0,DOLGONOG_BOSS_INDEX),'Равнинные долгоноги','targets');
  if(state.quest===10)return {...pointMap([BOSS_POSITION],'Грозоклюв','targets'),bossRoute:true};
 }
 if(id==='bandit-trail'&&state.banditQuest?.stage===1)
  return pointMap(BANDIT_SPAWNS.slice(0,-1),'Разбойники','targets');
 if(id==='bandit-chief'&&state.banditChiefQuest?.stage===1)
  return pointMap(BANDIT_SPAWNS.slice(-1),'Главарь','targets');
 if(id==='bandit-weapons'&&count(inventory,BANDIT_WEAPON_ITEM)<BANDIT_WEAPON_REQUIRED)
  return searchArea(BANDIT_WEAPON_LOCATIONS,'Кинжалы разбойников');
 if(/^gather-[1-3]$/.test(id)){
  const stage=Number(id.slice(-1)),quest=GATHER_QUESTS[stage];
  if(count(inventory,quest.item)<quest.count)return searchArea(quest.locations,quest.title);
 }
 // Hand-in, exploration and relic quests use one small point, not a full map overlay.
 return pointMap([waypoint],waypoint.title);
}
