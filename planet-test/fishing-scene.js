// Fishing props are only created on the signed-in game route. The portal
// preview shares neither their scene objects nor the fishing HUD.
import {FISHING_GUIDE} from './fishing-data.js?v=3';
import {createNaracheFishingSign} from './narache-fishing-sign.js?v=64664';
import {createFishingSeat} from './fishing-seat.js?v=1';

export function createFishingScene({THREE,scene,hero,toNormal,heightAt,createGuide}){
 const root=new THREE.Group(),up=new THREE.Vector3(0,1,0);
 root.name='starter-fishing';root.visible=false;scene.add(root);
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
 const sign=createNaracheFishingSign(THREE);
 const n=toNormal(FISHING_GUIDE.x-.52,FISHING_GUIDE.z+.6,261);
 sign.position.copy(n).multiplyScalar(261+heightAt(n));
 sign.quaternion.setFromUnitVectors(up,n);
 sign.rotateY(.24);root.add(sign);
 let seat=null;
 return {
  visible(flag){root.visible=flag;},
  set(spot,phase,time){
   if(!seat&&spot)seat=createFishingSeat({THREE,scene,hero,toNormal});
   seat?.set(spot,phase,time);
  },
  update(time){seat?.update(time);}
 };
}
