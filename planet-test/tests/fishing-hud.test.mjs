import test from 'node:test';
import assert from 'node:assert/strict';
import {FISHING_GUIDE,FISHING_ROD,FISHING_SPOTS} from '../fishing-data.js';
import {createFishingHud} from '../fishing-hud.js';
import {questWaypoint} from '../starter-quest-guidance.js';

test('after accepting First Bite the cast control follows the dry bank, not the trainer',()=>{
 const nodes=new Map();
 const document={getElementById(id){
  if(!nodes.has(id))nodes.set(id,{dataset:{},addEventListener(_,fn){this.click=fn;}});
  return nodes.get(id);
 }};
 let pos=FISHING_GUIDE;
 const sent=[],visuals=[];let now=1000;
 const hud=createFishingHud({document,readPosition:()=>({...pos,radius:261}),
  canShow:()=>true,clock:()=>now,setVisual:(...event)=>visuals.push(event),send:(...event)=>{sent.push(event);return true;}});
 const action=nodes.get('fishingHudAction');
 hud.setConnected(true);
 assert.equal(action.textContent,'Взять удочку и задание');
 action.click();
 const fishing={stage:1,skill:1,questFish:0},inventory=[{id:FISHING_ROD,qty:1}];
 hud.applyProgress({quests:{fishing},inventory});
 hud.onMessage({kind:'fishingLearn',ok:true});
 assert.equal(action.hidden,true);
 action.click();
 assert.deepEqual(sent,[['fishingLearn']]);

 const [west]=FISHING_SPOTS;
 assert.deepEqual(questWaypoint('first-bite',{fishing},inventory,pos),
  {title:'Место ловли',x:west.x,z:west.z});
 pos={x:west.x+1.4,z:west.z};hud.redraw();
 assert.equal(action.hidden,true);
 pos=west;hud.redraw();
 assert.equal(action.hidden,false);
 assert.equal(action.textContent,'Начать рыбалку');
 action.click();
 assert.deepEqual(sent.at(-1),['fishingPrepare']);
 hud.onMessage({kind:'fishingState',ok:true,phase:'seated',spot:{waterX:18,waterZ:22}});
 assert.equal(hud.seated,true);
 assert.equal(visuals.at(-1)[1],'seated');
 assert.equal(action.disabled,true);
 now+=650;hud.redraw();
 assert.equal(action.textContent,'Забросить');
 action.click();
 assert.deepEqual(sent.at(-1),['fishingCast']);
 hud.onMessage({kind:'fishingState',ok:true,phase:'waiting',spot:{waterX:18,waterZ:22}});
 hud.onMessage({kind:'fishingState',ok:true,phase:'bite',spot:{waterX:18,waterZ:22}});
 assert.equal(action.textContent,'Подсечь!');
 action.click();
 assert.deepEqual(sent.at(-1),['fishingReel']);
 hud.onMessage({kind:'fishingReel',ok:true,item:{id:'naracheLakePerch'}});
 assert.equal(visuals.at(-1)[1],'haul');
 assert.equal(hud.seated,true);
 nodes.get('fishingHudCancel').click();
 assert.deepEqual(sent.at(-1),['fishingCancel']);
 assert.equal(hud.seated,false);
});
