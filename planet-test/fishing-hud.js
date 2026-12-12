import {ITEM_CATALOG} from '../items.js?v=64686';
import {FISHING_GUIDE,FISHING_GUIDE_QUEST,FISHING_ROD,FISHING_SKILL_CAP} from './fishing-data.js?v=3';
import {fishingShore} from './fishing-shore.js?v=64663';

const Q=FISHING_GUIDE_QUEST;
const reasonText={
 fishing_too_early:'Рано! Дождись, пока поплавок нырнёт.',
 fishing_bite_missed:'Рыба сорвалась. Попробуй ещё раз.',
 fishing_moved:'Рыбалка окончена: ты отошёл от стульчика.',
 fishing_combat:'Во время боя ловить нельзя.',
 fishing_mounted:'Сначала спешься.',
 fishing_rod_required:'Попроси удочку у Тихого Камыша.',
 fishing_requires_shore:'Подойди к воде и встань на сухой берег.',
 fishing_quest_not_ready:'Принеси двух окуней, которых поймал сам.',
 fishing_already_cast:'Удочка уже заброшена.',
 fishing_already_learned:'Ты уже умеешь ловить рыбу.',
 fishing_not_seated:'Сначала начни рыбалку.',
 fishing_seating:'Подожди, пока герой сядет.',
 fishing_no_cast:'Сначала забрось удочку.',
 interaction_too_far:'Подойди ближе.',
 untrusted_interaction_context:'Для рыбалки нужен берег и выход из боя.',
 inventory_full:'В рюкзаке нет места.',
 stale_revision:'Сумка обновилась. Попробуй ещё раз.'
};
const within=(position,point,range)=>Math.hypot(position.x-point.x,position.z-point.z)<=range;

