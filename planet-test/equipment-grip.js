import {FLINT_PALM_Y,FLINT_GRIP_Z,FLINT_BOW_PALM,setFlintHandPose} from './flintwalker-extremities.js?v=64655';

// Native wrist bases plus approved offsets. Transforms stay actor-local.
export function equipmentGrip(slot,tuning={}){
 const radians=degrees=>(degrees||0)*Math.PI/180;
 return {x:(slot==='shield'?Math.PI:-Math.PI/2)+radians(tuning.handX),
  y:radians(tuning.handY),z:radians(tuning.handZ),order:'XYZ'};
}

// Centers measured on each asset's grip, not its bounding box. The shield
// handles are behind the front face (+Z); the axe blade is at its -Y end.
export const FLINT_GEAR_CONTACT=Object.freeze({
 axe:[0,-.36,0],sword:[0,-.12,0],dagger:[0,-.13,0],
 round:[0,0,-.115],kite:[.08,-.085,-.147]
});

export function applyEquipmentTransform(mesh,hand,{slot,kind,tuning,sourceId,custom=false}){
 const radians=degrees=>degrees*Math.PI/180,key=slot==='shield'?'shield':kind;
 let grip=equipmentGrip(slot,tuning);
 mesh.position.set(tuning.posX,tuning.posY,tuning.posZ);
 mesh.rotation.set(radians(tuning[key+'X']),radians(tuning[key+'Y']),radians(tuning[key+'Z']),'YXZ');
 mesh.scale.setScalar(slot==='shield'&&sourceId===2210?.8:1);
 const contact=FLINT_GEAR_CONTACT[kind];
 if(!custom&&contact&&hand.name.startsWith('flint-hand-')){
  const handle=mesh.position.clone().set(...contact).multiplyScalar(mesh.scale.x);
  const target=mesh.position.clone();
  if(slot==='shield'){
   grip={x:-Math.PI/2,y:0,z:0,order:'XYZ'};
   // Wrist +Z is the vertical handle, while the decorated side points
   // forward/outward and the kite's point faces the ground.
   mesh.rotation.set(Math.PI/2,-.18,0,'XYZ');
   target.set(...FLINT_BOW_PALM);
  }else{
   const up=target.clone().set(0,1,0).applyQuaternion(mesh.quaternion);
   const adjust=mesh.quaternion.clone().setFromUnitVectors(up,target.clone().set(kind==='axe'?1:-1,0,0));
   mesh.quaternion.premultiply(adjust);
   target.set(0,FLINT_PALM_Y,FLINT_GRIP_Z);
  }
  mesh.position.copy(target.sub(handle.applyQuaternion(mesh.quaternion)));
  setFlintHandPose(hand,slot==='shield'?'bow':'fist');
 }
 hand.rotation.set(grip.x,grip.y,grip.z,grip.order);
 return grip;
}
