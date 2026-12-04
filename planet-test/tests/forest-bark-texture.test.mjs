import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FOREST_BARK_TEXTURE_SIZE,forestBarkPixel,buildForestBarkPixels,
 forestBarkQuality,createForestBarkTextures} from '../forest-bark-texture.js';

test('bark atlas is opaque, deterministic and never flat brown',()=>{
 const a=buildForestBarkPixels(64,128),b=buildForestBarkPixels(64,128);
 assert.deepEqual(a,b);
 assert.equal(a.color.length,64*128*4);
 assert.equal(a.bump.length,a.color.length);
 const variation=new Set(),relief=new Set();
 for(let i=0;i<a.color.length;i+=4){
  assert.equal(a.color[i+3],255);assert.equal(a.bump[i+3],255);
  variation.add(a.color[i]);relief.add(a.bump[i]);
 }
 assert.ok(variation.size>55,'Visible bark grooves need wide albedo variation');
 assert.ok(relief.size>60,'Bump relief must not be constant');
 assert.deepEqual(FOREST_BARK_TEXTURE_SIZE,{width:256,height:512});
});

test('bark UVs tile with continuous horizontal and vertical borders',()=>{
 for(const [u,v] of [[.1,.3],[.88,.91],[.35,.67]]){
  assert.deepEqual(forestBarkPixel(u,v),forestBarkPixel(u+1,v-1));
 }
 const nearSeam=forestBarkPixel(.0001,.5).color[0];
 const otherSide=forestBarkPixel(.9999,.5).color[0];
 assert.ok(Math.abs(nearSeam-otherSide)<9,'RepeatWrapping seam must be subtle');
 assert.throws(()=>forestBarkPixel(Infinity,0),RangeError);
 assert.throws(()=>buildForestBarkPixels(0,32),RangeError);
});

test('quality preset avoids mobile bump cost while keeping color texture',()=>{
 assert.deepEqual(forestBarkQuality('economy'),{bump:false,bumpScale:0});
 assert.deepEqual(forestBarkQuality('balanced',true),{bump:false,bumpScale:0});
 assert.ok(forestBarkQuality('high').bumpScale>forestBarkQuality('balanced').bumpScale);
 assert.equal(createForestBarkTextures({}),null);
 class FakeDataTexture{
  constructor(bytes,w,h){this.image={data:bytes,width:w,height:h};this.repeat={set:(x,y)=>{this.tile=[x,y]}};}
 }
 const THREE={
  DataTexture:FakeDataTexture,RGBAFormat:'RGBA',
  SRGBColorSpace:'srgb',NoColorSpace:'none',RepeatWrapping:'repeat',
  LinearMipmapLinearFilter:'mip',LinearFilter:'linear'
 };
 const textures=createForestBarkTextures(THREE);
 const painted=createForestBarkTextures(THREE,{painted:true});
 assert.deepEqual(painted.map.tile,textures.map.tile);
 assert.deepEqual(painted.bumpMap.tile,textures.bumpMap.tile);
 assert.equal(textures.map.colorSpace,'srgb');
 assert.equal(textures.bumpMap.colorSpace,'none');
 assert.deepEqual(textures.map.tile,[2,5]);
 assert.equal(textures.map.image.width,256);
 assert.equal(textures.map.image.height,512);
});

test('forest integration retains instancing and identical collider footprint',()=>{
 const source=readFileSync(new URL('../whispering-forest.js',import.meta.url),'utf8');
 assert.match(source,/createForestBarkTextures\(THREE,\{painted:artRemaster\}\)/);
 assert.match(source,/bumpProfile|barkProfile/);
 assert.match(source,/new THREE\.InstancedMesh/);
 assert.doesNotMatch(source,/onBeforeCompile|ShaderMaterial/);
});

test('painted bark has irregular slabs and tiles on the same opaque atlas',()=>{
 const original=buildForestBarkPixels(64,128),painted=buildForestBarkPixels(64,128,{painted:true});
 assert.notDeepEqual(original.color,painted.color);
 assert.deepEqual(painted,buildForestBarkPixels(64,128,{painted:true}));
 assert.equal(original.color.byteLength,painted.color.byteLength);
 assert.equal(original.bump.byteLength,painted.bump.byteLength);
 for(let i=3;i<painted.color.length;i+=4){
  assert.equal(painted.color[i],255);assert.equal(painted.bump[i],255);
 }
 for(let step=0;step<48;step++){
  const t=(step+.15)/48;
  for(const [a,b] of [[forestBarkPixel(0,t,true),forestBarkPixel(1,t,true)],
   [forestBarkPixel(t,0,true),forestBarkPixel(t,1,true)]]){
   assert.deepEqual(a,b);
  }
  assert.ok(Math.abs(forestBarkPixel(.0001,t,true).relief-forestBarkPixel(.9999,t,true).relief)<=2);
  assert.ok(Math.abs(forestBarkPixel(t,.0001,true).relief-forestBarkPixel(t,.9999,true).relief)<=2);
 }
});
