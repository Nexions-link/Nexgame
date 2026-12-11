// Fixed, surveyed route from the field stores to an unused forest pocket.
import {forestDistance,forestLocalPoint} from './whispering-forest.js';
const at=(lon,lat)=>Object.freeze({lon,lat,...forestLocalPoint(lon,lat)});
export const HIGH_WATCH_TRAIL=Object.freeze([
 at(.919,.060),at(.983,.096),at(.995,.104),at(1.038,.124)
]);
export const HIGH_WATCH_CHECKPOINT_INDEX=2;
export const HIGH_WATCH_NAME='Каменный кордон';
export const HIGH_WATCH_LEVEL=6;
export const HIGH_WATCH_ROPE=at(1.007,.109);
export const HIGH_WATCH_REWARD=Object.freeze({xp:230,gold:44});
export const HIGH_WATCH_RANGES=Object.freeze({guide:8.0,finish:2.9,speed:1.75,lead:1.35});
export const HIGH_WATCH_SEGMENTS=Object.freeze(HIGH_WATCH_TRAIL.slice(1).map((b,i)=>{
 const a=HIGH_WATCH_TRAIL[i],length=forestDistance(a.lon,a.lat,b.lon,b.lat);
 return Object.freeze({a,b,length});
}));
export const HIGH_WATCH_STOP=HIGH_WATCH_SEGMENTS.slice(0,HIGH_WATCH_CHECKPOINT_INDEX).reduce((d,v)=>d+v.length,0);
export const HIGH_WATCH_DISTANCE=HIGH_WATCH_SEGMENTS.reduce((d,v)=>d+v.length,0);
export const HIGH_WATCH_ID='high-watch';
export const HIGH_WATCH_SCOUT='Разведчик Иней';
export const highWatchAvailable=state=>(state?.highWatch?.stage??0)===0&&
 state?.northScout?.stage===4&&state?.level>=HIGH_WATCH_LEVEL;
export function highWatchObjective(state){
 const stage=state?.highWatch?.stage??0,e=state?.highWatchEscort;
 if(stage===0)return highWatchAvailable(state)?{title:'Полевой склад · Разведчик Иней',point:HIGH_WATCH_TRAIL[0]}:null;
 if(stage===3)return {title:'Кордон открыт',point:null};
 if(e?.waiting&&e.point)return {title:'Разведчик ждёт. Вернись к нему',point:e.point};
 if(stage===1&&e?.phase==='checkpoint')return {title:'Обойди ветровал и освободи трос',point:HIGH_WATCH_ROPE};
 if(stage===1)return {title:'Проведи Инея до ветровала',point:HIGH_WATCH_TRAIL[2]};
 return {title:e?.phase==='arrived'?'Поговори с Инеем у укрытия':'Проведи Инея до укрытия',point:HIGH_WATCH_TRAIL.at(-1)};
}
