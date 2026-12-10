import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildHearthHouse,LONGHOUSE} from '../hearth-house.js';
import {applyHearthSurfacePaint} from '../hearth-surface-paint.js';
import {remasterHearthRoof} from '../hearth-house-roof-art.js';
import {remasterHearthFacade} from '../hearth-house-facade-art.js';
import {createSurfaceTransparency} from '../roof-transparency.js';

test('cedar replaces exterior decorations only, reuses their grain and leaves the door clear',()=>{
 const root=new T.Group(),house=buildHearthHouse(T,{root});
 remasterHearthRoof(T,house);applyHearthSurfacePaint(house);
 const old=house.accents.getObjectByName('hearth-house-lashed-timber'),map=old.material.map;
 const preserved=[house.floor,house.interior,house.roof,...house.walls.children.filter(x=>x.isMesh)];
 const snapshot=preserved.map(o=>[o.uuid,o.geometry?.uuid,o.material?.uuid]);
 const count=group=>{let n=0;group.traverse(o=>{if(o.isMesh)n++});return n};
 const draw=count(root);
 const facade=remasterHearthFacade(T,house);
 assert.equal(facade.parent,house.accents);
 assert.equal(facade.material.map,map);
 assert.equal(facade.castShadow,false);
 assert.equal(facade.receiveShadow,true);
 assert.equal(facade.material.transparent,false);
 assert.ok(count(root)<draw-10);
 assert.deepEqual(preserved.map(o=>[o.uuid,o.geometry?.uuid,o.material?.uuid]),snapshot);
 assert.equal(root.children.length,3);
 assert.equal(house.accents.getObjectByName('hearth-house-forecourt-edging')?.isInstancedMesh,true);
 assert.equal(house.accents.getObjectByName('hearth-house-lashed-timber'),undefined);
 const geometry=facade.geometry,{position,color}=geometry.attributes;
 assert.ok(geometry.index.count/3<=1800);
 assert.ok(color.array.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 for(let k=0;k<geometry.index.count;k+=3){
  const tri=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(position,geometry.index.array[k+j]));
  if(tri.some(v=>v.z>=LONGHOUSE.depth/2&&v.y<7.421)){
   const inDoor=v=>Math.abs(v.x)<LONGHOUSE.doorWidth/2&&v.y<7.421&&v.z>=LONGHOUSE.depth/2;
   assert.ok(!tri.some(inDoor),'cedar could protrude into the existing entrance');
  }
 }
 const fade=createSurfaceTransparency(house.walls,{indoorOpacity:.2});
 fade.setProgress(1);
 assert.ok(Math.abs(facade.material.opacity-.2)<1e-8);
 assert.equal(facade.material.depthWrite,false);
 fade.setProgress(0);
 assert.equal(facade.material.opacity,1);
 assert.equal(facade.material.depthWrite,true);
 assert.equal(facade.material.map,map);
});

test('portal path retains legacy facade and does not instantiate the remaster',async()=>{
 const fs=await import('node:fs/promises');
 const source=await fs.readFile(new URL('../start-zone.js',import.meta.url),'utf8');
 assert.match(source,/if\(artRemaster\)remasterHearthFacade\(THREE,longhouse\)/);
 const house=buildHearthHouse(T,{root:new T.Group()});
 assert.ok(house.accents.getObjectByName('hearth-house-hide-wall-panels'));
 assert.equal(house.accents.getObjectByName('hearth-house-jointed-cedar-facade'),undefined);
});
