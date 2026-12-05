import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createNaracheForestSign} from '../narache-forest-sign.js';
import {createStartZone,FOREST_ROAD_CONNECTOR,localToNormal} from '../start-zone.js';
import {installDom} from './harness.mjs';
function triangles(root){
 let n=0;root.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
 return n;
}
test('trail sign is one opaque mesh with shaded geometry and two painted faces',()=>{
 const obj=createNaracheForestSign(THREE),g=obj.geometry;
 assert.equal(obj.name,'narache-east-forest-sign');
 assert.equal(obj.children.length,0);
 assert.equal(obj.material.transparent,false);
 assert.equal(obj.material.map,null);
 assert.equal(obj.material.vertexColors,true);
 assert.ok(g.attributes.position.count/3<=250);
 assert.ok(g.boundingBox.max.x>2&&g.boundingBox.max.y<5.4&&g.boundingBox.min.y>-.11);
 assert.ok(g.attributes.normal.array.filter((n,i)=>i%3===2&&n===1).length>35);
 assert.ok(g.attributes.normal.array.filter((n,i)=>i%3===2&&n===-1).length>35);
 for(const sign of [-1,1])assert.ok(g.attributes.normal.array.filter((n,i)=>i%3===0&&n===sign).length>35);
});
test('replace one eastern post at the same anchor, point towards the forest, and retain portal',()=>{
 installDom();
 const old=new THREE.Scene(),fresh=new THREE.Scene(),r=261;
 createStartZone(THREE,old,()=>r,()=>0,{artRemaster:false});
 createStartZone(THREE,fresh,()=>r,()=>0,{artRemaster:true});
 const legacy=old.children.filter(g=>g.name==='camp-totem').at(-1),sign=fresh.getObjectByName('east-trail-waymark');
 assert.ok(legacy.position.equals(sign.position));
 assert.ok(legacy.scale.equals(sign.scale));
 assert.equal(legacy.children.length,10);
 assert.equal(sign.children.length,1);
 assert.ok(triangles(sign)<triangles(legacy));
 assert.equal(old.getObjectByName('narache-east-forest-sign'),undefined);
 const direction=new THREE.Vector3(1,0,0).applyQuaternion(sign.quaternion);
 const up=sign.position.clone().normalize();
 const toward=localToNormal(...FOREST_ROAD_CONNECTOR[1],r).projectOnPlane(up).normalize();
 assert.ok(direction.dot(toward)>.92,'arrow points towards the eastern forest route');
});
