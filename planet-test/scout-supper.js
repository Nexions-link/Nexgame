import {EXPEDITION_SCOUT,readExpedition} from './expedition-quest.js';
import {NARACHE_BROTH,nearestCookingFire} from './camp-cooking-data.js?v=64669';
import {FISHING_GUIDE,FISHING_ROD,FISHING_SPOTS} from './fishing-data.js';

export const SCOUT_SUPPER_ID='scout-supper';
export const SCOUT_SUPPER_TITLE='Ужин для разведчиков';
export const SCOUT_SUPPER_LEVEL=4;
export const SCOUT_SUPPER_REWARD=Object.freeze({xp:100,gold:18});
export const SCOUT_SUPPER_GIVER=Object.freeze({x:8,z:1,range:4.7,name:'Травница Тихая Заря'});
export const SCOUT_SUPPER_RECIPIENT=EXPEDITION_SCOUT;
export const SCOUT_SUPPER_OFFER='Дальний Ветер снова засиделся над картами. Согрей его: свари у костра одну Нарачскую уху из окуня и камышового карпа и отнеси на лесную стоянку.';
export const SCOUT_SUPPER_DONE='Тихая Заря ещё помнит, что я забываю про ужин. Поставлю котелок у карт: дозорные вернутся с тропы и тоже согреются.';
export const scoutSupperStage=raw=>raw?.stage===1||raw?.stage===2?raw.stage:0;
export const scoutSupperAvailable=state=>state?.level>=SCOUT_SUPPER_LEVEL&&
 readExpedition(state.expedition).stage===4&&state.fishing?.stage===2&&scoutSupperStage(state.scoutSupper)===0;

const count=(inventory,id)=>(Array.isArray(inventory)?inventory:[]).reduce(
 (n,row)=>n+(row?.id===id?Math.max(0,Number(row.qty)||0):0),0);
export function scoutSupperObjective(inventory,position){
 if(count(inventory,NARACHE_BROTH.id)>0)
  return {ready:true,title:'Следопыт Дальний Ветер',point:SCOUT_SUPPER_RECIPIENT,
   detail:'Отнести порцию ухи Дальнему Ветру'};
 const missing=NARACHE_BROTH.ingredients.filter(({id,qty})=>count(inventory,id)<qty);
 if(missing.length&&count(inventory,FISHING_ROD)<1)
  return {ready:false,title:FISHING_GUIDE.name,point:FISHING_GUIDE,detail:'Взять удочку у Тихого Камыша'};
 if(missing.length)return {ready:false,title:'Северный берег Нараче',point:FISHING_SPOTS[1],
  detail:missing.length===2?'Поймать окуня и камышового карпа':
   missing[0].id===NARACHE_BROTH.ingredients[0].id?'Поймать нарачского окуня':'Поймать камышового карпа'};
 const fire=nearestCookingFire(position);
 return {ready:false,title:fire.name,point:fire,detail:'Сварить Нарачскую уху у костра'};
}
export function scoutSupperJournal(state,inventory){
 const stage=scoutSupperStage(state?.scoutSupper),step=scoutSupperObjective(inventory);
 return {id:SCOUT_SUPPER_ID,title:SCOUT_SUPPER_TITLE,level:SCOUT_SUPPER_LEVEL,region:'Нараче → Шепчущий лес',
  status:stage===2?'completed':stage===1?'current':scoutSupperAvailable(state)?'available':'locked',
  npc:stage===0?SCOUT_SUPPER_GIVER.name:'Следопыт Дальний Ветер',
  description:SCOUT_SUPPER_OFFER,objective:stage===2?'Ужин доставлен':stage===1?step.detail:'Поговорить с Тихой Зарёй',
  progress:stage===2?'Сдано':stage===1?(step.ready?'1 / 1 · Готово к сдаче':'0 / 1 порций ухи'):'Доступно у Тихой Зари',
  reward:SCOUT_SUPPER_REWARD.xp+' опыта · '+SCOUT_SUPPER_REWARD.gold+' монет'};
}
