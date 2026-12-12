import {SMOKED_PERCH,SMOKEHOUSE_MAX_BATCH} from './narache-smokehouse.js?v=64686';
import {FISHING_GUIDE,FISHING_GUIDE_QUEST,FISHING_ROD,FISHING_SKILL_CAP,NARACHE_FISH,NARACHE_CARP_CHANCE,NARACHE_DACE_SKILL,naracheDaceChance} from './fishing-data.js?v=64663';
import {NARACHE_BROTH,NARACHE_DACE,CAMP_COOKING_CAP,CAMP_COOKING_BATCH_MAX} from './camp-cooking-data.js?v=64669';
import {createItemIcon} from './inventory-art.js?v=64686';

export const COOKING_UI_RECIPES=Object.freeze([
 Object.freeze({food:NARACHE_BROTH,cook:'cookNaracheBroth',eat:'eatNaracheBroth',fish:['Окунь','карп']}),
 Object.freeze({food:NARACHE_DACE,cook:'cookNaracheDace',eat:'eatNaracheDace',fish:['Елец']})
]);

export const SMOKED_UI_RECIPE=Object.freeze({
 food:Object.freeze({...SMOKED_PERCH,yield:1,ingredients:Object.freeze([{id:SMOKED_PERCH.ingredient,qty:1}])}),
 cook:'loadSmoker',eat:'eatSmokedPerch',smoke:true
});
const ALL_RECIPES=Object.freeze([...COOKING_UI_RECIPES,SMOKED_UI_RECIPE]);
function smokingUiBlock({smoke,learned,connected,skill,count},batch){
 if(smoke?.pending)return 'Ждём ответ сервера.';
 if(!learned)return 'Сначала заверши задание «Первая поклёвка».';
 if(skill<SMOKED_PERCH.skillRequired)return 'Нужен навык кулинарии '+SMOKED_PERCH.skillRequired+'.';
 if(smoke?.phase==='smoking')return 'Коптится · '+smoke.seconds+' с. Можно уйти рыбачить.';
 if(!connected)return 'Нужно подключение к игровому серверу.';
 if(!smoke?.near)return 'Коптильня у озера Нараче, рядом с камышами.';
 if(!smoke.resting)return 'Готовить можно только вне боя.';
 if(smoke.phase==='empty'&&count(SMOKED_PERCH.ingredient)<batch)return 'Не хватает окуней.';
 return '';
}

// These are display/dispatch prerequisites only. The server still validates
// world position, session, ingredients, capacity and the cooking receipt.
export function cookingUiBlock(food,{connected,learned,near,resting,skill,count,pending},batch=1){
 if(pending)return 'Ждём ответ сервера.';
 if(!learned)return 'Сначала заверши задание «Первая поклёвка».';
 if(skill<food.skillRequired)return 'Нужен навык кулинарии '+food.skillRequired+'.';
 if(food.ingredients.some(({id,qty})=>count(id)<qty*batch))return 'Не хватает ингредиентов.';
 if(!connected)return 'Нужно подключение к игровому серверу.';
 if(!near)return 'Подойди к костру Нараче или разведчиков.';
 if(!resting)return 'Готовить можно только вне боя.';
 return '';
}

const SECTIONS=Object.freeze([['fishing','Рыбалка'],['cooking','Кулинария']]);
const clampSkill=(n,cap)=>Math.max(0,Math.min(cap,Number(n)||0));

