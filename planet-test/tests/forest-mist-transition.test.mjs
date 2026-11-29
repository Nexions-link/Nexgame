import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createHash} from 'node:crypto';
import {createForestAtmosphere,forestMistEnvelope,forestAtmosphereBudget}
 from '../forest-atmosphere.js';
import {r2AtmosphereBudget} from '../r2-lighting.js';
import {forestColliders,createForestLayout} from '../whispering-forest.js';

// Captured from actual createForestAtmosphere at main4df58264 (0.6.46.23),
// before the envelope change. No git access or alternate runtime is needed in CI.
const BASELINE={
 "0:170": {
  "staticHash": "783ca30b2cfbb60156f6db5b5569de6c2fb20c77b470396928feda83d19c22b2",
  "checkpoints": [
   {
    "time": 4,
    "version": 1,
    "hash": "73a09c55b5f3db2b96329aaa3735653eae1fbfc22ecdd7428347901f5d3b361a"
   },
   {
    "time": 10,
    "version": 2,
    "hash": "095e9fd73d9bb95d3e8fe68ac5d2084dfcb8a9772bc2e76c4695c6e40966ca75"
   },
   {
    "time": 16,
    "version": 3,
    "hash": "b9f1af82e2e80100b85949d579c6fbe1840ef698b8e231d5866d7e645e829c3a"
   }
  ]
 },
 "0:261": {
  "staticHash": "fb695c1bc63713a6b6b0d906c31c32949e9c387f38d9c74f995c6e41f8622f62",
  "checkpoints": [
   {
    "time": 4,
    "version": 1,
    "hash": "815b31a2d8c3c84440b88eca3545426d6dcf4d603acde9397878df5233ba78f1"
   },
   {
    "time": 10,
    "version": 2,
    "hash": "77823f527817cf0aaee4ad7d165df9ec3afba6ea53e64420a443f9ae370b7665"
   },
   {
    "time": 16,
    "version": 3,
    "hash": "20354240fd5d350c28588eb1fc7e1737b97bdeb86e18d614685f8773b68b89ea"
   }
  ]
 },
 "0:510": {
  "staticHash": "5ac8330845d9c5711e58bc34477eb5a3276cf1dcc2ea6f4554b42ff4f7d3528e",
  "checkpoints": [
   {
    "time": 4,
    "version": 1,
    "hash": "203c8f10ab7cdbd2ab49a95b8b9eb19cdfb1dc4efe4f6850a88ce7c024b55780"
   },
   {
    "time": 10,
    "version": 2,
    "hash": "8ad8b4a5f0d2e1383c8781ee283cc68ce59cfe5776ff51d82874c18dcc43568e"
   },
   {
    "time": 16,
    "version": 3,
    "hash": "1c6646f95c98dad7ae5028c5f275a2b600a35147e98926398a1bd1213a4cf06c"
   }
  ]
 },
 "1:170": {
  "staticHash": "0f7363c959b0f835115ba91fd6be85ccb7d2138501403c1ef720adabe337b2a4",
  "checkpoints": [
   {
    "time": 4,
    "version": 1,
    "hash": "8f653ea4570fc199271a5293d2577e3f528677c7ee57d1eeecccdf20dd217d8e"
   },
   {
    "time": 10,
    "version": 2,
    "hash": "a5b06fb70785716f52ca0e18272077ec1806ca1ab715565114a27e2fd440c001"
   },
   {
    "time": 16,
    "version": 3,
    "hash": "02d732ce4d79d4166a0f489f5bcb4ad8525fe9bfccda38ea8b6b1b07d82f083e"
   }
  ]
 },
 "1:261": {
  "staticHash": "cb61e80ab46f9f6bfba75164bc316122cf6f6bd3a447a23673e4f020ef28470a",
  "checkpoints": [
   {
    "time": 4,
    "version": 1,
    "hash": "104e528ca3eda5c7a3185cc979118f4eba49d69450be11c19a5376421fc1aad1"
   },
   {
    "time": 10,
    "version": 2,
    "hash": "fedaf0255aa091c88766c7c0d19f65d5ba549c48b284793d545a7344ff0f0edf"
   },
   {
    "time": 16,
    "version": 3,
    "hash": "0c886c489b8c111864f66634f133c93a880728a037c7e6476f3ca4c8ab960ab1"
   }
  ]
 },
 "1:510": {
  "staticHash": "0f63802f0453c1a1e9ffcc081b308042e35eacd4b51c27389921274ca995453f",
  "checkpoints": [
   {
    "time": 4,
    "version": 1,
    "hash": "c4138f4dfbe33da75189b41a0c80803f27b6d37266b3408502cfbb78284f7edd"
   },
   {
    "time": 10,
    "version": 2,
    "hash": "0799db2696fbd8a529d0449005508261911651d2bb7cd73baf3665167bd61a01"
   },
   {
    "time": 16,
    "version": 3,
    "hash": "60813e04fab6d63014d59fb9c2023ed9b3709e79336a640b4aa44c773954d661"
   }
  ]
 }
};
const hash=array=>createHash('sha256').update(Buffer.from(array.buffer,array.byteOffset,array.byteLength)).digest('hex');
const f32=values=>hash(new Float32Array(values));
const oldHaze=(r2,time)=>r2?.35+.05*Math.sin(time*.2):.47+.08*Math.sin(time*.2);
const oldRays=(r2,time)=>r2?.46+.04*Math.sin(time*.19):.35+.06*Math.sin(time*.19);
const strength=mood=>Math.max(0,Math.min(1,Number.isFinite(mood)?mood:0));
const visibleOpacity=o=>o.visible?o.material.opacity:0;
function make(r2Lighting=false,radius=261,library=THREE){
 const scene=new THREE.Scene();
 const atmosphere=createForestAtmosphere(library,{scene,radius,
  heightAt:n=>.7*n.x-.3*n.y+.2*n.z,r2Lighting});
 return {scene,atmosphere,haze:scene.getObjectByName('forest-ground-mist-no-collision'),
  rays:scene.getObjectByName('forest-filtered-sunlight-no-collision'),
  dust:scene.getObjectByName('forest-floating-motes-no-collision')};
}
function staticSnapshot(scene){return scene.children.map(o=>({
 name:o.name,type:o.type,
 attributes:Object.fromEntries(Object.entries(o.geometry.attributes).map(([key,a])=>[key,{
  itemSize:a.itemSize,normalized:a.normalized,usage:a.usage,array:hash(a.array)}])),
 index:o.geometry.index?hash(o.geometry.index.array):null,
 instance:o.instanceMatrix?hash(o.instanceMatrix.array):null,
 material:{color:f32(o.material.color.toArray()),vertexColors:o.material.vertexColors,
  transparent:o.material.transparent,side:o.material.side,depthWrite:o.material.depthWrite,
  depthTest:o.material.depthTest,blending:o.material.blending,
  polygonOffset:o.material.polygonOffset,polygonOffsetFactor:o.material.polygonOffsetFactor,
  polygonOffsetUnits:o.material.polygonOffsetUnits,size:o.material.size??null,
  sizeAttenuation:o.material.sizeAttenuation??null},
 texture:o.material.map?{array:hash(o.material.map.image.data),width:o.material.map.image.width,
  height:o.material.map.image.height,generateMipmaps:o.material.map.generateMipmaps,
  minFilter:o.material.map.minFilter,magFilter:o.material.map.magFilter,
  colorSpace:o.material.map.colorSpace}:null,
 frustumCulled:o.frustumCulled,castShadow:o.castShadow,receiveShadow:o.receiveShadow
}));}
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const immutableSnapshot=scene=>staticSnapshot(scene).map(row=>{
 if(row.name==='forest-floating-motes-no-collision')row.attributes.position.array='existing dynamic dust';
 return row;
});
function references(scene){return scene.children.flatMap(o=>[o,o.geometry,o.material,
 ...Object.values(o.geometry.attributes).flatMap(a=>[a,a.array]),o.geometry.index,
 o.instanceMatrix,o.instanceMatrix?.array,o.material.map,o.material.map?.image,
 o.material.map?.image.data]);}
