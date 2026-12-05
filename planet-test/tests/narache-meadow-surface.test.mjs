import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {landscapeGroundPixel,prepareLandscapeRoutes} from '../../landscape.js';
import {LAKE} from '../start-zone.js';
const old={art:true,r2:true},newArt={...old,naracheMeadow:{shore:LAKE}};
test('meadow tint does not affect sphere, portal, road center or the painted lakeshore',()=>{
 const road=prepareLandscapeRoutes([{ax:14,az:-3,bx:42,bz:-3,width:3.25,forestApproach:true}]);
 for(const [x,z] of [[70,-9],[65,0],[23,62],[LAKE.x,LAKE.z],[LAKE.x+LAKE.radiusX*1.17,LAKE.z],[24,-3],[36,-3]]){
  assert.deepEqual(landscapeGroundPixel(x,z,road,newArt),landscapeGroundPixel(x,z,road,old),`${x},${z}`);
 }
 assert.deepEqual(landscapeGroundPixel(18,-12,[],{art:false,naracheMeadow:{shore:LAKE}}),landscapeGroundPixel(18,-12));
});
test('open meadow has muted transitional green and straw at unchanged alpha',()=>{
 for(const r2 of [false,true]){
  const delta=[];
  for(let z=-35;z<12;z+=.7)for(let x=10;x<40;x+=.7){
   const before=landscapeGroundPixel(x,z,[],{art:true,r2});
   const after=landscapeGroundPixel(x,z,[],{...newArt,r2});
   assert.equal(after[3],255);
   delta.push([after[0]-before[0],after[1]-before[1]]);
  }
  assert.ok(delta.some(([r,g])=>g-r>13&&g>15),'lush mats');
  assert.ok(delta.some(([r,g])=>r>12&&g<6),'drier worn patches');
  assert.ok(delta.some(([r,g])=>Math.abs(r)<2&&Math.abs(g)<2),'soft transitions');
 }
 const source=readFileSync(new URL('../start-zone.js',import.meta.url),'utf8');
 assert.match(source,/createLandscapeMap\(THREE,routeSegments,1280,/);
 assert.match(source,/naracheMeadow:artRemaster\?\{shore:LAKE\}:null/);
});
