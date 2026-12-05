// NGW M1.2 — first original ground mount, using the active procedural wolf rig.
// Visual-only: authoritative position, heading, hitboxes and equipment stay unchanged.
import {createForestWolfVisual} from './forest-wolf-visual.js?v=8';
export const FIRST_MOUNT_VISUAL_ID='forest_wolf';
export const RIDER_RAISE=1.04;
export const WOLF_MOUNT_SCALE=1.3;
export function mountRiderOffset(time=0,travelled=0,gaitPose=null){
 // During riding, follow the actual wolf's spine suspension, not a separate
 // timer: the saddle and passenger must rise and settle on the same stride.
 if(Number.isFinite(gaitPose?.bounce))
  return RIDER_RAISE+gaitPose.bounce*WOLF_MOUNT_SCALE*.88;
 const motion=Math.min(1,Math.max(0,Number.isFinite(travelled)?travelled/.13:0));
 return RIDER_RAISE+Math.sin((Number.isFinite(time)?time:0)*9)*.023*motion;
}
// One shared, texture-free draw for the tack, including both stirrups.
// Shapes are baked once; subsequent mounts only allocate a mesh and use the wolf spine.
const tackCache=new WeakMap();
function saddleTack(THREE){
 let assets=tackCache.get(THREE);
 if(!assets){
  const pos=[],norm=[],rgb=[],indices=[],parts=[];
  function append(geo,hex){
   const color=new THREE.Color(hex),p=geo.attributes.position,n=geo.attributes.normal,base=pos.length/3;
   for(let i=0;i<p.count;i++){
    pos.push(p.getX(i),p.getY(i),p.getZ(i));norm.push(n.getX(i),n.getY(i),n.getZ(i));
    rgb.push(color.r,color.g,color.b);
   }
   for(const i of geo.index.array)indices.push(base+i);
   parts.push([base,p.count]);
   geo.dispose();
  }
  const pad=(x,y,z,rx,ry,rz,hex,tilt=0)=>
   append(new THREE.SphereGeometry(1,10,5).scale(rx,ry,rz).rotateX(tilt).translate(x,y,z),hex);
  function blanket(start,end,hem){
   const vertices=[],faces=[],cols=8,rows=3;
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols*2-1,v=j/rows,z=start+(end-start)*v;
    const edge=Math.abs(u),width=.66-(.055*Math.abs((z+.87)/1.18-.5)*2);
    vertices.push(width*u,1.716-.48*edge**2+(hem ? .008 : 0),z+.066*edge**3*(z<-.22?1:-1));
   }
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=j*(cols+1)+i,b=a+cols+1;
    faces.push(a,b,a+1,a+1,b,b+1);
   }
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
   geo.setIndex(faces);geo.computeVertexNormals();
   append(geo,hem?0xd4a859:0x187d75);
  }
  blanket(-.87,.31,false);
  blanket(-.875,-.79,true);
  blanket(.234,.309,true);
  pad(0,1.70,-.24,.53,.17,.55,0x563323);
  pad(0,1.775,-.23,.43,.09,.43,0x81503a);
  pad(0,1.765,-.62,.41,.107,.14,0x65402b,.20);
  pad(0,1.826,.177,.29,.12,.17,0x67412a,-.25);
  for(const side of [-1,1]){
   append(new THREE.BoxGeometry(.045,.4,.105).rotateZ(side*.16).translate(side*.592,1.412,-.19),0x533727);
   append(new THREE.TorusGeometry(1,.15,4,10).scale(.115,.145,.16).rotateY(Math.PI/2)
     .translate(side*.628,1.185,-.19),0xac8245);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);geo.computeBoundingSphere();
  geo.userData.actorShared=true;
  geo.userData.tackParts=parts;
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.83});
  material.userData.actorShared=true;
  assets={geo,material};
  tackCache.set(THREE,assets);
 }
 const mesh=new THREE.Mesh(assets.geo,assets.material);
 mesh.name='SaddleAndHarness';mesh.castShadow=true;mesh.receiveShadow=true;
 return mesh;
}
function createVisual(THREE,actor){
 const wolf=createForestWolfVisual(THREE,0);
 wolf.root.scale.setScalar(WOLF_MOUNT_SCALE);
 wolf.root.name='NexGameWorldForestWolfMount';
 actor.root.add(wolf.root);
 wolf.body.add(saddleTack(THREE));
 // A separate mount body only; never reparent the original player's model.
 const originalHipX=actor.legs.map(leg=>leg.hip.position.x);
 return {wolf,originalHipX,wasRiding:false,root:wolf.root,lastHeading:null,lastTime:null};
}
export function syncForestWolfMount(THREE,actor,{riding=false,time=0,travelled=0,heading=null}={}){
 if(!actor?.root||!actor?.body||!Array.isArray(actor.legs))return;
 let visual=actor.root.userData.ngwMountVisual;
 if(!riding){
  if(visual){
   visual.root.visible=false;
   if(visual.wasRiding){
    for(let i=0;i<actor.legs.length;i++)
     {actor.legs[i].hip.position.x=visual.originalHipX[i];
      actor.legs[i].hip.rotation.z=0;}
   }
   visual.wasRiding=false;visual.lastHeading=null;visual.lastTime=null;
  }
  return;
 }
 if(!visual){
  visual=createVisual(THREE,actor);
  actor.root.userData.ngwMountVisual=visual;
 }
 visual.root.visible=true;
 visual.wasRiding=true;
 // Call after animateSphericalTauren: override only mounted joint poses.
 // Steer from actual angular progress and ignore teleports/reconnect snaps.
 const elapsed=Number.isFinite(visual.lastTime)?Math.max(.016,Math.min(.2,time-visual.lastTime)):1/60;
 const difference=Number.isFinite(heading)&&Number.isFinite(visual.lastHeading)?
  Math.atan2(Math.sin(heading-visual.lastHeading),Math.cos(heading-visual.lastHeading)):0;
 const turn=Math.abs(difference)>1?0:Math.max(-1,Math.min(1,difference/(elapsed*2.5)));
 visual.lastHeading=Number.isFinite(heading)?heading:null;
 visual.lastTime=time;
 const gaitPose=visual.wolf.animate(time,travelled,0,0,0,{}, {mounted:true,turn});
 const offset=mountRiderOffset(time,travelled,gaitPose);
 actor.body.position.y+=offset;
 for(let i=0;i<actor.legs.length;i++){
  const leg=actor.legs[i],sign=i===0?-1:1;
  leg.hip.position.y+=offset;
  leg.hip.position.x=visual.originalHipX[i]+sign*.22;
  // Point the knees forward and lower the ankles into the stirrups,
  // rather than trailing both feet behind the saddle blanket.
  leg.hip.rotation.x=-.40;
  leg.hip.rotation.z=sign*.24;
  leg.knee.rotation.x=1.56;
  leg.foot.rotation.x=-1.05;
  leg.foot.rotation.z=0;
 }
 // The seated silhouette tilts forward into the saddle while the wolf runs.
 actor.body.rotation.x+=.075+(gaitPose?.pitch||0)*.40;
 actor.body.rotation.z+=(gaitPose?.roll||0)*.48;
 for(const arm of actor.root.userData.poseBowDrawn?[]:actor.arms||[]){
  arm.shoulder.rotation.x-=.30;
  arm.elbow.rotation.x-=.17;
 }
}
