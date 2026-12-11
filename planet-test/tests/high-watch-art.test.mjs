import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createHighWatchArt} from '../high-watch-art.js';

test('forest shelter geometry has one lightweight opaque batch',()=>{
 const scene=new THREE.Scene();
 const art=createHighWatchArt(THREE,{scene,radius:261,heightAt:n=>Math.sin(n.x*8)*.58});
 assert.deepEqual(scene.children,[art]);
 const pos=art.geometry.getAttribute('position');
 assert.ok(pos.count/3>420&&pos.count/3<=600);
 assert.ok(pos.array.every(Number.isFinite));
 assert.ok(art.geometry.getAttribute('normal').array.every(Number.isFinite));
 assert.equal(art.geometry.groups.length,0);
 assert.equal(art.material.map,null);
 assert.equal(art.castShadow,false);
});