export function createProfessionsPanel({document,items,cook,smokehouse=()=>{}}){
 let selectedSection='fishing',recipeIndex=0,batch=1,signature='';
 let nav,work,feedback,view,skillLabel,skillBar,tabs,recipeButtons=[],ingredientCounts=[],cookButton,cookHint,batchDown,batchUp,batchReadout,batchYield,quantity,req;
 let outcome='';
 function node(tag,className,text){
  const n=document.createElement(tag);if(className)n.className=className;
  if(text!==undefined)n.textContent=text;return n;
 }
 function icon(id){return createItemIcon(document,id,items[id],'ngw-profession-icon');}
 function button(className,label){
  const b=node('button',className,label);b.type='button';return b;
 }
 function useSection(section,focus=true){
  if(selectedSection!==section){selectedSection=section;signature='';view?.replaceChildren();}
  if(focus)tabs?.find(b=>b.dataset.profession===section)?.focus?.();
 }
 function renderCatchGuide(skill,onRecipe){
  const card=node('article','ngw-profession-card ngw-catch-guide');
  card.setAttribute('aria-label','Улов Нараче');
  const daceChance=naracheDaceChance(skill),{reeds,other}=NARACHE_CARP_CHANCE;
  const list=node('ul','ngw-catch-list');
  const entries=[
   [NARACHE_FISH.perch,'По всему берегу · для «Первой поклёвки».'],
   [NARACHE_FISH.carp,`У камышей на севере — ${reeds}%, в других местах — ${other}%.`],
   [NARACHE_FISH.dace,daceChance?`По всему берегу · ${daceChance}% при успешной подсечке.`:`Начинает попадаться с навыка рыбалки ${NARACHE_DACE_SKILL}.`]
  ];
  for(const [id,note] of entries){
   const item=node('li'),info=node('div','ngw-catch-info');
   info.append(node('h4','',items[id].name),node('p','',note));
   const index=COOKING_UI_RECIPES.findIndex(({food})=>food.ingredients.some(ingredient=>ingredient.id===id));
   if(index!==-1){
    const link=button('ngw-catch-recipe',COOKING_UI_RECIPES[index].food.name+' →');
    link.addEventListener('click',()=>onRecipe(index));info.append(link);
   }
   item.append(icon(id),info);list.append(item);
  }
  card.append(node('h3','','Улов Нараче'),list);return card;
 }
 function mount(body,onChange){
  signature='';const root=node('div','ngw-professions');
  nav=node('div','ngw-profession-tabs');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Профессии');
  tabs=SECTIONS.map(([id,label],i)=>{
   const b=button('ngw-profession-tab');b.dataset.profession=id;b.id='ngw-profession-tab-'+id;
   b.setAttribute('role','tab');b.setAttribute('aria-controls','ngw-profession-page');
   b.append(icon(id==='fishing'?FISHING_ROD:NARACHE_BROTH.id),node('span','',label));
   b.addEventListener('click',()=>{useSection(id);onChange();});
   b.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();useSection(SECTIONS[e.key==='Home'?0:e.key==='End'?1:1-i][0]);onChange();
   });return b;
  });nav.append(...tabs);
  const title=node('div','ngw-profession-skill');
  skillLabel=node('strong','');skillBar=node('progress','');
  title.append(skillLabel,skillBar);
  view=node('div','ngw-profession-page');view.id='ngw-profession-page';view.setAttribute('role','tabpanel');
  feedback=node('p','ngw-profession-feedback');feedback.setAttribute('aria-live','polite');
  root.append(nav,title,view,feedback);body.replaceChildren(root);
 }
 function status(message){outcome=message||'';if(feedback)feedback.textContent=outcome;}
 function update(body,data){
  if(!view||!body.querySelector('.ngw-professions'))mount(body,()=>update(body,data.refresh()));
  const stage=data.fishing?.stage||0,learned=stage===2;
  const fishing=selectedSection==='fishing';
  for(const tab of tabs){
   const active=tab.dataset.profession===selectedSection;
   tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
  }
  const cap=fishing?FISHING_SKILL_CAP:CAMP_COOKING_CAP;
  const skill=clampSkill(fishing?data.fishing?.skill:data.skill,cap);
  const ready=fishing?stage>0:learned;
  const skillText=(fishing?'Рыбалка':'Кулинария')+' · '+(ready?skill+' / '+cap:'Не изучено');
  if(skillLabel.textContent!==skillText)skillLabel.textContent=skillText;
  if(skillBar.max!==cap)skillBar.max=cap;
  if(skillBar.value!==skill)skillBar.value=skill;
  skillBar.setAttribute('aria-label',skillText);
  view.setAttribute('aria-labelledby','ngw-profession-tab-'+selectedSection);
  if(feedback.textContent!==outcome)feedback.textContent=outcome;
  const recipe=ALL_RECIPES[recipeIndex];
  const nextSignature=fishing?'fishing:'+stage+':'+(data.fishing?.questFish||0)+':'+naracheDaceChance(skill):'cooking:'+recipeIndex;
  if(signature!==nextSignature){
   signature=nextSignature;view.replaceChildren();
   if(fishing){
    const box=node('article','ngw-profession-card');
    const header=node('div','ngw-profession-recipe-title');
    header.append(icon(FISHING_ROD),node('h3','','Первая поклёвка'));
    const instruction=stage===0?'Рыбак у озера Нараче, '+FISHING_GUIDE.name+', выдаст тебе удочку.':
     stage===1?'Поймай у берега и принеси Тихому Камышу '+FISHING_GUIDE_QUEST.count+' нарачских окуней.':
     'Подойди к берегу Нараче с удочкой. Забрасывай, жди поклёвки и вовремя подсекай.';
    box.append(header,node('p','',instruction));
    if(stage===1)box.append(node('p','ngw-profession-muted','Поймано: '+Math.min(Number(data.fishing?.questFish)||0,FISHING_GUIDE_QUEST.count)+' / '+FISHING_GUIDE_QUEST.count));
    if(stage===2)box.append(node('p','ngw-profession-muted','«Первая поклёвка» выполнена. У костра доступна кулинария.'));
    if(stage!==2)view.append(box);
    if(stage>0)view.append(renderCatchGuide(skill,index=>{
     recipeIndex=index;batch=1;useSection('cooking',false);
     update(body,data.refresh());body.scrollTop=0;recipeButtons[index]?.focus?.();
    }));
    if(stage===2)view.append(box);
   }else{
    work=node('div','ngw-profession-recipes');
    const chooser=node('div','ngw-profession-list');chooser.setAttribute('role','group');chooser.setAttribute('aria-label','Рецепты');
    recipeButtons=ALL_RECIPES.map(({food},i)=>{
     const b=button('ngw-profession-recipe');b.dataset.recipe=String(i);
     if(ALL_RECIPES[i].smoke)b.dataset.station='smokehouse';
     b.append(icon(food.id),node('span','',food.name));
     b.setAttribute('aria-pressed',String(i===recipeIndex));
     b.addEventListener('click',()=>{if(recipeIndex!==i){recipeIndex=i;batch=1;}update(body,data.refresh());recipeButtons[i]?.focus?.();});return b;
    });
    chooser.append(...recipeButtons);
    const card=node('article','ngw-profession-card');
    const heading=node('div','ngw-profession-recipe-title');
    heading.append(icon(recipe.food.id),node('h3','',recipe.food.name));
    card.append(heading,node('p','','До '+recipe.food.healing+' здоровья за порцию вне боя.'));
    req=node('ul','ngw-profession-ingredients');
    ingredientCounts=recipe.food.ingredients.map(({id,qty})=>{
     const row=node('li'),count=node('strong');
     row.append(icon(id),node('span','',items[id].name),count);req.append(row);
     return {id,qty,count,row};
    });
    quantity=node('div','ngw-profession-batch');quantity.setAttribute('role','group');quantity.setAttribute('aria-label','Количество приготовлений');
    batchDown=button('ngw-profession-batch-down','−');batchDown.setAttribute('aria-label','Уменьшить количество');
    batchUp=button('ngw-profession-batch-up','+');batchUp.setAttribute('aria-label','Увеличить количество');
    batchReadout=node('output','ngw-profession-batch-number');batchReadout.setAttribute('aria-label','Приготовлений');
    batchYield=node('p','ngw-profession-batch-yield');batchYield.setAttribute('aria-live','polite');
    const change=step=>{batch=Math.max(1,Math.min(recipe.smoke?SMOKEHOUSE_MAX_BATCH:CAMP_COOKING_BATCH_MAX,batch+step));update(body,data.refresh());};
    batchDown.addEventListener('click',()=>change(-1));batchUp.addEventListener('click',()=>change(1));
    quantity.append(batchDown,batchReadout,batchUp);
    cookButton=button('ngw-profession-cook','Приготовить');
    cookHint=node('small','ngw-profession-muted');cookHint.id='ngw-profession-cook-hint';
    cookButton.setAttribute('aria-describedby',cookHint.id);
    cookButton.addEventListener('click',()=>{
     const current=data.refresh();
     if(recipe.smoke){
      if(smokingUiBlock(current,batch))return;
      if(current.smoke?.phase==='ready')smokehouse('collect');
      else smokehouse('load',batch);
     }else cook(recipe.cook,batch);
    });
    card.append(quantity,batchYield,req,cookHint,cookButton);work.append(chooser,card);view.append(work);
   }
  }
  if(!fishing){
   for(const [i,b] of recipeButtons.entries()){
    const unlocked=learned&&data.skill>=ALL_RECIPES[i].food.skillRequired;
    b.dataset.learned=String(unlocked);
   }
   const smoke=recipe.smoke?data.smoke:null;
   const loaded=recipe.smoke&&['smoking','ready'].includes(smoke?.phase);
   const maxBatch=recipe.smoke?SMOKEHOUSE_MAX_BATCH:CAMP_COOKING_BATCH_MAX;
   const portions=loaded?smoke.portions:recipe.food.yield*batch;
   quantity.hidden=!!loaded;req.hidden=!!loaded;
   const quantityText=String(batch),yieldText='На выходе: '+portions+' '+(portions===1?'порция':portions<=4?'порции':'порций');
   if(batchReadout.textContent!==quantityText)batchReadout.textContent=quantityText;
   if(batchYield.textContent!==yieldText)batchYield.textContent=yieldText;
   batchDown.disabled=!!(recipe.smoke?smoke?.pending:data.pending)||batch===1;
   batchUp.disabled=!!(recipe.smoke?smoke?.pending:data.pending)||batch===maxBatch;
   for(const {id,qty,count,row} of ingredientCounts){
    const have=data.count(id),needed=qty*batch,label=have+' / '+needed;
    if(count.textContent!==label)count.textContent=label;
    row.dataset.missing=String(have<needed);
   }
   const block=recipe.smoke?smokingUiBlock({...data,learned},batch):cookingUiBlock(recipe.food,{...data,learned},batch);
   const label=block||(recipe.smoke?(loaded?'Готово. Забери порции.':'45 с на партию. Можно рыбачить, пока она готовится.'):
    data.fireName?'Место: '+data.fireName:'Можно готовить у костра.');
   if(cookHint.textContent!==label)cookHint.textContent=label;
   const pending=recipe.smoke?smoke?.pending:data.pending===recipe.cook;
   const txt=pending?'Ждём…':recipe.smoke?(smoke?.phase==='smoking'?'Коптится':loaded?'Забрать порции':'Заложить окуней'):'Приготовить';
   if(cookButton.textContent!==txt)cookButton.textContent=txt;
   if(cookButton.disabled!==!!block)cookButton.disabled=!!block;
  }
 }
 return {update,status,selectSmokehouse(){recipeIndex=ALL_RECIPES.length-1;batch=1;useSection('cooking',false);},focus:()=>tabs?.find(b=>b.dataset.profession===selectedSection)?.focus?.()};
}
