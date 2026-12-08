import test from 'node:test';
import assert from 'node:assert/strict';
import {paintForestRoute} from '../forest-route-paint.js';
import {forestGroundPixel,forestRoadProfile} from '../forest-ground-texture.js';
import {forestTrailLatitude} from '../whispering-forest.js';

const settings={lon:.81,road:{wear:1,ruts:.6,edge:0},patch:.68,medium:.62,
 dry:.48,wet:.6,broad:.41,fine:.65,cross:.60,canopy:.025};
test('material pass does not change either end of the wooded route',()=>{
 const rgb=[151,117,72];
 assert.equal(paintForestRoute(rgb,{...settings,lon:.31}),rgb);
 assert.equal(paintForestRoute(rgb,{...settings,lon:1.52}),rgb);
});
test('compacted damp wheel marks are darker than adjacent dry material',()=>{
 const rgb=[165,136,90];
 const rut=paintForestRoute(rgb,settings);
 const shoulder=paintForestRoute(rgb,{...settings,wet:.11,road:{wear:1,ruts:.02,edge:0}});
 assert.ok(rut[0]<shoulder[0]-10&&rut[1]<shoulder[1]-10);
});
test('authored terrain stays opaque and finite under repeatable samples',()=>{
 for(let i=0;i<50;i++){
  const lon=.32+i*.022;
  for(const off of [-.045,-.012,0,.014,.042]){
   const lat=forestTrailLatitude(lon)+off,rgb=forestGroundPixel(lon,lat,{art:true,r2:true});
   const profile=forestRoadProfile(lon,lat);
   assert.ok(Number.isFinite(profile.wear)&&rgb.every(v=>Number.isInteger(v)&&v>=0&&v<=255));
   assert.equal(rgb[3],255);
   assert.deepEqual(rgb,forestGroundPixel(lon,lat,{art:true,r2:true}));
  }
 }
});
