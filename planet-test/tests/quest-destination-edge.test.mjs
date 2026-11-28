import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCanvas} from '@napi-rs/canvas';
import {waypointEdgePlacement,paintTrackedQuestOnMinimap,paintTrackedQuestDestinationEdges} from '../quest-map-overlay.js';
import {trackedQuestMap} from '../starter-quest-guidance.js';
import {createQuestTracking} from '../quest-tracking-state.js';
import {GATHER_QUESTS} from '../gather-world.js';

const hash=value=>createHash('sha256').update(value).digest('hex');
const viewport=(size=240,center={x:0,z:0},rotation=0)=>({size,center,rotation});
const close=(a,b,epsilon=1e-10)=>assert.ok(Math.abs(a-b)<=epsilon,`${a} != ${b}`);
function recorder(){
 const calls=[];
 const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:(...values)=>calls.push([k,...values]),
  set:(o,k,value)=>{calls.push(['set',k,value]);o[k]=value;return true}});
 return {ctx,calls};
}
function renderEdges(map,view,scale=3.8,clip=false,house=false){
 const {size,center,rotation=0}=view,canvas=createCanvas(size,size),ctx=canvas.getContext('2d');
 ctx.save();
 if(clip){ctx.beginPath();ctx.arc(size/2,size/2,size/2-3,0,2*Math.PI);ctx.clip();}
 ctx.translate(size/2,size/2);ctx.rotate(rotation);ctx.scale(1,-1);
 ctx.translate(-center.x*scale,-center.z*scale);
 if(house){ctx.fillStyle='#8d6541';ctx.fillRect(-37*scale,-12*scale,20*scale,21*scale);}
 paintTrackedQuestDestinationEdges(ctx,map,scale,view);ctx.restore();
 return {canvas,ctx,pixels:ctx.getImageData(0,0,size,size).data};
}

test('destination placement hands off the complete old disk and preserves bearing at all sizes and angular seams',()=>{
 for(const size of [120,240,360]){
  const view=viewport(size,{x:-50,z:-5}),scale=3.8,limit=size/2-3-6.6;
  assert.equal(waypointEdgePlacement({x:view.center.x+(limit-1e-7)/scale,z:-5},scale,view),null);
  const next=waypointEdgePlacement({x:view.center.x+(limit+1e-7)/scale,z:-5},scale,view);
  assert.ok(next);close(next.x-view.center.x*scale,size/2-40.8);
  for(const angle of [-Math.PI,-Math.PI+1e-8,-2.4,-.5,0,.7,2.4,Math.PI-1e-8,Math.PI]){
   const point={x:view.center.x+10000*Math.cos(angle),z:view.center.z+10000*Math.sin(angle)};
   const edge=waypointEdgePlacement(point,scale,view);
   const dx=edge.x-view.center.x*scale,dz=edge.z-view.center.z*scale;
   close(Math.hypot(dx,dz),size/2-40.8);close(dx*Math.sin(angle)-dz*Math.cos(angle),0);
   assert.ok(dx*Math.cos(angle)+dz*Math.sin(angle)>0);
   close(Math.cos(edge.angle),Math.cos(angle));close(Math.sin(edge.angle),Math.sin(angle));
   for(const rotation of [-Math.PI,-.4,0,1.7,Math.PI])
    assert.deepEqual(waypointEdgePlacement(point,scale,{...view,rotation}),edge);
  }
 }
 const view=viewport(),threshold=110.4;
 assert.equal(waypointEdgePlacement({x:threshold,z:0},1,view),null);
 assert.ok(waypointEdgePlacement({x:threshold+1e-7,z:0},1,view));
});

test('legacy on-map waypoint, targets, areas, landmarks and overlay command streams are exact',()=>{
 const cases={
  waypoint:[{kind:'waypoint',points:[{x:3,z:4}]},'27fde9f955196c50e5354d6ead556ef5e567fb8ee5101d0dd840c7400374214c'],
  targets:[{kind:'targets',points:[{x:1,z:2},{x:3,z:4}]},'02eb24b4a5c750f23eabc5a9d03aefa9e1b73a36eddd8ef74749d1467005216d'],
  area:[{kind:'area',center:{x:4,z:5},radiusX:8,radiusZ:9},'591920a721f4a469a9a65334e73c3b3817d0297dd9ef3353bc2598eca890f7b4'],
  landmarks:[{kind:'landmarks',points:[{x:3,z:3},{x:100,z:0}]},'4f2f58af6fbbb772e7f5a50c36713dc7dcf49f9b464f29ae4017abb3a43adcd9'],
  overlays:[{kind:'waypoint',points:[{x:3,z:4}],overlays:[
   {kind:'area',center:{x:4,z:5},radiusX:8,radiusZ:9},
   {kind:'targets',points:[{x:1,z:2}]}]},'c3c285da86a77bd3dfd1b944f1352b6989eb5b11592e4aeed0557df0242414d3']
 };
 // Golden command hashes were captured from unmodified main7aef25e before
 // adding the destination layer; no platform fonts or raster hashes involved.
 for(const [name,[map,expected]] of Object.entries(cases)){
  const {ctx,calls}=recorder();paintTrackedQuestOnMinimap(ctx,map,3.8,viewport(240,{x:0,z:0},.73));
  assert.equal(hash(JSON.stringify(calls)),expected,name);
  calls.length=0;paintTrackedQuestDestinationEdges(ctx,map,3.8,viewport());
  assert.equal(calls.length,0,name+' must not gain an edge glyph');
 }
});

