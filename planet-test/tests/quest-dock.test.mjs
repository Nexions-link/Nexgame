import test from 'node:test';
import assert from 'node:assert/strict';
import {isQuestDock,isQuestSpeakerInReach,positionQuestDock,questDockAllowsWorld} from '../quest-dock.js';
import {INTERACTION_RANGE} from '../interaction-targeting.js';

test('quest windows alone preserve world input when open',()=>{
 for(const kind of ['quests','mentor','herbalist','banditQuest','expedition'])
  assert.ok(isQuestDock(kind)&&questDockAllowsWorld({hidden:false,dataset:{kind}}));
 for(const kind of ['merchant','bag','chest','party','menu','combat']){
  assert.ok(!isQuestDock(kind)&&!questDockAllowsWorld({hidden:false,dataset:{kind}}));
  assert.ok(questDockAllowsWorld({hidden:true,dataset:{kind}}));
 }
});

test('speaker actions respect the existing range, kind and visibility',()=>{
 for(const kind of ['mentor','herbalist','expedition','banditQuest']){
  const entity={kind,root:{visible:true}}, edge=INTERACTION_RANGE[kind];
  assert.ok(isQuestSpeakerInReach(entity,kind,()=>edge));
  assert.ok(!isQuestSpeakerInReach(entity,kind,()=>edge+.01));
  assert.ok(!isQuestSpeakerInReach(entity,'quests',()=>0));
  assert.ok(!isQuestSpeakerInReach(entity,kind,()=>NaN));
  entity.root.visible=false;assert.ok(!isQuestSpeakerInReach(entity,kind,()=>0));
 }
});

test('portrait dock starts below the HUD and ends above the controls',()=>{
 const b={hudTop:[10,163],top:[99,177],planetVersionBadge:[145,176],stick:[520,608,92],
  actionsBar:[665,713],hotbarUtilities:[610,648]};
 const values={};
 const modal={style:{setProperty:(k,v)=>values[k]=parseInt(v,10)},classList:{toggle:(k,v)=>values[k]=v}};
 const doc={getElementById:id=>{const [top,bottom,right=200]=b[id];return {getBoundingClientRect:()=>({top,bottom,height:bottom-top,right})};}};
 positionQuestDock(modal,doc,734,393);
 assert.equal(values['--quest-dock-top'],185);
 assert.equal(values['--quest-dock-height']+values['--quest-dock-top'],512);
 assert.equal(values['quest-dock-tight'],false);
 b.stick=[290,380,92];
 positionQuestDock(modal,doc,490,320);
 assert.equal(values['quest-dock-tight'],true);
 assert.equal(values['--quest-dock-stick-end'],92);
});