function assertBudgets(row,r2,quality,preview=false){
 const b=(r2?r2AtmosphereBudget:forestAtmosphereBudget)(quality,preview);
 assert.equal(row.haze.count,Math.min(row.haze.instanceMatrix.count,b.haze));
 assert.equal(row.rays.count,Math.min(row.rays.instanceMatrix.count,b.beams));
 assert.equal(row.dust.geometry.drawRange.count,b.motes);
 assert.equal(row.dust.material.opacity,r2?.54:.65);
 return b;
}

test('mist envelope is finite, bounded, monotone and tangent to both unchanged plateaus',()=>{
 for(const invalid of [undefined,null,NaN,Infinity,-Infinity,'0.5',{},new Number(.5),true,Symbol('mood'),1n])
  assert.equal(forestMistEnvelope(invalid),0);
 for(const x of [-1e12,-1,0,.129999,.13])assert.equal(forestMistEnvelope(x),0);
 for(const x of [.65,.650001,1,2,1e12])assert.equal(forestMistEnvelope(x),1);
 assert.ok(Math.abs(forestMistEnvelope(.39)-.5)<1e-14,'middle of the transition has half strength');
 let previous=0;
 for(let i=0;i<=10000;i++){
  const x=-.2+i*1.4/10000,v=forestMistEnvelope(x);
  assert.ok(Number.isFinite(v)&&v>=0&&v<=1&&v>=previous);previous=v;
 }
 const h=1e-5;
 assert.ok(forestMistEnvelope(.13+h)/h<.001,'entry derivative tends to zero');
 assert.ok((1-forestMistEnvelope(.65-h))/h<.001,'interior derivative joins the old plateau');
});

