// Shared campfire recipes and starter-camp position in local metres.
export const NARACHE_FIRE=Object.freeze({x:-6,z:7,range:3.8,name:'Костёр Нараче'});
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
