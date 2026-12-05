import test from 'node:test';
import assert from 'node:assert/strict';
import {harness,descendants} from './harness.mjs';
import {cookingUiBlock,COOKING_UI_RECIPES} from '../professions-panel.js';
import {interfaceShortcut} from '../interface-shortcuts.js';

const [broth,dace]=COOKING_UI_RECIPES.map(recipe=>recipe.food);
test('K opens professions without trapping typing; recipe UI gates never derive from HUD visibility',()=>{
 assert.equal(interfaceShortcut({key:'л',code:'KeyK'}),'professions');
 assert.equal(interfaceShortcut({key:'k',target:{tagName:'INPUT'}}),null);
 const base={connected:true,learned:true,near:true,resting:true,skill:3,count:()=>1,pending:null};
 assert.equal(cookingUiBlock(broth,base),'');
 assert.equal(cookingUiBlock(dace,base),'');
 assert.match(cookingUiBlock(broth,{...base,connected:false}),/сервер/);
 assert.match(cookingUiBlock(broth,{...base,learned:false}),/поклёвка/);
 assert.match(cookingUiBlock(broth,{...base,near:false}),/костру/);
 assert.match(cookingUiBlock(broth,{...base,resting:false}),/боя/);
 assert.match(cookingUiBlock(dace,{...base,skill:2}),/навык/);
 assert.match(cookingUiBlock(dace,{...base,count:()=>0}),/ингредиентов/);
 assert.match(cookingUiBlock(dace,{...base,pending:'cookNaracheBroth'}),/Ждём/);
});
test('UI uses real skill and materials, sends one existing receipt even with hidden HUD, then refreshes in place',()=>{
 const h=harness({x:-6,z:9,authenticatedProfile:{nickname:'Повар Нараче',level:7,health:53,raceId:'hornfolk',classId:'warrior'}});
 const sent=[];
 h.rpg.setMultiplayer({connected:true,economy:(kind,args)=>{sent.push({kind,...args});return true;}});
 const bag=[{id:'naracheLakePerch',qty:1},{id:'reedCarp',qty:1},{id:'silverfinDace',qty:1}];
 const fromServer=(inventory,skill,serial=0)=>{
  h.rpg.applyServerProgress({revision:serial+1,level:7,health:53,resource:100,gold:1,experience:0,inventory,
   quests:{fishing:{stage:2,skill:8,questFish:2},campCooking:{skill},campCookingReceipt:{serial}},
   equipment:{}},serial?'cookNaracheBroth':'welcome');
 };
 fromServer(bag,2);
 h.get('professionsOpen').click();
 const body=h.get('mbody');
 const tabs=()=>descendants(body).filter(el=>el.attributes.role==='tab');
 const recipes=()=>descendants(body).filter(el=>el.className==='ngw-profession-recipe');
 const craft=()=>body.querySelector('.ngw-profession-cook');
 assert.equal(h.get('mtitle').textContent,'Профессии');
 assert.match(body.querySelector('.ngw-profession-skill').children[0].textContent,/8 \/ 25/);
 tabs()[1].click();recipes()[1].click();
 assert.equal(craft().disabled,true);
 assert.match(body.querySelector('small').textContent,/3/);
 recipes()[0].click();
 assert.equal(craft().disabled,false);
 assert.equal(h.get('campCooking').hidden,true);
 craft().click();craft().click();
 assert.equal(sent.length,1);
 assert.equal(sent[0].kind,'cookNaracheBroth');assert.equal(sent[0].serial,1);
 const stableButton=craft();
 fromServer([{id:'silverfinDace',qty:1},{id:'naracheFishBroth',qty:1}],3,1);
 h.rpg.onEconomyResult({kind:sent[0].kind,requestId:sent[0].requestId,applied:true,ok:true});
 assert.equal(craft(),stableButton);
 assert.match(body.querySelector('.ngw-profession-skill').children[0].textContent,/3 \/ 10/);
 assert.match(body.querySelector('.ngw-profession-feedback').textContent,/в рюкзаке/);
 assert.equal(craft().disabled,true);
 recipes()[1].click();assert.equal(craft().disabled,false);
 h.position(40,40);h.rpg.paintCooking();
 assert.equal(craft().disabled,true);craft().click();
 assert.equal(sent.length,1);
});
