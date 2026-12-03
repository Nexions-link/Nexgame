// A handful of shared geometry pieces near the starter lake; no new light,
// shadows, textures, animation passes or physics geometry.
import {FISHING_GUIDE,FISHING_SPOTS} from './fishing-data.js?v=2';
import {LAKE_SURFACE} from './start-zone.js?v=64621';

export function createFishingScene({THREE,scene,toNormal,heightAt,createGuide}){
 const root=new THREE.Group(),up=new THREE.Vector3(0,1,0);
 root.name='starter-fishing';root.visible=false;scene.add(root);
 const wood=new THREE.MeshStandardMaterial({color:'#664d32',roughness:.92});
 const gold=new THREE.MeshBasicMaterial({color:'#e4c47f'});
 const ringMat=new THREE.MeshBasicMaterial({color:'#7aefe2',transparent:true,opacity:.64,side:THREE.DoubleSide,depthWrite:false});
 const reed=new THREE.MeshStandardMaterial({color:'#527c62',roughness:1});
 const poleGeo=new THREE.CylinderGeometry(.035,.075,1,6);
 const ringGeo=new THREE.RingGeometry(.70,.75,24);
 const buoyGeo=new THREE.SphereGeometry(.14,9,7);
 const buoyMat=new THREE.MeshBasicMaterial({color:'#e96c49'});
 const groupAt=(x,z,water=false)=>{
  const n=toNormal(x,z,261),g=new THREE.Group();
  g.position.copy(n).multiplyScalar(261+(water?LAKE_SURFACE+.06:heightAt(n)));
  g.quaternion.setFromUnitVectors(up,n);root.add(g);return g;
 };
 const guide=createGuide?.();
 if(guide?.root){
  root.add(guide.root);
  const n=toNormal(FISHING_GUIDE.x,FISHING_GUIDE.z,261);
  guide.root.position.copy(n).multiplyScalar(261+heightAt(n));
  guide.root.quaternion.setFromUnitVectors(up,n);
  guide.root.rotateY(Math.PI*.65);
  guide.root.scale.setScalar(.91);
  guide.root.traverse(part=>{if(part.isMesh)part.castShadow=false;});
 }
 const sign=groupAt(FISHING_GUIDE.x-.52,FISHING_GUIDE.z+.6);
 const shaft=new THREE.Mesh(poleGeo,wood);shaft.position.y=.6;shaft.scale.y=1.3;sign.add(shaft);
 const plaque=new THREE.Mesh(new THREE.BoxGeometry(.61,.29,.12),wood);
 plaque.position.y=1.15;sign.add(plaque);
 const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.11),gold);gem.position.set(0,1.15,.11);sign.add(gem);
 const spots=new Map();
 for(const spot of FISHING_SPOTS){
  const water=groupAt(spot.waterX,spot.waterZ,true),bank=groupAt(spot.x,spot.z);
  const ring=new THREE.Mesh(ringGeo,ringMat);ring.rotation.x=-Math.PI/2;water.add(ring);
  const marker=new THREE.Mesh(buoyGeo,buoyMat);
  marker.position.y=.11;marker.visible=false;water.add(marker);
  for(const [x,z,r] of [[-.35,0,-.17],[.06,-.22,.13],[.38,.08,.23]]){
   const stalk=new THREE.Mesh(poleGeo,reed);stalk.position.set(x,.44,z);stalk.rotation.z=r;bank.add(stalk);
  }
  spots.set(spot.id,{ring,marker});
 }
 return {
  visible(flag){root.visible=flag;},
  update(elapsed,spot,phase){
   if(!root.visible)return;
   for(const [id,{ring,marker}] of spots){
    const active=spot?.id===id;
    marker.visible=active;
    if(active)marker.position.y=phase==='bite'?-.04:.10+Math.sin(elapsed*3.4)*.03;
    ring.scale.setScalar(active&&phase==='bite'?1.1+Math.sin(elapsed*9)*.10:1);
   }
  }
 };
}