test('actual mist fades at the old visibility boundary and preserves zero/default mood semantics',()=>{
 for(const r2 of [false,true]){
  const row=make(r2),{atmosphere:a,haze,rays,dust}=row;
  assert.equal(haze.visible,true,'constructor/setQuality startup visibility is unchanged');
  assert.equal(haze.material.opacity,r2?.38:.56);
  a.animate(2);assert.equal(haze.material.opacity,oldHaze(r2,2),'omitted mood still defaults to one');
  a.animate(3,undefined);assert.equal(haze.material.opacity,oldHaze(r2,3));
  for(const mood of [.129999,.13,.130001,.2,.23,.230001,.31,.310001,.39,.649999,.65,1]){
   a.animate(4,mood);
   assert.equal(haze.visible,mood>.13);
   assert.equal(rays.visible,mood>.23);
   assert.equal(dust.visible,mood>.31);
   assert.equal(rays.material.opacity,oldRays(r2,4));
   if(mood<=.13)assert.equal(visibleOpacity(haze),0);
   if(mood===.130001)assert.ok(visibleOpacity(haze)>0&&visibleOpacity(haze)<1e-9,'no full-strength entry pop');
   if(mood===.39)assert.ok(Math.abs(haze.material.opacity-oldHaze(r2,4)*.5)<1e-14);
  }
  a.animate(5,.39);
  for(const mood of [0,-1,NaN,Infinity,-Infinity,null,'1',{},Symbol('mood'),1n]){
   const stored=[haze.material.opacity,rays.material.opacity],buffer=hash(dust.geometry.attributes.position.array),version=dust.geometry.attributes.position.version;
   a.animate(99,mood);
   assert.equal(haze.visible,false);assert.equal(rays.visible,false);assert.equal(dust.visible,false);
   assert.deepEqual([haze.material.opacity,rays.material.opacity],stored,'old early return retains stored opacity');
   assert.equal(hash(dust.geometry.attributes.position.array),buffer);assert.equal(dust.geometry.attributes.position.version,version);
  }
  a.animate(6,.130001);assert.ok(visibleOpacity(haze)<1e-9,'re-entry cannot reuse an interior opacity');
 }
});

test('interior haze and all ray opacity retain exact old sine values in every quality and lighting mode',()=>{
 for(const r2 of [false,true]){
  const {atmosphere:a,haze,rays}=make(r2);
  for(const quality of ['economy','balanced','high'])for(const preview of [false,true]){
   a.setQuality(quality,preview);
   for(const time of [0,.05,1,17,12345])for(const mood of [.65,.650001,.8,1,2]){
    a.animate(time,mood);
    assert.equal(haze.material.opacity,oldHaze(r2,time));
    assert.equal(rays.material.opacity,oldRays(r2,time));
   }
  }
 }
});

test('actual spherical atmosphere keeps main23 geometry, instance, material and texture goldens at all radii',()=>{
 for(const r2 of [false,true])for(const radius of [170,261,510]){
  const row=make(r2,radius),key=Number(r2)+':'+radius;
  assert.equal(row.scene.children.length,3);
  assert.equal(digest(staticSnapshot(row.scene)),BASELINE[key].staticHash,key);
  for(const quality of ['economy','balanced','high'])for(const preview of [false,true]){
   row.atmosphere.setQuality(quality,preview);
   const budget=assertBudgets(row,r2,quality,preview);
   assert.equal(row.haze.visible,budget.haze>0);assert.equal(row.rays.visible,budget.beams>0);assert.equal(row.dust.visible,budget.motes>0);
   row.atmosphere.animate(2,.13);assert.equal(row.haze.visible,false);
   row.atmosphere.animate(2,.130001);assert.equal(row.haze.visible,budget.haze>0);
  }
 }
});