export function createFishingHud({document,send,readPosition,canShow,canStart=()=>true,setVisual=()=>{},clock=Date.now}){
 const panel=document.getElementById('fishingHud'),label=document.getElementById('fishingHudTitle'),
  subtitle=document.getElementById('fishingHudDetail'),button=document.getElementById('fishingHudAction'),
  cancel=document.getElementById('fishingHudCancel');
 let progress={stage:0,skill:0,questFish:0},inventory=[],connected=false,
  phase='idle',busyUntil=0,readyAt=0,feedback=null,action=null;
 const count=id=>inventory.reduce((n,item)=>n+(item?.id===id?item.qty:0),0);
 const notice=text=>{feedback={text,until:clock()+3600};};
 const idle=()=>{phase='idle';busyUntil=0;readyAt=0;setVisual(null,phase);};
 function redraw(){
  if(!panel)return;
  action=null;
  if(!connected||!canShow()){panel.hidden=true;return;}
  const pos=readPosition(),now=clock();
  if(!pos||pos.radius!==261){panel.hidden=true;return;}
  const guide=within(pos,FISHING_GUIDE,FISHING_GUIDE.range-.12);
  const shore=!guide&&fishingShore(pos.x,pos.z);
  const hasRod=count(FISHING_ROD)>0;
  let title='Рыбалка',prompt='',info='';
  if(phase==='waiting'||phase==='bite'){
   prompt=phase==='bite'?'Подсечь!':'Ждём поклёвку…';
   info=phase==='bite'?'Поплавок нырнул!':'Следи за поплавком.';
   action=['fishingReel'];
  }else if(phase==='seated'){
   title='Рыбалка на озере Нараче';
   prompt=now<readyAt?'Готовим удочку…':'Забросить';
   action=['fishingCast'];
   info=progress.stage===1?'Первая поклёвка · '+progress.questFish+'/'+Q.count+' окуня':'Забрось удочку и дождись поклёвки.';
  }else if(guide&&(!progress.stage||!hasRod)){
   title=FISHING_GUIDE.name;
   prompt=progress.stage?'Взять новую удочку':'Взять удочку и задание';
   info=progress.stage?'Тихий Камыш заменит потерянную удочку.':'Первая поклёвка · поймай двух окуней у берега.';
   action=['fishingLearn'];
  }else if(guide&&progress.stage===1&&progress.questFish===Q.count&&count(Q.item)>=Q.count){
   title=Q.title;prompt='Сдать двух окуней';info='Тихий Камыш ждёт твой улов.';action=['fishingTurnIn'];
  }else if(shore&&hasRod&&progress.stage&&canStart()){
   title='Рыбалка на озере Нараче';prompt='Начать рыбалку';
   info='Поставь стульчик и приготовь удочку.';
   action=['fishingPrepare'];
  }else if(guide&&progress.stage){
   title=Q.title;
   info=progress.stage===2?'Задание выполнено. Рыбу можно продать торговцу.':
    progress.questFish===Q.count?'Для сдачи нужны два окуня в сумке.':'Найди удобное место на сухом берегу озера.';
  }else if(!feedback||feedback.until<=now){panel.hidden=true;return;}
  panel.hidden=false;panel.dataset.phase=phase;
  label.textContent=title+(progress.skill&&title!==FISHING_GUIDE.name?' · '+progress.skill+'/'+FISHING_SKILL_CAP:'');
  subtitle.textContent=feedback?.until>now?feedback.text:info;
  button.hidden=!action;
  button.textContent=prompt;
  button.disabled=now<busyUntil||(phase==='seated'&&now<readyAt);
  cancel.hidden=phase==='idle';
 }
 button?.addEventListener('click',()=>{
  if(!action||button.disabled)return;
  if(send(...action)){busyUntil=clock()+6500;redraw();}
  else{notice('Нет связи с игровым сервером.');redraw();}
 });
 function stand(){
  if(phase==='idle')return;
  send('fishingCancel');
  idle();redraw();
 }
 cancel?.addEventListener('click',stand);
 return {
  redraw,stand,
  get seated(){return phase!=='idle';},
  setConnected(ok){connected=!!ok;if(!ok){idle();feedback=null;}redraw();},
  applyProgress(data){
   const q=data?.quests?.fishing;
   progress=q&&[1,2].includes(q.stage)?q:{stage:0,skill:0,questFish:0};
   inventory=Array.isArray(data?.inventory)?data.inventory:[];
   if(phase!=='idle'&&!count(FISHING_ROD))stand();
   redraw();
  },
  onMessage(event){
   if(!event?.kind?.startsWith('fishing'))return false;
   busyUntil=0;
   if(event.kind==='fishingState'&&event.ok){
    if(['seated','waiting','bite'].includes(event.phase)&&
       Number.isFinite(event.spot?.waterX)&&Number.isFinite(event.spot?.waterZ)){
     const first=phase==='idle';
     phase=event.phase;
     if(first)readyAt=clock()+600;
     feedback=null;
     setVisual(event.spot,phase);
     if(event.reason)notice(reasonText[event.reason]||'Попробуй ещё раз.');
    }else{idle();if(event.reason)notice(reasonText[event.reason]||'Рыбалка окончена.');}
   }else if(!event.ok){
    if(['fishing_not_seated','fishing_moved','fishing_mounted','fishing_combat','fishing_requires_shore','fishing_rod_required'].includes(event.reason)){
     stand();
    }else if(event.kind==='fishingReel'&&phase!=='idle'){
     phase='seated';readyAt=clock()+300;setVisual(null,'recover');
    }
    notice(reasonText[event.reason]||'Рыбалка пока недоступна.');
   }else if(event.kind==='fishingReel'){
    if(phase!=='idle'){phase='seated';readyAt=clock()+460;setVisual(null,'haul');}
    if(event.item)notice('Улов: '+(ITEM_CATALOG[event.item.id]?.name||'рыба')+'! Навык: '+progress.skill+'/'+FISHING_SKILL_CAP+'.');
   }else if(event.kind==='fishingTurnIn')notice('«Первая поклёвка» выполнена. Тихий Камыш благодарит тебя!');
   else if(event.kind==='fishingLearn')notice('Удочка в сумке. Подойди к воде.');
   redraw();return true;
  }
 };
}
