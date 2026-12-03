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
