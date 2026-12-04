import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createTauren} from '../start-zone.js';
import {installDom} from './harness.mjs';

const mantleName='ngw-quiet-reed-mantle';
const meshes=actor=>{const parts=[];actor.root.traverse(o=>{if(o.isMesh)parts.push(o)});return parts;};
test('fishing guide wears one lightweight cosmetic mantle on the existing chest joint',()=>{
 installDom();
 const scene=new THREE.Scene();
 const villager=createTauren(THREE,scene);
 const costume={costume:'quiet-reed',fur:0x655e51,clothColor:0x587162};
 const guide=createTauren(THREE,scene,costume);
 const mantle=guide.root.getObjectByName(mantleName);
 assert.ok(mantle);
 assert.equal(mantle.parent,guide.chest);
 assert.equal(mantle.castShadow,false);
 assert.equal(mantle.receiveShadow,false);
 assert.equal(mantle.userData.cosmeticOnly,true);
 assert.equal(mantle.geometry.index.count/3,384);
 assert.ok(mantle.geometry.attributes.normal.array.every(Number.isFinite));
 assert.equal(meshes(guide).length,meshes(villager).length+1);
 assert.equal(guide.anatomy,null);
 assert.equal(mantle.material.map,meshes(villager).find(o=>o.material.map===mantle.material.map).material.map);
 assert.equal(mantle.geometry,createTauren(THREE,scene,costume).root.getObjectByName(mantleName).geometry);
 assert.equal(villager.root.getObjectByName(mantleName),undefined);
 assert.ok(guide.head.position.equals(villager.head.position));
 guide.arms.forEach((limb,i)=>{
  for(const key of ['shoulder','elbow','hand'])assert.ok(limb[key].position.equals(villager.arms[i][key].position));
 });
});
test('hero mane varies across rows without adding meshes to the shared avatar rig',()=>{
 installDom();
 const scene=new THREE.Scene();
 const hero=createTauren(THREE,scene,{remotePlayer:true});
 const villager=createTauren(THREE,scene);
 const fur=actor=>actor.chest.children.filter(o=>o.geometry?.name==='NGW carved tapered mane master');
 assert.equal(fur(hero).length,20);
 assert.equal(fur(villager).length,20);
 assert.ok(new Set(fur(hero).map(o=>o.scale.y)).size>15);
 assert.ok(fur(hero).every(o=>o.geometry===fur(villager)[0].geometry));
 assert.equal(hero.root.getObjectByName(mantleName),undefined);
});

test('Stonehorn has a distinct light costume with the same pose and picking joints',()=>{
 installDom();
 const scene=new THREE.Scene();
 const plain=createTauren(THREE,scene);
 const elder=createTauren(THREE,scene,{costume:'stonehorn'});
 const mantle=elder.root.getObjectByName('ngw-stonehorn-mantle');
 assert.ok(mantle);
 assert.equal(mantle.parent,elder.chest);
 assert.equal(mantle.geometry.index.count/3,448);
 assert.equal(mantle.castShadow,false);
 assert.equal(mantle.receiveShadow,false);
 assert.equal(mantle.userData.cosmeticOnly,true);
 const hit=[];mantle.raycast({},hit);assert.deepEqual(hit,[]);
 assert.equal(elder.root.getObjectByName('ngw-stonehorn-beard').parent,elder.head);
 assert.equal(elder.anatomy,null);
 assert.ok(meshes(elder).length<meshes(plain).length);
 const count=actor=>meshes(actor).reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
 assert.ok(count(elder)<count(plain));
 assert.ok(mantle.geometry.attributes.position.array.every(Number.isFinite));
 assert.ok(mantle.geometry.attributes.normal.array.every(Number.isFinite));
 const existingMaps=new Set(meshes(plain).map(o=>o.material.map).filter(Boolean));
 assert.ok(existingMaps.has(mantle.material.map));
 assert.ok(meshes(elder).every(m=>!m.material.map||existingMaps.has(m.material.map)));
 assert.equal(mantle.geometry,createTauren(THREE,scene,{costume:'stonehorn'}).root.getObjectByName(mantle.name).geometry);
 assert.equal(createTauren(THREE,scene,{costume:'stonehorn',remotePlayer:true}).root.getObjectByName(mantle.name),undefined);
 assert.equal(createTauren(THREE,scene,{costume:'quiet-reed'}).root.getObjectByName(mantle.name),undefined);
 for(const key of ['body','chest','neck','head','tail'])assert.ok(elder[key].position.equals(plain[key].position),key);
 for(const [arms,parts] of [[true,['shoulder','elbow','hand']],[false,['hip','knee','foot']]]){
  const key=arms?'arms':'legs';
  elder[key].forEach((limb,i)=>parts.forEach(part=>assert.ok(limb[part].position.equals(plain[key][i][part].position),part)));
 }
});
