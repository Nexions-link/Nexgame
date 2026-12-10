import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {forestGroundPixel,paintWoodlandLitter} from '../forest-ground-texture.js';
const source=[106,102,67];
const dominant={forestBlend:1,roadDistance:12,canopy:0,patch:.86,wet:.39,fine:.78,cross:.61,grit:.74,dry:.65};
test('baked colour pass leaves the travel surface and meadow apron untouched',()=>{
 for(const profile of [{...dominant,roadDistance:0},{...dominant,roadDistance:5.7},{...dominant,forestBlend:.7}])
  assert.strictEqual(paintWoodlandLitter(source,profile),source);
});
test('leaf drifts brighten warm ground, moss remains green and no alpha is introduced',()=>{
 const copper=paintWoodlandLitter(source,dominant);
 const moss=paintWoodlandLitter(source,{...dominant,wet:.92,patch:.12,cross:.89});
 assert.ok(copper[0]>source[0]+22,copper);
 assert.ok(moss[1]>moss[0],moss);
 assert.equal(forestGroundPixel(.77,.15,{art:true,r2:true})[3],255);
 assert.deepEqual(forestGroundPixel(-1,.35,{art:true,r2:true}),[255,255,255,255]);
});
test('local atlas keeps GPU dimensions with no transfer size increase',()=>{
 const module=readFileSync(new URL('../forest-terrain-atlas.js',import.meta.url),'utf8');
 const live=module.match(/(forest-ground-v(\d+)\.webp)\?v=(\d+)/);
 assert.ok(live&&live[2]===live[3]);
 const asset=readFileSync(new URL('../assets/terrain/'+live[1],import.meta.url));
 assert.equal(asset.toString('ascii',8,12),'WEBP');
 assert.ok(asset.length<=349772,asset.length);
 assert.match(module,/width:2048,height:1536/);
});
