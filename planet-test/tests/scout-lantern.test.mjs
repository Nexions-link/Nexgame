import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {SCOUT_LANTERN as point,createScoutLanternArt} from '../scout-lantern.js';
import {forestTrailLatitude,forestLocalPoint,forestDistance,blocksForestAtLocal,FOREST_CAMP} from '../whispering-forest.js';
import {EXPEDITION_SITES} from '../expedition-quest.js';
import {nearbyInteractable} from '../interaction-targeting.js';
import {isQuestSpeakerInReach,questDockAllowsWorld} from '../quest-dock.js';

test('lantern is past the camp, beside the main trail and independent of existing sites',()=>{
 assert.ok(forestDistance(point.lon,point.lat,FOREST_CAMP.lon,FOREST_CAMP.lat)>FOREST_CAMP.clearingRadius+20);
 assert.ok(EXPEDITION_SITES.every(p=>forestDistance(point.lon,point.lat,p.lon,p.lat)>p.range+point.range+8));
 assert.ok(EXPEDITION_SITES[1].lon>point.lon);
 const trail=forestLocalPoint(point.lon,forestTrailLatitude(point.lon));
 for(let step=0;step<=8;step++){
  const t=step/8;
  assert.equal(blocksForestAtLocal(trail.x+(point.x-trail.x)*t,trail.z+(point.z-trail.z)*t),false);
 }
});
test('inspection observes existing nearest-visible rules and nonblocking dock range',()=>{
 const target={kind:'scoutLantern',root:{visible:true}};
 let distance=()=>point.range;
 assert.equal(nearbyInteractable([target],distance),target);
 assert.equal(isQuestSpeakerInReach(target,'scoutLantern',distance),true);
 assert.equal(questDockAllowsWorld({hidden:false,dataset:{kind:'scoutLantern'}}),true);
 distance=()=>point.range+.001;
 assert.equal(nearbyInteractable([target],distance),null);
 assert.equal(isQuestSpeakerInReach(target,'scoutLantern',distance),false);
 target.root.visible=false;
 assert.equal(nearbyInteractable([target],()=>0),null);
});
test('all stone, wood and painted light fit one bounded opaque batch',()=>{
 const mesh=createScoutLanternArt(THREE),g=mesh.geometry;
 assert.ok(mesh.isMesh&&!mesh.children.length&&!Array.isArray(mesh.material));
 assert.equal(mesh.material.map,null);
 assert.equal(mesh.material.transparent,false);
 assert.equal(g.groups.length,0);
 assert.ok(g.attributes.position.count/3<=840);
 assert.equal(g.attributes.color.count,g.attributes.position.count);
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
 g.computeBoundingBox();
 assert.ok(g.boundingBox.min.y>=-.025&&g.boundingBox.max.y<2.8);
 assert.ok(g.boundingBox.max.x-g.boundingBox.min.x<3.2);
});