test('dust buffer goldens and upload cadence stay exact across threshold, zero, economy and preview pauses',()=>{
 const calls=[['a',1,1],['a',2,.12],['a',3,.4],['a',4,1],['q','economy'],['a',5,1],
  ['q','high',true],['a',6,1],['q','high'],['a',7,1],['a',8,.31],['a',9,.3100001],
  ['a',10,1],['a',11,0],['a',12,NaN],['q','balanced'],['a',13,.3],['a',14,1],['a',15,1],['a',16,1]];
 for(const r2 of [false,true])for(const radius of [170,261,510]){
  const row=make(r2,radius),{atmosphere:a,rays,dust}=row,key=Number(r2)+':'+radius;
  a.setQuality('balanced');let quality='balanced',preview=false,activeTicks=0,previousRayOpacity=rays.material.opacity;
  for(const [kind,x,y] of calls){
   if(kind==='q'){quality=x;preview=!!y;a.setQuality(quality,preview);continue;}
   const budget=(r2?r2AtmosphereBudget:forestAtmosphereBudget)(quality,preview),mood=strength(y);
   a.animate(x,y);
   if(mood)previousRayOpacity=oldRays(r2,x);
   assert.equal(rays.material.opacity,previousRayOpacity);
   assert.equal(dust.material.opacity,r2?.54:.65);
   assert.equal(rays.visible,budget.beams>0&&mood>.23);
   assert.equal(dust.visible,budget.motes>0&&mood>.31);
   if(dust.visible)activeTicks++;
   assert.equal(dust.geometry.attributes.position.version,Math.floor(activeTicks/3),key+' at '+x);
   const golden=BASELINE[key].checkpoints.find(p=>p.time===x);
   if(golden){assert.equal(hash(dust.geometry.attributes.position.array),golden.hash,key+' at '+x);assert.equal(dust.geometry.attributes.position.version,golden.version);}
  }
 }
});

test('1200 animation/quality updates reuse resources and leave static buffers, textures and physics unchanged',()=>{
 const colliders=forestColliders(),layout=createForestLayout(),counts={};
 const library={...THREE};
 for(const key of ['Vector3','Quaternion','Object3D','BufferGeometry','Float32BufferAttribute','BufferAttribute','MeshBasicMaterial','PointsMaterial','DataTexture','InstancedMesh','Points'])
  library[key]=new Proxy(THREE[key],{construct(target,args,newTarget){counts[key]=(counts[key]||0)+1;return Reflect.construct(target,args,newTarget);}});
 for(const r2 of [false,true]){
  const row=make(r2,261,library),{atmosphere:a,dust}=row,refs=references(row.scene),initial=immutableSnapshot(row.scene),allocated={...counts};
  const materials=row.scene.children.map(o=>o.material.version),instanceVersions=row.scene.children.filter(o=>o.instanceMatrix).map(o=>o.instanceMatrix.version),texture=dust.material.map,textureVersion=texture.version;
  for(let i=0;i<1200;i++){
   if(i%40===0)a.setQuality(['economy','balanced','high'][i/40%3],i%200===0);
   a.animate(i/60,[0,.13,.130001,.3,.65,1][i%6]);
  }
  const current=references(row.scene);assert.equal(current.length,refs.length);current.forEach((v,i)=>assert.equal(v,refs[i]));
  assert.deepEqual(immutableSnapshot(row.scene),initial);
  assert.deepEqual(row.scene.children.map(o=>o.material.version),materials);
  assert.deepEqual(row.scene.children.filter(o=>o.instanceMatrix).map(o=>o.instanceMatrix.version),instanceVersions);
  assert.equal(texture.version,textureVersion);assert.equal(dust.material.opacity,r2?.54:.65);assert.deepEqual(counts,allocated,'no THREE resources or vectors allocated during updates');
  assert.doesNotMatch(a.animate.toString(),/\bnew\s|\.clone\(|\.slice\(/,'no new arrays, clones or constructors in the frame callback');
 }
 assert.deepEqual(forestColliders(),colliders);assert.deepEqual(createForestLayout(),layout);
});

test('actual eased entry and exit build mist gradually and preserve exact full-depth appearance',()=>{
 for(const r2 of [false,true]){
  const {atmosphere:a,haze}=make(r2);a.setQuality('economy');a.animate(1,0);
  const original=oldHaze(r2,1);let blend=0,previous=0,firstVisible=null;
  for(let frame=1;frame<=60;frame++){
   blend+=(1-blend)*.065;a.animate(1,blend);const opacity=visibleOpacity(haze);
   assert.ok(opacity>=previous&&opacity-previous<original*.2);
   if(haze.visible&&firstVisible===null){firstVisible=frame;assert.ok(opacity<original*.04);}
   if(blend>=.65)assert.equal(opacity,original);
   previous=opacity;
  }
  assert.equal(firstVisible,3,'the pre-existing biome visibility threshold is unchanged');
  blend=1;previous=original;let lastVisible=original,hidden=false;
  for(let frame=1;frame<=70;frame++){
   blend+=(0-blend)*.065;a.animate(1,blend);const opacity=visibleOpacity(haze);
   assert.ok(opacity<=previous&&previous-opacity<original*.2);
   if(haze.visible)lastVisible=opacity;else hidden=true;
   previous=opacity;
  }
  assert.ok(hidden);assert.ok(lastVisible<original*.002,'exit crosses visibility threshold after fading almost to zero');
  a.animate(1,1);assert.equal(visibleOpacity(haze),original,'return to depth restores the exact old look');
 }
});
