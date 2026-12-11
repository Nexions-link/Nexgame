import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createNorthScoutClearingArt} from '../north-scout-clearing-art.js';
import {NORTH_SCOUT_ROUTES,NORTH_SCOUT_SUPPLY,NORTH_SCOUT_FORK} from '../north-scout-survey.js';
import {forestLocalPoint} from '../whispering-forest.js';
import {canWalkCamp} from '../sphere-physics.js';

test('draft camp has one opaque mesh and no extra render resources',()=>{
 const scene=new THREE.Scene();
 const art=createNorthScoutClearingArt(THREE,{scene,radius:261,heightAt:n=>Math.sin(n.x*8)*.58});
 assert.deepEqual(scene.children,[art]);
 assert.ok(art.geometry.attributes.position.count/3<=700);
 assert.ok(art.geometry.attributes.position.array.every(Number.isFinite));
 assert.ok(art.geometry.attributes.normal.array.every(Number.isFinite));
 assert.equal(art.geometry.groups.length,0);
 assert.equal(art.material.map,null);assert.equal(art.material.transparent,false);
 assert.equal(art.castShadow,false);
 assert.ok(art.geometry.boundingSphere.radius<50);
 const orig=[...art.geometry.attributes.position.array];
 art.userData.setSignalPhase('clear');
 const changed=[...art.geometry.attributes.position.array];
 assert.ok(changed.some((value,i)=>value!==orig[i]));
 assert.ok(changed.filter((value,i)=>value!==orig[i]).length<=9);
 art.userData.setSignalPhase('expired');
 assert.deepEqual([...art.geometry.attributes.position.array],orig);
 assert.deepEqual(scene.children,[art]);
});

test('both drafted routes arrive at one shared open clearing',()=>{
 assert.ok(canWalkCamp(NORTH_SCOUT_SUPPLY.x,NORTH_SCOUT_SUPPLY.z,3.2,261));
 for(const route of Object.values(NORTH_SCOUT_ROUTES)){
  assert.equal(route.at(-1),NORTH_SCOUT_SUPPLY);
  assert.equal(route[0],NORTH_SCOUT_FORK);
  for(let i=1;i<route.length;i++)for(let j=0;j<=32;j++){
   const a=route[i-1],b=route[i],t=j/32;
   const p=forestLocalPoint(a.lon+(b.lon-a.lon)*t,a.lat+(b.lat-a.lat)*t);
   assert.ok(canWalkCamp(p.x,p.z,.62,261),JSON.stringify({a,b,j,p}));
  }
 }
});

test('only accepted north scout stages add the correct actionable waypoint',async()=>{
 const {questWaypoint,trackedQuestMap,isAcceptedQuest}=await import('../starter-quest-guidance.js');
 const {questProgressSummary}=await import('../quest-progress-panel.js');
 const {NORTH_SCOUT_FORK,NORTH_SCOUT_CROSSING,NORTH_SCOUT_RIDGE_MARK,NORTH_SCOUT_SUPPLY}=await import('../north-scout-survey.js');
 for(const [stage,route,point] of [[0,null,null],[1,null,NORTH_SCOUT_FORK],[2,'crossing',NORTH_SCOUT_CROSSING],
   [2,'ridge',NORTH_SCOUT_RIDGE_MARK],[3,'ridge',NORTH_SCOUT_SUPPLY],[4,'ridge',null]]){
  const state={northScout:{stage,route}};
  assert.equal(isAcceptedQuest('north-scout',state),!!point);
  const marker=questWaypoint('north-scout',state);
  const tracked=trackedQuestMap('north-scout',state);
  const hud=questProgressSummary('north-scout',state);
  if(point){
   assert.deepEqual(tracked.points,[{x:point.x,z:point.z}]);
   assert.equal(marker.x,point.x);
   assert.equal(hud.detail,marker.title);
  }else assert.deepEqual([marker,tracked,hud],[null,null,null]);
 }
});
