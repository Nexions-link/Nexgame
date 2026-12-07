// Original starter fishing content in the spherical camp's local metre chart.
export const FISHING_GUIDE=Object.freeze({x:9,z:21.5,range:4.7,name:'Тихий Камыш'});
export const FISHING_ROD='willowFishingRod';
export const FISHING_SKILL_CAP=25;
export const NARACHE_FISH=Object.freeze({
 perch:'naracheLakePerch',carp:'reedCarp',dace:'silverfinDace'
});
export const NARACHE_CARP_CHANCE=Object.freeze({reeds:30,other:17});
export const NARACHE_DACE_SKILL=8;
export function naracheDaceChance(skill){return skill>=NARACHE_DACE_SKILL?10:0;}

export const FISHING_GUIDE_QUEST=Object.freeze({
 title:'Первая поклёвка',item:NARACHE_FISH.perch,count:2,xp:30,gold:4
});
const makeSpot=(id,x,z,waterX,waterZ,carpWeight)=>Object.freeze({
 id,x,z,waterX,waterZ,range:1.6,carpWeight
});
export const FISHING_SPOTS=Object.freeze([
 makeSpot('west-reeds',15.75,22,18,22,NARACHE_CARP_CHANCE.other),
 makeSpot('north-bank',29,14,29,16,NARACHE_CARP_CHANCE.reeds)
]);
