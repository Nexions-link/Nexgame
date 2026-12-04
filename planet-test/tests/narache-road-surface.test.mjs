import test from 'node:test';
import assert from 'node:assert/strict';
import {landscapeGroundPixel, prepareLandscapeRoutes} from '../../landscape.js';

const segment={ax:13,az:0,bx:67,bz:0,width:3.25};
const baseline=prepareLandscapeRoutes([segment]);
const art=prepareLandscapeRoutes([{...segment,forestApproach:true}]);
const paint=(x,z,routes=art,opts={art:true,r2:true})=>landscapeGroundPixel(x,z,routes,opts);
const delta=(a,b)=>a.map((v,i)=>v-b[i]);

test('road paint distinguishes the worn centre and both grassy shoulders',()=>{
 const samples=(z)=>Array.from({length:25},(_,i)=>delta(paint(25+i,z),paint(25+i,z,baseline)));
 const average=(ds,k)=>ds.reduce((sum,d)=>sum+d[k],0)/ds.length;
 assert.ok(average(samples(0),0)>7,'warmer mineral centre');
 assert.ok(average(samples(2.6),1)>3&&average(samples(-2.6),1)>3,'greener verges on both sides');
 const pebbles=new Set(samples(2.6).map(v=>v.join(',')));
 assert.ok(pebbles.size>8,'world-space variation replaces a uniform band');
 assert.equal(paint(35,0)[3],255);
});

test('same painting and deterministic masks in both live presets; no preview or seam change',()=>{
 for(const r2 of [false,true]){
  const opts={art:true,r2};
  for(const [x,z] of [[12,0],[67,0],[80,0],[34,6],[43,-6]]){
   assert.deepEqual(paint(x,z,art,opts),paint(x,z,baseline,opts));
  }
  assert.deepEqual(paint(40,0,art,opts),paint(40,0,art,opts));
  assert.notDeepEqual(paint(40,0,art,opts),paint(40,0,baseline,opts));
  assert.deepEqual(paint(40,0,art,{art:false,r2}),paint(40,0,baseline,{art:false,r2}));
 }
 for(const x of [13.1,66.9]){
  assert.ok(Math.max(...delta(paint(x,0),paint(x,0,baseline)).map(Math.abs))<=1);
 }
});