test('actual Canvas glyph stays wholly inside the circular clip and clear of the compass at every heading',()=>{
 for(const size of [120,240,360])for(const rotation of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4,map={kind:'waypoint',points:[{x:200*Math.cos(angle),z:200*Math.sin(angle)}]},
    view=viewport(size,{x:0,z:0},rotation),a=renderEdges(map,view),b=renderEdges(map,view,3.8,true);
   const bx=size/2+Math.sin(rotation)*(size/2-17),by=size/2-Math.cos(rotation)*(size/2-17);
   // Inspect the complete unclipped raster, not just the already clipped
   // result: no glyph pixel may reach either exclusion boundary. Skia's clip
   // path selects a different AA rasterizer even for a plain old circle far
   // inside the clip, so byte identity between those rasterizers is not valid.
   for(const pixels of [a.pixels,b.pixels]){
    let visible=0;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(pixels[(y*size+x)*4+3]){
     visible++;
     assert.ok(Math.hypot(x+.5-size/2,y+.5-size/2)<size/2-3);
     assert.ok(Math.hypot(x+.5-bx,y+.5-by)>11.8,'glyph must clear badge10+stroke.8 and an antialias gap');
    }
    assert.ok(visible>120,'actual diamond and chevron must rasterize');
   }
  }
 }
});

test('post-house destination layer remains visible where the old underlying marker would be covered',()=>{
 const view=viewport(240,{x:-50,z:-5}),map={kind:'waypoint',points:[{x:-1.5,z:-5}]},scale=3.8;
 const {ctx,calls}=recorder();paintTrackedQuestOnMinimap(ctx,map,scale,view);
 assert.equal(calls.filter(x=>x[0]==='arc').length,0,'old layer must not duplicate the off-map marker');
 const full=renderEdges(map,view,scale,true,true),house=renderEdges(null,view,scale,true,true);
 let changed=0;
 for(let i=0;i<full.pixels.length;i+=4)
  if(full.pixels[i]!==house.pixels[i]||full.pixels[i+1]!==house.pixels[i+1]||full.pixels[i+2]!==house.pixels[i+2])changed++;
 assert.ok(changed>120,'final pass must visibly survive the house fill');
 const at=(120*240+199)*4;
 assert.deepEqual([...full.pixels.slice(at,at+3)],[255,224,160],'neutral destination diamond is visible');
});

test('accepted hand-ins and known destinations retain arrows, offers, completed and untracked tasks do not',()=>{
 const cases=[
  ['mentor',{quest:2},[]],['mentor',{quest:5},[]],
  ['expedition',{expedition:{stage:3,visited:[true,true,true]}},[]],
  ['forest-hunt',{forestHunt:{stage:4,kills:3,traces:[true,true]}},[]],
  ['forest-wolf',{mountQuest:{stage:2,traces:[true,true]}},[]],
  ['gather-1',{gatherStage:1,gatherAvailable:false},[{id:GATHER_QUESTS[1].item,qty:GATHER_QUESTS[1].count}]],
  ['bandit-trail',{banditQuest:{stage:2,kills:3}},[]],
  ['bandit-chief',{banditQuest:{stage:3},banditWeaponsQuest:{stage:2},banditChiefQuest:{stage:2}},[]]
 ];
 for(const [id,fields,inventory] of cases){
  const state={level:10,quest:12,...fields},before=JSON.stringify([state,inventory]);
  const map=trackedQuestMap(id,state,inventory),{ctx,calls}=recorder();
  assert.equal(map.kind,'waypoint');paintTrackedQuestDestinationEdges(ctx,map,3.8,viewport(240,{x:1000,z:-1000}));
  assert.equal(calls.filter(x=>x[0]==='arc').length,1,id);
  assert.equal(JSON.stringify([state,inventory]),before,'presentation must not mutate quest state');
 }
 for(const [id,state] of [['mentor',{quest:0}],['mentor',{quest:12}],
  ['expedition',{expedition:{stage:4}}],['forest-hunt',{forestHunt:{stage:5}}],
  ['forest-wolf',{mountQuest:{stage:3}}]]){
  const map=trackedQuestMap(id,state),{ctx,calls}=recorder();assert.equal(map,null);
  paintTrackedQuestDestinationEdges(ctx,map,3.8,viewport());assert.equal(calls.length,0);
 }
 const state={quest:2},tracking=createQuestTracking({state,key:'test',storage:{getItem:()=>JSON.stringify(['mentor']),setItem(){}}});
 assert.deepEqual(tracking.trackedIds,['mentor']);tracking.toggle('mentor');
 assert.deepEqual(tracking.trackedIds,[],'explicit untracking removes all destination pins');
});

