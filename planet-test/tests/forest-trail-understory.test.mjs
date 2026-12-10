import test from 'node:test';
import assert from 'node:assert/strict';
import {arrangeTrailUnderstory} from '../forest-trail-understory.js';
import {createForestLayout,forestTrailLatitude,forestDistance,FOREST_CAMP} from '../whispering-forest.js';

test('trail composition moves only distant fern slots, stays off passage and is visible on economy',()=>{
 const r=261,layout=createForestLayout();
 const input={trailLatitude:forestTrailLatitude,radius:r,
  canPlant:(lon,lat,size)=>forestDistance(lon,lat,FOREST_CAMP.lon,FOREST_CAMP.lat,r)>FOREST_CAMP.clearingRadius+size
   &&!layout.trees.some(t=>forestDistance(lon,lat,t.lon,t.lat,r)<t.radius*.78+size*.65)};
 const old=layout.ground;
 const after=arrangeTrailUnderstory(old,input),fresh=new Set(old),kept=new Set(after);
 assert.equal(after.length,old.length);
 assert.equal(kept.size,after.length);
 assert.deepEqual(after,arrangeTrailUnderstory(old,input));
 const newRows=after.filter(p=>!fresh.has(p));
 assert.ok(newRows.length>=45&&newRows.length<=80);
 for(const p of old)if(!kept.has(p)){
  assert.ok(p.lon>=.42&&p.lon<=.81);
  assert.ok(Math.abs(p.lat-forestTrailLatitude(p.lon))*r>55);
 }
 for(const p of newRows){
  assert.ok(Math.abs(p.lat-forestTrailLatitude(p.lon))*r>=4.2-1e-9);
  assert.ok(input.canPlant(p.lon,p.lat,p.size));
 }
 const visible=after.slice(0,Math.floor(after.length*.28)).filter(p=>!fresh.has(p));
 for(const [lo,hi] of [[.43,.51],[.53,.65],[.66,.78]])
  assert.ok(visible.filter(p=>p.lon>=lo&&p.lon<=hi).length>=8);
});
