import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createFlintwalker} from '../flintwalker-avatar.js';
import {dressCopperArrow} from '../copper-arrow-outfit.js';

test('scout outfit replaces one jacket draw, keeps the rig, and leaves shared base assets untouched',()=>{
 const scene=new T.Scene();
 const scout=createFlintwalker(T,scene,{npcStyle:'banditQuest'});
 const other=createFlintwalker(T,scene,{npcStyle:'expedition'});
 const jacketName='flint-jacket-and-cross-body-sash';
 const jacket=scout.chest.getObjectByName(jacketName),base=jacket.geometry;
 const before={head:scout.head.uuid, children:scout.chest.children.slice(),
  transforms:scout.arms.map(a=>a.shoulder.position.toArray())};
 const stockCount=base.index.count,atlas=jacket.material.map;
 assert.equal(dressCopperArrow(T,scout),jacket);
 assert.equal(jacket.name,'copper-arrow-outfit');
 assert.equal(jacket.parent,scout.chest);
 assert.equal(jacket.castShadow,true);
 assert.equal(jacket.receiveShadow,true);
 assert.equal(jacket.material.map,atlas);
 assert.equal(jacket.geometry.attributes.projectionWeights.getX(base.attributes.position.count),-1);
 assert.equal(jacket.material.transparent,false);
 assert.equal(jacket.material.vertexColors,true);
 assert.equal(scout.head.uuid,before.head);
 assert.deepEqual(scout.chest.children,before.children);
 assert.deepEqual(scout.arms.map(a=>a.shoulder.position.toArray()),before.transforms);
 assert.equal(other.chest.getObjectByName(jacketName).geometry,base);
 assert.equal(base.attributes.color,undefined);
 assert.ok(jacket.geometry.index.count>stockCount);
 assert.ok(jacket.geometry.index.count-stockCount<=1620);
 assert.deepEqual(jacket.geometry.index.array.slice(0,stockCount),base.index.array);
 for(const name of ['position','normal','color'])
  assert.ok(jacket.geometry.attributes[name].array.every(Number.isFinite),name);
 const shader={uniforms:{},vertexShader:'#include <uv_vertex>',
  fragmentShader:`#include <map_fragment>
#include <emissivemap_fragment>`};
 jacket.material.onBeforeCompile(shader);
 assert.match(shader.fragmentShader,/if\(vFlintWeights\.x>=0\.0\)/);
 assert.match(shader.fragmentShader,/totalEmissiveRadiance\*=vFlintWeights/);
 assert.equal(shader.fragmentShader.match(/vec3 fwColor=/g).length,1);
 const second=createFlintwalker(T,scene,{npcStyle:'banditQuest'});
 assert.equal(dressCopperArrow(T,second).geometry,jacket.geometry);
});
