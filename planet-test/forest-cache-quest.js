import {EXPEDITION_SCOUT,EXPEDITION_SITES,readExpedition} from './expedition-quest.js';
import {forestLocalPoint} from './whispering-forest.js';

export const FOREST_CACHE_ID='forest-cache';
export const FOREST_CACHE_TITLE='Письмо из Забытого дозора';
export const FOREST_CACHE_LEVEL=4;
export const FOREST_CACHE_REWARD=Object.freeze({xp:150,gold:24});
export const FOREST_CACHE_SCOUT=EXPEDITION_SCOUT;
export const FOREST_CACHE_WATCH=EXPEDITION_SITES[2];
export const FOREST_CACHE_SITE=Object.freeze({
 ...forestLocalPoint(FOREST_CACHE_WATCH.lon+.012,FOREST_CACHE_WATCH.lat-.006),range:3.2,
 title:'Дозорный тайник'
});
export const FOREST_CACHE_CLUE='У Забытого дозора обойди развалины со стороны восточной тропы. Ищи низкий ящик с бирюзовой перевязью.';
export function forestCacheStage(raw){
 return Number.isInteger(raw?.stage)&&raw.stage>=0&&raw.stage<=3?raw.stage:0;
}
export function forestCacheAvailable(state){
 return state?.level>=FOREST_CACHE_LEVEL&&readExpedition(state.expedition).stage===4&&
  forestCacheStage(state.forestCache)===0;
}
const SCOUT_LETTER='Дальний Ветер, мы сняли фонарь с дозора и спустились к главной тропе. '
 +'Камень ищи к северу от неё, гигантские корни оставь к югу. '
 +'Если к ночи не вернёмся, не сворачивай за нами в чащу. Жди у костра на стоянке. — Лист';
export function forestCacheJournal(state){
 const stage=forestCacheStage(state?.forestCache);
 return {id:FOREST_CACHE_ID,title:FOREST_CACHE_TITLE,level:FOREST_CACHE_LEVEL,
  region:'Шепчущий лес',npc:'Следопыт Дальний Ветер',
  status:stage===3?'completed':stage?'current':forestCacheAvailable(state)?'available':'locked',
  description:'Разведчики оставили письмо в укромном ящике, прежде чем покинуть старый дозор. Дальний Ветер просит его найти.',
  objective:stage===2?'Отнести письмо Дальнему Ветру':stage===3?'Письмо доставлено':FOREST_CACHE_CLUE,
  progress:stage===3?'Сдано':stage===2?'Письмо найдено · Готово к сдаче':stage===1?'Найти тайник':'Доступно у Дальнего Ветра',
  fieldNote:stage>=2?SCOUT_LETTER:null,survey:stage===3,
  reward:FOREST_CACHE_REWARD.xp+' опыта · '+FOREST_CACHE_REWARD.gold+' монеты'};
}
