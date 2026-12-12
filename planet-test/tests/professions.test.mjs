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
 h.rpg.setWorldEngine({connected:true,economy:(kind,args)=>{sent.push({kind,...args});return true;}});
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
test('profession stepper updates requirements, sends a batch once and resets on recipe change',()=>{
 const h=harness({x:-6,z:9,authenticatedProfile:{nickname:'Повар Нараче',level:7,health:53,raceId:'hornfolk',classId:'warrior'}});
 const sent=[];
 h.rpg.setWorldEngine({connected:true,economy:(kind,args)=>{sent.push({kind,...args});return true;}});
 h.rpg.applyServerProgress({revision:2,level:7,health:53,resource:100,gold:1,experience:0,
  inventory:[{id:'naracheLakePerch',qty:4},{id:'reedCarp',qty:4},{id:'silverfinDace',qty:3}],
  quests:{fishing:{stage:2,skill:8,questFish:2},campCooking:{skill:3},campCookingReceipt:{serial:0}},
  equipment:{}},'welcome');
 h.get('professionsOpen').click();
 const body=h.get('mbody');
 descendants(body).filter(el=>el.attributes.role==='tab')[1].click();
 const find=key=>body.querySelector('.ngw-profession-'+key);
 const up=find('batch-up'),down=find('batch-down'),craft=find('cook');
 assert.equal(down.disabled,true);
 up.click();up.click();
 assert.equal(find('batch-number').textContent,'3');
 assert.match(find('batch-yield').textContent,/3 порции/);
 assert.equal(find('ingredients').querySelector('strong').textContent,'4 / 3');
 assert.equal(craft.disabled,false);
 up.click();up.click();
 assert.equal(up.disabled,true);assert.equal(craft.disabled,true);
 down.click();
 const recipes=descendants(body).filter(el=>el.className==='ngw-profession-recipe');
 recipes[1].click();
 assert.equal(find('batch-number').textContent,'1');
 find('batch-up').click();find('batch-up').click();
 assert.match(find('batch-yield').textContent,/6 порций/);
 find('cook').click();find('cook').click();
 assert.equal(sent.length,1);assert.equal(sent[0].batch,3);assert.equal(sent[0].kind,'cookNaracheDace');
 assert.equal(find('batch-up').disabled,true);
 h.rpg.onEconomyResult({kind:sent[0].kind,requestId:sent[0].requestId,applied:true,ok:true,item:{id:'emberDace',qty:6}});
 assert.match(find('feedback').textContent,/×6 в рюкзаке/);
});
test('Narache catch guide reflects server skills and browses both recipes without crafting',()=>{
 const h=harness({x:20,z:20,authenticatedProfile:{nickname:'Рыбак Нараче',level:7,health:53,raceId:'hornfolk',classId:'warrior'}});
 const sent=[];
 h.rpg.setWorldEngine({connected:true,economy:(kind,args)=>{sent.push({kind,...args});return true;}});
 const body=h.get('mbody'),getGuide=()=>body.querySelector('.ngw-catch-guide'),findLinks=()=>descendants(body).filter(el=>el.className==='ngw-catch-recipe');
 const progress=(revision,fishing)=>h.rpg.applyServerProgress({revision,level:7,health:53,resource:100,gold:1,experience:0,inventory:[],
  quests:fishing?{fishing}: {},equipment:{}},'welcome');
 progress(2);
 h.get('professionsOpen').click();
 assert.equal(getGuide(),null);
 progress(3,{stage:1,skill:7,questFish:1});
 let details=()=>descendants(getGuide()).filter(el=>el.tagName?.toUpperCase()==='P').map(el=>el.textContent).join(' ');
 assert.match(details(),/30%.*17%.*навыка рыбалки 8/);
 progress(4,{stage:2,skill:8,questFish:2});
 assert.match(details(),/10% при успешной подсечке/);
 findLinks()[2].click();
 assert.match(body.querySelector('.ngw-profession-recipe-title').children[1].textContent,/Елец на углях/);
 descendants(body).filter(el=>el.attributes.role==='tab')[0].click();
 findLinks()[1].click();
 assert.match(body.querySelector('.ngw-profession-recipe-title').children[1].textContent,/Нарачская уха/);
 assert.equal(body.querySelector('.ngw-profession-batch-number').textContent,'1');
 assert.deepEqual(sent,[]);
});
