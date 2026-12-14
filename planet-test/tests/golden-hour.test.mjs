import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {weatherPixels,createDaySky,canopyWind,paintValley,lightHero} from '../golden-hour.js';

test('weather texture is deterministic and has a complete mip base',()=>{
 const pixels=weatherPixels();
 assert.equal(pixels.length,256*256*4);
 assert.deepEqual(pixels,weatherPixels());
 assert.ok(pixels.every((x,i)=>i%4!==3||x===255));
});

test('sky follows local up around the globe, hides in orbit and leaves the camera alone',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),sun=new T.DirectionalLight();
 const sky=createDaySky(T,scene),fog=new T.Fog(0x99ccdd);
 const up=new T.Vector3(1,0,0);
 camera.position.set(312,5,7);
 sky.update(camera,up,sun,fog,10,true);
 assert.deepEqual(scene.children[0].position,new T.Vector3(312,5,7));
 assert.ok(sky.uniforms.zenith.value.equals(up));
 assert.equal(sky.uniforms.clockTime.value,10);
 sky.update(camera,up,sun,fog,11,false);
 assert.equal(scene.children[0].visible,false);
});

test('wind and material detail reuse the existing batches and preserve transforms',()=>{
 const scene=new T.Scene(),geo=new T.BoxGeometry();
 function mesh(name,material=new T.MeshStandardMaterial()){
  const m=new T.InstancedMesh(geo,material,2);
  m.name=name;scene.add(m);return m;
 }
 const tree=mesh('forest-oak-crown'),trunk=mesh('forest-ancient-trunks');
 const vertices=geo.attributes.position.array.slice(),instances=tree.instanceMatrix.array.slice();
 const before=trunk.material.onBeforeCompile;
 const sky=createDaySky(T,scene);
 canopyWind(scene,sky.uniforms);
 assert.equal(before,trunk.material.onBeforeCompile);
 assert.notEqual(before,tree.material.onBeforeCompile);
 paintValley(mesh('soil'),mesh('water',new T.MeshPhongMaterial()),mesh('grass'),sky.uniforms);
 lightHero(mesh('hero'));
 assert.equal(scene.children.length,7);
 assert.deepEqual(vertices,geo.attributes.position.array);
 assert.deepEqual(instances,tree.instanceMatrix.array);
});
