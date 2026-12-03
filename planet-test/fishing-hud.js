import {ITEM_CATALOG} from '../items.js';
import {FISHING_GUIDE,FISHING_GUIDE_QUEST,FISHING_ROD,FISHING_SKILL_CAP,FISHING_SPOTS} from './fishing-data.js?v=3';
import {LAKE_SURFACE,startHeightAt} from './start-zone.js?v=64621';

const Q=FISHING_GUIDE_QUEST;
const reasonText={
 fishing_too_early:'Рано! Дождись, пока поплавок нырнёт.',
 fishing_bite_missed:'Рыба сорвалась. Попробуй ещё раз.',
 fishing_moved:'Леска ослабла: стой на месте во время ловли.',
 fishing_combat:'Во время боя ловить нельзя.',
 fishing_mounted:'Сначала спешься.',
 fishing_rod_required:'Попроси удочку у Тихого Камыша.',
 fishing_requires_dry_land:'Для заброса встань на берег.',
 fishing_quest_not_ready:'Принеси двух окуней, которых поймал сам.',
 fishing_already_cast:'Удочка уже заброшена.',
 fishing_already_learned:'Ты уже умеешь ловить рыбу.',
 fishing_no_cast:'Сначала забрось удочку.',
 interaction_too_far:'Подойди ближе.',
 untrusted_interaction_context:'Для рыбалки нужен берег и выход из боя.',
 inventory_full:'В рюкзаке нет места.',
 stale_revision:'Сумка обновилась. Попробуй ещё раз.'
};
const within=(position,point,range)=>Math.hypot(position.x-point.x,position.z-point.z)<=range;

export function createFishingHud({document,send,readPosition,canShow,setVisual=()=>{},clock=Date.now}){
 const panel=document.getElementById('fishingHud'),label=document.getElementById('fishingHudTitle'),
  subtitle=document.getElementById('fishingHudDetail'),button=document.getElementById('fishingHudAction'),
  cancel=document.getElementById('fishingHudCancel');
 let progress={stage:0,skill:0,questFish:0},inventory=[],connected=false,
  phase='idle',activeSpot=null,busyUntil=0,feedback=null,action=null;
 const count=id=>inventory.reduce((n,item)=>n+(item?.id===id?item.qty:0),0);
 const notice=text=>{feedback={text,until:clock()+3600};};
 const idle=()=>{phase='idle';activeSpot=null;busyUntil=0;setVisual(null,phase);};
 function redraw(){
  if(!panel)return;
  action=null;
  if(!connected||!canShow()){panel.hidden=true;return;}
  const pos=readPosition(),now=clock();
  if(!pos||pos.radius!==261){panel.hidden=true;return;}
  const guide=within(pos,FISHING_GUIDE,FISHING_GUIDE.range-.12);
  const spot=FISHING_SPOTS.find(p=>within(pos,p,p.range-.12)&&startHeightAt(pos.x,pos.z)>LAKE_SURFACE);
  const hasRod=count(FISHING_ROD)>0;
  let title='Рыбалка',prompt='',info='';
  if(phase==='waiting'||phase==='bite'){
   prompt=phase==='bite'?'Подсечь!':'Ждём поклёвку…';
   info=phase==='bite'?'Поплавок нырнул!':'Держись на месте. Следи за поплавком.';
   action=['fishingReel'];
  }else if(guide&&(!progress.stage||!hasRod)){
   title=FISHING_GUIDE.name;
   prompt=progress.stage?'Взять новую удочку':'Взять удочку и задание';
   info=progress.stage?'Тихий Камыш заменит потерянную удочку.':'Первая поклёвка · поймай двух окуней у берега.';
   action=['fishingLearn'];
  }else if(guide&&progress.stage===1&&progress.questFish===Q.count&&count(Q.item)>=Q.count){
   title=Q.title;prompt='Сдать двух окуней';info='Тихий Камыш ждёт твой улов.';action=['fishingTurnIn'];
  }else if(spot&&hasRod&&progress.stage){
   title='Рыбалка на озере Нараче';prompt='Забросить';
   info=progress.stage===1?'Первая поклёвка · '+progress.questFish+'/'+Q.count+' окуня':'Выбери момент для подсечки.';
   action=['fishingCast',{spotId:spot.id}];
  }else if(guide&&progress.stage){
   title=Q.title;
   info=progress.stage===2?'Задание выполнено. Рыбу можно продать торговцу.':
    progress.questFish===Q.count?'Для сдачи нужны два окуня в сумке.':'Подойди к кромке воды напротив бирюзового круга.';
  }else if(!feedback||feedback.until<=now){panel.hidden=true;return;}
  panel.hidden=false;panel.dataset.phase=phase;
  label.textContent=title+(progress.skill&&title!==FISHING_GUIDE.name?' · '+progress.skill+'/'+FISHING_SKILL_CAP:'');
  subtitle.textContent=feedback?.until>now?feedback.text:info;
  button.hidden=!action;
  button.textContent=prompt;
  button.disabled=now<busyUntil;
  cancel.hidden=phase==='idle';
 }
 button?.addEventListener('click',()=>{
  if(!action||clock()<busyUntil)return;
  if(send(...action)){busyUntil=clock()+6500;redraw();}
  else{notice('Нет связи с игровым сервером.');redraw();}
 });
 cancel?.addEventListener('click',()=>{if(send('fishingCancel')){idle();redraw();}});
 return {
  redraw,
  setConnected(ok){connected=!!ok;if(!ok){idle();feedback=null;}redraw();},
  applyProgress(data){
   const q=data?.quests?.fishing;
   progress=q&&[1,2].includes(q.stage)?q:{stage:0,skill:0,questFish:0};
   inventory=Array.isArray(data?.inventory)?data.inventory:[];
   redraw();
  },
  onMessage(event){
   if(!event?.kind?.startsWith('fishing'))return false;
   busyUntil=0;
   if(event.kind==='fishingState'&&event.ok){
    if(event.phase==='waiting'||event.phase==='bite'){
     feedback=null;
     const spot=FISHING_SPOTS.find(p=>p.id===event.spotId);
     if(spot){phase=event.phase;activeSpot=spot;setVisual(activeSpot,phase);}
    }else{idle();if(event.reason)notice(reasonText[event.reason]||'Заброс отменён.');}
   }else if(!event.ok){
    if(event.reason!=='fishing_already_cast')idle();
    notice(reasonText[event.reason]||'Рыбалка пока недоступна.');
   }else{
    idle();
    if(event.kind==='fishingReel'&&event.item)
     notice('Улов: '+(ITEM_CATALOG[event.item.id]?.name||'рыба')+'! Навык: '+progress.skill+'/'+FISHING_SKILL_CAP+'.');
    else if(event.kind==='fishingTurnIn')notice('«Первая поклёвка» выполнена. Тихий Камыш благодарит тебя!');
    else if(event.kind==='fishingLearn')notice('Удочка в сумке. Подойди к берегу напротив бирюзового круга.');
   }
   redraw();return true;
  }
 };
}