test('three pins keep oldest-to-newest overlay order without mutation or nested phantom pins',()=>{
 const oldest={kind:'waypoint',points:[{x:-100,z:0}]},older={kind:'waypoint',points:[{x:0,z:100}]},
  map={kind:'waypoint',points:[{x:100,z:0}],overlays:[older,oldest]};
 const before=JSON.stringify(map),{ctx,calls}=recorder();paintTrackedQuestDestinationEdges(ctx,map,3.8,viewport());
 const positions=calls.filter(x=>x[0]==='translate').map(x=>x.slice(1));
 assert.equal(positions.length,3);close(positions[0][0],-79.2);close(positions[1][1],79.2);close(positions[2][0],79.2);
 assert.equal(JSON.stringify(map),before);
 calls.length=0;
 paintTrackedQuestDestinationEdges(ctx,{kind:'targets',overlays:[null,{kind:'area',overlays:[oldest]}]},3.8,viewport());
 assert.equal(calls.length,0,'legacy one-level overlays contract must remain unchanged');
});

test('invalid placement draws nothing and nested Canvas state is restored even after a drawing failure',()=>{
 const point={x:100,z:0},view=viewport();
 for(const args of [[null,3.8,view],[{x:NaN,z:0},3.8,view],[{x:Infinity,z:0},3.8,view],
  [{x:1e308,z:0},2,view],[point,0,view],[point,-1,view],[point,NaN,view],
  [point,3.8,null],[point,3.8,{size:240}],[point,3.8,viewport(0)],
  [point,3.8,viewport(80)],[point,3.8,viewport(Infinity)]]){
  assert.equal(waypointEdgePlacement(...args),null);
  const {ctx,calls}=recorder();paintTrackedQuestDestinationEdges(ctx,{kind:'waypoint',points:[args[0]]},args[1],args[2]);
  assert.equal(calls.length,0,'invalid placement must call no Canvas drawing operation');
 }
 const canvas=createCanvas(240,240),ctx=canvas.getContext('2d');
 ctx.translate(13,7);ctx.rotate(.3);ctx.fillStyle='#ed1234';ctx.strokeStyle='#1234ed';
 ctx.lineWidth=7;ctx.lineJoin='bevel';ctx.setLineDash([2,7]);
 const snapshot=()=>({matrix:[ctx.getTransform().a,ctx.getTransform().b,ctx.getTransform().c,ctx.getTransform().d,ctx.getTransform().e,ctx.getTransform().f],
  width:ctx.lineWidth,join:ctx.lineJoin,dash:ctx.getLineDash()});
 const before=snapshot();paintTrackedQuestDestinationEdges(ctx,{kind:'waypoint',points:[point]},3.8,view);
 assert.deepEqual(snapshot(),before);
 // napi Canvas caches the last assigned fillStyle/strokeStyle in its getters,
 // but native save/restore correctly restores the paint. Verify real pixels
 // without assigning another colour, rather than testing that stale cache.
 ctx.save();ctx.resetTransform();ctx.setLineDash([]);ctx.fillRect(0,0,4,4);ctx.strokeRect(8,0,8,8);ctx.restore();
 assert.deepEqual([...ctx.getImageData(1,1,1,1).data],[237,18,52,255]);
 assert.deepEqual([...ctx.getImageData(8,4,1,1).data],[18,52,237,255]);
 assert.deepEqual(snapshot(),before);
 let depth=0;
 const failing=new Proxy({save(){depth++},restore(){depth--},fill(){throw Error('paint failure')}},
  {get:(obj,key)=>key in obj?obj[key]:()=>{},set:()=>true});
 assert.throws(()=>paintTrackedQuestDestinationEdges(failing,{kind:'waypoint',points:[point]},3.8,view),/paint failure/);
 assert.equal(depth,0,'both nested saves must unwind on failure');
});
