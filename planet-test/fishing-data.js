// Original starter fishing content in the spherical camp's local metre chart.
export const FISHING_GUIDE=Object.freeze({x:9,z:21.5,range:4.7,name:'Тихий Камыш'});
export const FISHING_ROD='willowFishingRod';
export const FISHING_SKILL_CAP=25;
export const FISHING_GUIDE_QUEST=Object.freeze({
 title:'Первая поклёвка',item:'naracheLakePerch',count:2,xp:30,gold:4
});
const makeSpot=(id,x,z,waterX,waterZ,carpWeight)=>Object.freeze({
 id,x,z,waterX,waterZ,range:2.6,carpWeight
});
export const FISHING_SPOTS=Object.freeze([
 makeSpot('west-reeds',10.4,23.5,17,24,17),
 makeSpot('north-bank',29,12,29,16,30)
]);
