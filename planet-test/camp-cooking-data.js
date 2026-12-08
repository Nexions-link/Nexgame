// Shared campfire recipes and exact spherical positions of existing fires.
import {FOREST_CAMP_FIRE_PROP,forestCampPoint,forestLocalPoint} from './whispering-forest.js?v=64669';

export const NARACHE_FIRE=Object.freeze({x:-6,z:7,range:3.8,name:'Костёр Нараче'});
const {lon,lat}=forestCampPoint(FOREST_CAMP_FIRE_PROP.dx,FOREST_CAMP_FIRE_PROP.dz);
export const SCOUT_FIRE=Object.freeze({...forestLocalPoint(lon,lat),range:3.8,name:'Костёр разведчиков'});
export const CAMP_COOKING_FIRES=Object.freeze([NARACHE_FIRE,SCOUT_FIRE]);
const direction=({x,z})=>{
 const d=Math.hypot(x,z);
 if(d<1e-8)return [0,0,1];
 const theta=d/261,scale=Math.sin(theta)/d;
 return [x*scale,z*scale,Math.cos(theta)];
};
const fireDirections=CAMP_COOKING_FIRES.map(fire=>[fire,...direction(fire),Math.cos(fire.range/261)]);
// With the player's normalized sphere direction, coverage matches the
// authoritative arc-distance check, including the farther forest camp.
export function campCookingFireAt(x,y,z){
 for(const [fire,a,b,c,threshold] of fireDirections)if(a*x+b*y+c*z>=threshold)return fire;
 return null;
}
export function nearestCookingFire(point){
 if(!Number.isFinite(point?.x)||!Number.isFinite(point?.z))return NARACHE_FIRE;
 const [x,y,z]=direction(point);
 const dot=(fire)=>x*fire[1]+y*fire[2]+z*fire[3];
 return dot(fireDirections[1])>dot(fireDirections[0])?SCOUT_FIRE:NARACHE_FIRE;
}
export const NARACHE_BROTH=Object.freeze({
 id:'naracheFishBroth',name:'Нарачская уха',healing:45,yield:1,skillRequired:0,
 ingredients:Object.freeze([
  Object.freeze({id:'naracheLakePerch',qty:1}),
  Object.freeze({id:'reedCarp',qty:1})
 ])
});
export const NARACHE_DACE=Object.freeze({
 id:'emberDace',name:'Елец на углях',healing:25,yield:2,skillRequired:3,
 ingredients:Object.freeze([Object.freeze({id:'silverfinDace',qty:1})])
});
export const CAMP_COOKING_CAP=10;
export const CAMP_COOKING_BATCH_MAX=5;
