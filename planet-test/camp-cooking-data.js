// Shared first recipe and the existing starter-camp fire, in local metres.
export const NARACHE_FIRE=Object.freeze({x:-6,z:7,range:3.8,name:'Костёр Нараче'});
export const NARACHE_BROTH=Object.freeze({
 id:'naracheFishBroth',name:'Нарачская уха',healing:45,
 ingredients:Object.freeze([
  Object.freeze({id:'naracheLakePerch',qty:1}),
  Object.freeze({id:'reedCarp',qty:1})
 ])
});
export const CAMP_COOKING_CAP=10;
