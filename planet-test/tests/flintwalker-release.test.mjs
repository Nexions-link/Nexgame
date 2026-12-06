import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {createCharacterAvatar} from '../character-avatar.js';
import {raceDisplayName} from '../race-identity.js';
import {animateSphericalTauren} from '../tauren-animation.js';
const tris=root=>{
 let n=0;root.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
 return n;
};
test('saved race identifiers select the new model without changing orcs or classes',()=>{
 const scene=new THREE.Scene();
 const player=createCharacterAvatar(THREE,scene,{raceId:'hornfolk',classId:'hunter',player:true});
 const orc=createCharacterAvatar(THREE,scene,{raceId:'orc',classId:'hunter'});
 assert.equal(player.root.userData.characterModel,'ngw-flintwalker-v2');
 assert.equal(player.root.userData.raceId,'hornfolk');
 assert.equal(orc.root.userData.characterModel,'ngw-orc-sculpt-v1');
 for(const actor of [player,orc]){
  assert.equal(actor.root.userData.classId,'hunter');
  assert.ok(actor.root.userData.hunterBow);
  assert.ok(actor.root.userData.hunterQuiver);
 }
 assert.equal(raceDisplayName('hornfolk'),'Кремнеход');
 assert.equal(raceDisplayName('orc'),'Орк');
 assert.equal(raceDisplayName(undefined,'Игрок'),'Игрок');
});
test('shared mobile-friendly models still have independently animated joints',()=>{
 const scene=new THREE.Scene(),player=createCharacterAvatar(THREE,scene,{player:true});
 const remote=createCharacterAvatar(THREE,scene,{remotePlayer:true});
 const elder=createCharacterAvatar(THREE,scene,{npcStyle:'mentor'});
 const hood=a=>a.head.children.find(o=>o.isMesh&&o.name==='flint-head');
 assert.ok(tris(player.root)<25000);
 assert.ok(tris(remote.root)<=4884);
 assert.equal(hood(remote).geometry,hood(elder).geometry);
 assert.equal(hood(remote).geometry.userData.actorShared,true);
 assert.equal(hood(remote).material.map.userData.actorShared,true);
 assert.notEqual(hood(remote).material.color.getHex(),hood(elder).material.color.getHex());
 assert.notEqual(remote.legs[0].hip,elder.legs[0].hip);
 for(let frame=0;frame<45;frame++)animateSphericalTauren(player,{dt:1/60,time:frame/60,walk:1,phase:frame/5});
 assert.ok(Math.abs(player.legs[0].hip.rotation.x)>0.01);
 assert.equal(elder.legs[0].hip.rotation.x,0);
});
test('production UI uses the Flintwalker name and loads its included color atlas',()=>{
 for(const path of ['../index.html','../planet.js','../offline-rpg.js','../character-sheet.js','../character-creation.js','../../portal/account.html','../../portal/account.js']){
  const text=readFileSync(new URL(path,import.meta.url),'utf8');
  assert.doesNotMatch(text,/таурен|flintwalker-preview/iu);
 }
 const atlas=readFileSync(new URL('../assets/characters/flintwalker-views.webp',import.meta.url));
 assert.equal(atlas.toString('ascii',8,12),'WEBP');
 assert.ok(atlas.length<100_000);
});
