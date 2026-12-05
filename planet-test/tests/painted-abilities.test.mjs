import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './harness.mjs';
import {HOTBAR_ART,HOTBAR_AUTO_ACTIVE} from '../native-hotbar-art.js';
import {itemArtwork} from '../inventory-art.js';
import {ABILITY_DEFINITIONS} from '../../skills.js';

test('all catalog actions use unique local painted art, including the same potion as the inventory',()=>{
 const ids=Object.keys(ABILITY_DEFINITIONS);
 assert.deepEqual(Object.keys(HOTBAR_ART).sort(),ids.sort());
 assert.equal(new Set(Object.values(HOTBAR_ART)).size,ids.length);
 assert.equal(HOTBAR_ART.healingPotion,itemArtwork('healingPotion'));
 assert.notEqual(HOTBAR_AUTO_ACTIVE,HOTBAR_ART.autoAttack);
 let bytes=0;
 for(const id of ids){
  const payload=HOTBAR_ART[id].match(/href="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/)?.[1];
  assert.ok(payload,id);
  const buffer=Buffer.from(payload,'base64');
  assert.equal(buffer.toString('ascii',0,4),'RIFF',id);
  assert.equal(buffer.toString('ascii',8,12),'WEBP',id);
  bytes+=buffer.length;
 }
 assert.ok(bytes<25_000);
});

for(const classId of ['warrior','hunter'])test('book and hotbar share the catalog art for '+classId,()=>{
 const ids=Object.values(ABILITY_DEFINITIONS).filter(x=>x.classId===classId).map(x=>x.id);
 const actionBar=[...ids.map(id=>({kind:'ability',id})),{kind:'item',id:'healingPotion'}];
 const h=harness({authenticatedProfile:{nickname:'Проверка',raceId:'orc',classId,level:8,health:120,
  resource:100,gold:1,inventory:[{id:'healingPotion',qty:2}],equipment:{},actionBar}});
 h.get('spellbookButton').click();
 const list=h.get('spellbookAbilities');
 const bar=h.get('actionsBar');
 for(const [i,id] of ids.entries()){
  const entry=list.children.find(b=>b.dataset.abilityId===id);
  assert.ok(entry&&!entry.disabled,id);
  assert.equal(entry.querySelector('.ngw-spell-drag-icon').innerHTML,HOTBAR_ART[id]);
  assert.equal(bar.children[i].querySelector('.planetAbilityIcon').innerHTML,HOTBAR_ART[id]);
 }
 h.get('spellbookTabs').children.find(b=>b.dataset.spellbookTab==='general').click();
 assert.equal(list.children[0].querySelector('.ngw-spell-drag-icon').innerHTML,itemArtwork('healingPotion'));
 const slot=bar.children[ids.length];
 assert.equal(slot.querySelector('.planetAbilityIcon').innerHTML,itemArtwork('healingPotion'));
 assert.equal(slot.querySelector('.planetItemQuantity').textContent,'2');
});
