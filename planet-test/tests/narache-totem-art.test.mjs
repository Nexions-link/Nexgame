import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createNaracheTotem} from '../narache-totem-art.js';
import {createStartZone} from '../start-zone.js';
import {installDom} from './harness.mjs';

test('Narache waymark is one bounded, deterministic opaque mesh without picking or a texture',()=>{
 const prop=createNaracheTotem(THREE),geo=prop.geometry,repeat=createNaracheTotem(THREE).geometry;
 assert.ok(prop.isMesh&&prop.children.length===0);
 assert.equal(prop.material.map,null);
 assert.equal(prop.material.vertexColors,true);
 assert.equal(prop.material.transparent,false);
 assert.equal(prop.castShadow,false);
 assert.equal(prop.receiveShadow,false);
 const hits=[];prop.raycast({},hits);assert.deepEqual(hits,[]);
 let bytes=geo.index.array.byteLength;
 for(const [name,attr] of Object.entries(geo.attributes)){
  assert.ok(attr.array.every(Number.isFinite),name);
  assert.deepEqual(attr.array,repeat.attributes[name].array,name);
  bytes+=attr.array.byteLength;
 }
 assert.deepEqual(geo.index.array,repeat.index.array);
 assert.ok(geo.index.array.every(i=>i<geo.attributes.position.count));
 assert.ok(geo.index.count/3<=1100);
 assert.ok(bytes<=81_000);
 geo.computeBoundingBox();
 const {min,max}=geo.boundingBox;
 assert.ok(min.y>=-.05&&max.y<=7.44);
 assert.ok(min.x>=-2.12&&max.x<=2.12);
 assert.ok(min.z>=-.65&&max.z<=.65);
});

test('only mentor waymark is replaced, with the original spherical anchor and portal fallback',()=>{
 installDom();
 const old=new THREE.Scene(),game=new THREE.Scene();
 const portal=createStartZone(THREE,old,()=>87,()=>0,{artRemaster:false});
 const world=createStartZone(THREE,game,()=>87,()=>0,{artRemaster:true});
 const legacy=old.getObjectByName('mentor-great-totem'),modern=game.getObjectByName('mentor-great-totem');
 assert.equal(legacy.children.length,10);
 assert.deepEqual(modern.children.map(mesh=>mesh.name),['narache-carved-waymark']);
 for(const [a,b] of [[modern.position,legacy.position],[modern.quaternion,legacy.quaternion],[modern.scale,legacy.scale]])
  assert.ok(a.equals(b));
 assert.equal(old.getObjectByName('narache-carved-waymark'),undefined);
 const count=scene=>scene.children.filter(g=>g.name==='camp-totem').map(g=>g.children.length);
 assert.deepEqual(count(game),[10,10,10]);assert.deepEqual(count(game),count(old));
 assert.doesNotThrow(()=>portal.rebuild());
 assert.doesNotThrow(()=>world.rebuild());
 assert.ok(modern.position.equals(legacy.position));
});
