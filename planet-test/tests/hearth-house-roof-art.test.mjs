import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {LONGHOUSE,HOUSE_CHEST,insideHouse,fromHouseCoordinates,buildHearthHouse} from '../hearth-house.js';
import {remasterHearthRoof} from '../hearth-house-roof-art.js';
import {createRoofTransparency} from '../roof-transparency.js';
import {applyHearthSurfacePaint} from '../hearth-surface-paint.js';

function lodge(artRemaster){
 const root=new THREE.Group(),layers=[];
 const model=buildHearthHouse(THREE,{root,villageVisuals:artRemaster?null:{addRoof(...a){layers.push(a);}}});
 if(artRemaster)remasterHearthRoof(THREE,model);
 applyHearthSurfacePaint(model);
 return {...model,root,layers};
}

test('remastered lodge replaces the redundant roof layers and keeps the original panels as shadow casters',()=>{
 const old=lodge(false),art=lodge(true);
 assert.equal(old.layers.length,2);
 assert.equal(art.layers.length,0);
 assert.equal(art.roofPlanes.length,2);
 for(const [i,panel] of art.roofPlanes.entries()){
  assert.ok(!panel.getObjectByName('hearth-house-roof-hide-patches'));
  assert.equal(panel.geometry.name,'narache-cedar-roof-shell');
  assert.equal(panel.geometry.index.count/3,220);
  assert.deepEqual(panel.position.toArray(),old.roofPlanes[i].position.toArray());
  assert.deepEqual(panel.quaternion.toArray(),old.roofPlanes[i].quaternion.toArray());
  assert.equal(panel.parent,art.roof);
  assert.equal(panel.material.map.name,'hearth-house-wood-grain');
  const {position,normal,color}=panel.geometry.attributes;
  assert.equal(position.count,normal.count);
  assert.equal(position.count,color.count);
  assert.ok(normal.array.every(Number.isFinite));
  let upward=0;
  for(let n=0;n<normal.count;n++)if(normal.getY(n)>.8)upward++;
  assert.ok(upward>200);
 }
});

test('cedar and woven porch fade together without changing wall envelopes, interior, or chest approach',()=>{
 const old=lodge(false),art=lodge(true);
 const shape=m=>m.children.filter(o=>o.isMesh).map(o=>[o.position.toArray(),o.geometry.parameters]);
 assert.deepEqual(shape(old.walls),shape(art.walls));
 assert.deepEqual(shape(old.floor),shape(art.floor));
 assert.deepEqual(art.interior.position.toArray(),old.interior.position.toArray());
 assert.ok(insideHouse(HOUSE_CHEST.x,HOUSE_CHEST.z));
 assert.equal(insideHouse(...Object.values(fromHouseCoordinates(0,LONGHOUSE.depth/2+1))),false);
 const porch=art.roof.getObjectByName('hearth-house-ceremonial-porch');
 const panels=porch.children.filter(m=>m.name==='hearth-house-porch-hide-roof');
 assert.equal(panels.length,2);
 assert.ok(panels.every(p=>p.geometry.name==='narache-woven-porch-shell'&&p.children.length===0));
 const controller=createRoofTransparency(art.roof);
 controller.setProgress(1);
 assert.ok([...panels,...art.roofPlanes].every(p=>Math.abs(p.material.opacity-.12)<1e-10));
 assert.equal(art.walls.children[0].material.opacity,1);
 controller.setProgress(0);
 assert.ok([...panels,...art.roofPlanes].every(p=>!p.material.transparent&&p.material.depthWrite));
});
