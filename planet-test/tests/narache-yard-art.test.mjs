import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {paintNaracheYardPixel,naracheYardGrassWear} from '../narache-yard-art.js';

test('baked yard paint is local and transparent to old adjacent art',()=>{
 const pixel=Object.freeze([82,122,53,255]);
 for(const [x,z] of [[-40,0],[21,0],[0,-27],[0,25],[30,26],[46,-9],[68,1],[-45,-10]]) {
  assert.strictEqual(paintNaracheYardPixel(x,z,pixel),pixel);
  assert.equal(naracheYardGrassWear(x,z),0);
 }
 assert.strictEqual(paintNaracheYardPixel(0,7,pixel,0),pixel);
 assert.notDeepEqual(paintNaracheYardPixel(0,7,pixel,1),pixel);
});
test('connected approaches are earthier than grass, with feathered and opaque texture',()=>{
 const pixel=Object.freeze([83,125,51,255]),colored=new Set();
 const destinations=[[-14,-1.7],[-5.8,6.7],[8.6,-11.2],[-11.15,14.4],[9,15.3],[-20.9,-17.7]];
 for(const [x,z] of destinations){
  const rgb=paintNaracheYardPixel(x,z,pixel);
  assert.ok(rgb[0]>106 && rgb[0]>rgb[1],`visible wear at ${x} ${z}: ${rgb}`);
  assert.ok(naracheYardGrassWear(x,z)>.63);
  assert.deepEqual(paintNaracheYardPixel(x,z,pixel),rgb);
 }
 for(let z=-24;z<20;z+=.2)for(let x=-37;x<21;x+=.2){
  const rgb=paintNaracheYardPixel(x,z,pixel),adjacent=paintNaracheYardPixel(x+.15,z,pixel);
  assert.ok(rgb.every(v=>Number.isInteger(v)&&v>=0&&v<=255));
  assert.equal(rgb[3],255);
  assert.ok(rgb.slice(0,3).every((v,k)=>Math.abs(v-adjacent[k])<=25),`abrupt seam at ${x} ${z}`);
  colored.add(rgb.join(','));
 }
 assert.ok(colored.size>350);
 const road=paintNaracheYardPixel(-2,0,[174,117,76,255]);
 assert.ok(road[0]>145&&road[0]-road[1]>30,'main path remains legible');
});
test('only the remaster uses the yard paint and samples grass once per instance',()=>{
 const source=readFileSync(new URL('../start-zone.js',import.meta.url),'utf8');
 assert.match(source,/yardGrassWear:artRemaster\?naracheYardGrassWear:null/);
 assert.match(source,/surfacePaint:artRemaster\?\(x,z,pixel\)=>\{/);
 assert.match(source,/return radius<=NARACHE_BANK_PAINT_OUTER_RADIUS\?paintLakeBankPixel/);
 assert.match(source,/return paintNaracheHearthGround\(x,z,paintNaracheYardPixel\(x,z,pixel,smooth\(\.74\*\*2,2\.7\*\*2,fromFire2\)\)\)/);
 const scatter=readFileSync(new URL('../sphere-meadow.js',import.meta.url),'utf8');
 assert.ok(scatter.indexOf('grassPoints.map(({x,z})=>yardGrassWear(x,z))')<scatter.indexOf('function rebuild'));
});
