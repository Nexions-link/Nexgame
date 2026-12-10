import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {createWhisperingForest,forestCampPoint,FOREST_CAMP,FOREST_CAMP_PROPS,
 forestColliders} from '../whispering-forest.js';

test('camp shelters track local spherical terrain instead of floating on center tangent plane',()=>{
 const R=261,scene=new THREE.Scene(),before=forestColliders();
 const heightAt=n=>2.7*n.x+1.3*n.z+1.9*Math.sin(n.x*13)+.8*Math.cos(n.z*17);
 const forest=createWhisperingForest(THREE,{scene,radius:R,heightAt});
 const camp=scene.children.find(o=>o.name==='forest-expedition-camp');
 assert.ok(camp);
 camp.updateMatrixWorld(true);
 for(const shelter of FOREST_CAMP_PROPS.filter(p=>p.kind==='tent')){
  const foundation=camp.children.find(o=>o.geometry?.type==='CylinderGeometry'&&
   Math.abs(o.geometry.parameters.radiusTop-shelter.r)<1e-6);
  assert.ok(foundation,'missing tent foundation');
  const pos=foundation.getWorldPosition(new THREE.Vector3());
  const geo=forestCampPoint(shelter.dx,shelter.dz,R);
  const normal=new THREE.Vector3(Math.cos(geo.lat)*Math.sin(geo.lon),
   Math.sin(geo.lat),Math.cos(geo.lat)*Math.cos(geo.lon));
  const targetRadius=R+heightAt(normal);
  const actual=pos.dot(normal);
  assert.ok(Math.abs(actual-targetRadius-.19)<.11,
   'tent center must follow its own terrain, not center-camp altitude');
  assert.ok(foundation.geometry.parameters.height>=1.1,
   'lower tent skirt must extend below small terrain slopes');
 }
 assert.deepEqual(forestColliders(),before);
 assert.equal(forest.treeCount,400);
});
test('ground sampling applies to all camp props but never changes server collision positions',()=>{
 const source=readFileSync(new URL('../whispering-forest.js',import.meta.url),'utf8');
 assert.match(source,/function campGroundOffset\(dx,dz\)/);
 assert.match(source,/forestCampPoint\(dx,dz,radius\)/);
 assert.match(source,/y\+campGroundOffset\(x,z\)/);
 assert.doesNotMatch(source,/FOREST_CAMP_PROPS\.push/);
});
test('the three sewn tent canopies are grounded without new materials in the globe preview',()=>{
 const R=261,heightAt=n=>1.3*n.x+2.7*n.z;
 const scene=new THREE.Scene(),preview=new THREE.Scene();
 createWhisperingForest(THREE,{scene,radius:R,heightAt,artRemaster:true});
 createWhisperingForest(THREE,{scene:preview,radius:R,heightAt,artRemaster:false});
 const shapes=scene.getObjectByName('forest-expedition-camp').children.filter(o=>o.name==='scout-sewn-canopy');
 assert.equal(shapes.length,3);
 assert.equal(preview.getObjectByName('scout-sewn-canopy'),undefined);
 const camp=scene.getObjectByName('forest-expedition-camp');
 assert.equal(camp.children.filter(o=>o.geometry?.type==='CylinderGeometry'&&
   FOREST_CAMP_PROPS.some(p=>p.kind==='tent'&&p.r===o.geometry.parameters.radiusTop)).length,0);
 for(const [i,t] of FOREST_CAMP_PROPS.filter(p=>p.kind==='tent').entries()){
  const m=shapes[i];
  assert.equal(m.position.x,t.dx);assert.equal(m.position.z,t.dz);
  assert.equal(m.material.map,null);assert.equal(m.geometry.groups.length,0);
  assert.ok(m.geometry.attributes.position.count/3<=300);
  m.geometry.computeBoundingBox();
  assert.ok(m.geometry.boundingBox.max.y<t.r*1.67+.66);
  assert.ok(m.geometry.boundingBox.min.y<0,'the painted shell extends below local ground');
  assert.ok(Math.abs(m.rotation.y-Math.atan2(-t.dx,-t.dz))<1e-10);
 }
});
