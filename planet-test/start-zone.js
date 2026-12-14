import {paintValley,meadowFringe} from './golden-hour.js?v=64689';
import {createNaracheForestSign} from './narache-forest-sign.js?v=1';
import {createNaracheTotem} from './narache-totem-art.js?v=1';
import {createOrc,equipHunterVisual} from './orc-avatar.js?v=64658';
import {getActorOutfitMaps} from './actor-outfit-materials.js?v=1';
import {createSmoothActorForm,getSmoothActorPrimitives} from './smooth-actor-geometry.js?v=1';
import {createLandscapeMap} from '../landscape.js?v=0.6.46.44';
import {forestEntranceTilePixel} from './forest-ground-texture.js?v=64670';
import {createR2MaterialMaps} from './r2-materials.js?v=1';
import {forestLocalPoint,forestTrailLatitude} from './whispering-forest.js?v=21';
import {createSphericalMeadow} from './sphere-meadow.js?v=64676';
import {createVillageVisuals} from './village-visuals.js?v=2';
import {createTaurenVisualDetails} from './tauren-visual-details.js?v=8';
import {createTaurenFurLockGeometry,carveTaurenHornRadius} from './tauren-hero-sculpt.js?v=3';
import {createWindsweptMane} from './tauren-windswept.js?v=1';
import {createFisherMantle,createStonehornMantle} from './tauren-costume.js?v=2';
import {createTaurenAnatomy} from './tauren-anatomy.js?v=4';
import {getTaurenSurfaceMaps} from './tauren-fur-textures.js?v=2';
import {hornPathPoints,hornRadius} from './tauren-horn-profile.js?v=1';
import {canWalkCamp} from './sphere-physics.js?v=14';
import {LONGHOUSE,insideHouse,buildHearthHouse} from './hearth-house.js?v=10';
import {remasterHearthRoof} from './hearth-house-roof-art.js?v=64674';
import {remasterHearthFacade} from './hearth-house-facade-art.js?v=64681';
import {applyHearthSurfacePaint} from './hearth-surface-paint.js?v=1';
import {createTentCanopyGeometry,paintTentHide} from './tent-canopy-art.js?v=1';
import {createNaracheTrees,NARACHE_TREE_ANCHORS} from './narache-tree-art.js?v=64677';
import {paintNaracheYardPixel,naracheYardGrassWear} from './narache-yard-art.js?v=64676';
import {createNaracheTent} from './narache-tent-art.js?v=64675';
import {createRoofTransparency,createSurfaceTransparency} from './roof-transparency.js?v=3';
import {createHouseRat} from './house-rat.js?v=9';
import {VALLEY_MESAS,VALLEY_ROCKS} from './planet-landmarks.js?v=1';
import {createValleyStoneGeometry} from './valley-stone-sculpt.js?v=1';
import {createForestGateStoneBatch} from './forest-gate-stone.js?v=64678';
import {createNaracheValleyWall,NARACHE_VALLEY_WALLS} from './narache-valley-art.js?v=64678';
import {createNaracheLakeBluff,NARACHE_LAKE_BLUFFS} from './narache-lake-bluffs.js?v=64682';
import {createNaracheHorizonCliff,NARACHE_HORIZON_CLIFFS} from './narache-horizon.js?v=64687';
import {lakeSurfaceColor,paintLakeRipples,paintLakeBankPixel,NARACHE_BANK_PAINT_OUTER_RADIUS} from './lake-surface-paint.js?v=64680';
import {createNaracheHearth,paintNaracheHearthGround} from './narache-hearth-art.js?v=2';
import {createLakeReedArt} from './lake-reed-art.js?v=1';
import {createBanditCampVisuals} from './bandit-camp-visuals.js?v=3';
import {BANDIT_CAMP,BANDIT_CHIEF_PATH} from './bandit-camp-data.js?v=2';

// Spherical NexGame starting zone prototype.
// Layout, terrain, village and character geometry derived from the actual main-game
// start zone, copied into this isolated module. No main game imports or networking.
export const START_RADIUS=261;
const TAU=Math.PI*2;
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
export const LAKE={x:30,z:26,radiusX:17.2,radiusZ:12.5,maxDepth:10.5};
// A shared geodesic connector continues the road into the tall forest.
export const FOREST_ROAD_CONNECTOR=Object.freeze(Array.from({length:13},(_,i)=>{
 const lon=.164+i*.018;
 const p=forestLocalPoint(lon,forestTrailLatitude(lon),START_RADIUS);
 return Object.freeze([p.x,p.z]);
}));
export const ROUTES=[[[0,9],[-2,0],[-5,-12],[-8,-26],[-18,-42]],[[0,3],[13,5],[25,2],[38,-9],...FOREST_ROAD_CONNECTOR],[[0,9],[1,24],[12,37],[32,43]],
 [[-34,-12],[-46,-10],[-57,-5],[BANDIT_CAMP.center.x,BANDIT_CAMP.center.z]],BANDIT_CHIEF_PATH];
const PATHS=[];
for(const [ri,route] of ROUTES.entries())for(let j=0;j<route.length-1;j++){const a=route[j],b=route[j+1];PATHS.push({ax:a[0],az:a[1],dx:b[0]-a[0],dz:b[1]-a[1],width:ri===4?1.85:2.55})}
const clamp01=x=>Math.max(0,Math.min(1,x));
const shoreVariation=a=>1+.041*Math.sin(3*a+.5)+.026*Math.cos(5*a-1.2)+.014*Math.sin(9*a+.3);
export function lakeRadius(x,z){const dx=(x-LAKE.x)/LAKE.radiusX,dz=(z-LAKE.z)/LAKE.radiusZ;return Math.hypot(dx,dz)/shoreVariation(Math.atan2(dz,dx))}
const natural=(x,z)=>smooth(10,29,Math.hypot(x+5,z-4))*(Math.sin(x*.055)*Math.cos(z*.067)*1.65+Math.sin(z*.13+x*.047)*.6);
export const LAKE_SURFACE=natural(LAKE.x,LAKE.z)+.22;
const hearthElevation=natural(-27,-2);
export function startHeightAt(x,z){
 const outside=Math.max(Math.abs(x+27)-10.4,Math.abs(z+2)-9.6);
 const original=natural(x,z);
 const native=outside>=3.6?original:original+(hearthElevation-original)*(1-smooth(-.6,3.6,outside));
 const r=lakeRadius(x,z);
 if(r>=1.24)return native;
 if(r<=1)return LAKE_SURFACE+.26-(LAKE.maxDepth+.26)*smooth(0,1,1-r);
 const bank=LAKE_SURFACE+.26+.17*Math.sin(Math.PI*(r-1)/.24);
 return bank+(native-bank)*smooth(1.025,1.24,r);
}
// Original lake physics: shallow water is traversable, deep lakebed is not.
// Reuse the original 124x124 grid and untouched inner meadow. The eastern
// outermost vertices gradually extend up to 9 metres into the forest;
// no new geometry, draw call, collision geometry or camera adjustment.
export function startTerrainVisualPoint(x,z){
 const d=Math.hypot(x,z);
 if(!d)return {x,z};
 const east=smooth(44,69,x);
 const rim=smooth(65,84,d);
 const radius=d+9*east*rim;
 return {x:x*radius/d,z:z*radius/d};
}
// Coarse-sphere and high-resolution tile lighting converge to the same
// radial normal at the actual seam, eliminating a hard specular break.
export function startTerrainSeamNormalWeight(x,z){
 const distance=Math.hypot(x,z);
 return smooth(45,72,x)*smooth(73,88,distance)*(1-smooth(108,124,distance));
}
// Four broken beds, planted just below the visible waterline on the north bank.
const NARACHE_CARPTAIL_BEDS=[
 [[-2.14,.873,1.34],[-2.10,.840,1.62],[-2.06,.892,1.26]],
 [[-1.87,.873,1.25],[-1.85,.821,1.53],[-1.80,.862,1.72],[-1.76,.895,1.24]],
 [[-1.54,.844,1.59],[-1.50,.884,1.29],[-1.46,.835,1.71]],
 [[-1.19,.892,1.27],[-1.17,.837,1.57],[-1.13,.888,1.18]]
];
export function naracheNorthWaterReeds(){
 return NARACHE_CARPTAIL_BEDS.flat().map(([angle,rad,h],i)=>{
  const r=rad*shoreVariation(angle);
  return {x:LAKE.x+Math.cos(angle)*LAKE.radiusX*r,z:LAKE.z+Math.sin(angle)*LAKE.radiusZ*r,
   h,spin:angle+Math.sin(i*12.61)*2.2};
 });
}
export function canWadeAtLocal(x,z){
 return Math.max(0,LAKE_SURFACE-startHeightAt(x,z))<=1.12;
}
export function pathWear(x,z){
 let v=0;
 for(const p of PATHS){const d=p.dx*p.dx+p.dz*p.dz;const t=clamp01(((x-p.ax)*p.dx+(z-p.az)*p.dz)/d),dist=Math.hypot(x-p.ax-p.dx*t,z-p.az-p.dz*t);
 v=Math.max(v,1-smooth(.9,p.width,dist));}
 return v;
}
export function startColorAt(x,z){
 const near=lakeRadius(x,z),worn=pathWear(x,z);
 let c=[.37,.50,.28];const grain=.075*Math.sin(x*.37+z*.13)*Math.cos(z*.23-x*.17);
 c=c.map((v,i)=>v+grain*(i===1?.85:1));
 if(worn>.001)c=c.map((v,i)=>v+( [ .63,.49,.29][i]-v)*worn);
 if(near<1.24){const sand=1-smooth(1.02,1.24,near),silt=1-smooth(.65,.99,near);
   c=c.map((v,i)=>v+([.68,.62,.43][i]-v)*sand);
   c=c.map((v,i)=>v+([.20,.43,.47][i]-v)*silt*.82);
 }
 return c;
}
export function localToNormal(x,z,R){
 const d=Math.hypot(x,z);
 if(d<1e-7)return new THREE.Vector3(0,0,1);
 const theta=d/R,k=Math.sin(theta)/d;
 return new THREE.Vector3(x*k,z*k,Math.cos(theta));
}
export function normalToLocal(n,R){
 const theta=Math.acos(Math.max(-1,Math.min(1,n.z))),r=Math.hypot(n.x,n.y);
 if(r<1e-8)return {x:0,z:0,d:theta*R};
 const f=theta*R/r;return {x:n.x*f,z:n.y*f,d:theta*R};
}
// This constant THREE binding is filled by createStartZone before conversion is used.
// It avoids importing another library instance and shares the game's single renderer.
let THREE;
export function initStartZoneMath(THREELibrary){THREE=THREELibrary;}
export function createStartZone(three,scene,getRadius,heightAt,{r2Materials=false,r2Vegetation=false,artRemaster=false}={}){
 initStartZoneMath(three);
 const UP=new THREE.Vector3(0,1,0);
 let textureSeed=531;
 const rand=()=>((textureSeed=(Math.imul(textureSeed,1664525)+1013904223)>>>0)/4294967296);
 // Kept independent of the shared avatar fur atlas: house hides and water
 // ripples both need this local world texture factory (Safari 0.6.43.30 fix).
 function texture(draw,size=128){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const context=canvas.getContext('2d');
  if(!context)throw Error('NexGameWorld world texture context unavailable');
  draw(context,size);
  const t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace;
  return t;
 }
 // Retain the original 3600 seeded draws before the deterministic overpaint:
 // later village/terrain placement must consume exactly the old random cursor.
 const hideTexture=texture((c,s)=>{c.fillStyle='#dbc39a';c.fillRect(0,0,s,s);for(let i=0;i<900;i++){c.fillStyle=rand()>.5?'#fff0ca18':'#53392313';c.fillRect(rand()*s,rand()*s,rand()*12,1)}c.strokeStyle='#6d3d2b';c.lineWidth=9;c.beginPath();for(let x=0;x<=s;x+=16){c.lineTo(x,40+(x%32?13:-13))}c.stroke();c.fillStyle='#ac5938';c.fillRect(0,54,s,12);c.fillStyle='#346c66';c.fillRect(0,74,s,6);c.fillStyle='#795034';c.fillRect(0,s-7,s,7);paintTentHide(c,s)});
 hideTexture.wrapS=THREE.RepeatWrapping;
 hideTexture.repeat.set(3,1);
 const m=(c,extra={})=>new THREE.MeshStandardMaterial({color:c,roughness:1,flatShading:true,side:THREE.DoubleSide,...extra});
 const wood=m('#694528'),wood2=m('#987046'),hide=m('#e0c899',{map:hideTexture}),hideDark=m('#e0c899',{map:hideTexture}),red=m('#9d5236'),teal=m('#3c7a70'),bone=m('#ded0a5'),leaf=m('#6f8d4c'),leaf2=m('#93a75a'),rock=m('#8c785e'),rockLight=m('#aa926c'),rockDark=m('#6e593c');
 // Only offset thin fabric decorations, not the house's wall materials.
 const detailRed=m('#9d5236',{polygonOffset:true,polygonOffsetFactor:-1.5,polygonOffsetUnits:-1.5});
 const lakeArt={art:artRemaster};
 const waterMat=new THREE.MeshPhongMaterial({color:'#64b1b6',vertexColors:true,transparent:true,opacity:.90,shininess:65,specular:artRemaster?0xbcced3:0x9acbd0,depthWrite:false,side:THREE.DoubleSide});
 const waterTint=new THREE.Color('#64b1b6');
 const shoreMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,side:THREE.DoubleSide});
 const objects=[],meshGroups=[],longhouseRoofs=[],shadowCasters=[];
 const villageVisuals=createVillageVisuals(THREE,{scene,getRadius,toNormal:localToNormal,heightAt});
 function box(p,mat,x,y,z,w,h,d){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);p.add(o);return o}
 function cyl(p,mat,x,y,z,a,b,h,seg=9){const o=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,seg),mat);o.position.set(x,y,z);p.add(o);return o}
 function ell(p,mat,x,y,z,a,b,c){const o=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),mat);o.position.set(x,y,z);o.scale.set(a,b,c);p.add(o);return o}
 function rod(p,mat,ax,ay,az,bx,by,bz,r){const av=new THREE.Vector3(ax,ay,az),bv=new THREE.Vector3(bx,by,bz),d=bv.clone().sub(av);const o=cyl(p,mat,(ax+bx)/2,(ay+by)/2,(az+bz)/2,r,r,d.length(),7);o.quaternion.setFromUnitVectors(UP,d.normalize());return o}
 function anchor(x,z,yaw=0){const g=new THREE.Group();scene.add(g);objects.push({g,x,z,yaw});return g}
 function refreshAnchors(){
  const q=new THREE.Quaternion(),twist=new THREE.Quaternion();
  for(const item of objects){
   const n=localToNormal(item.x,item.z,getRadius());
   item.g.position.copy(n).multiplyScalar(getRadius()+heightAt(n)+.06);
   q.setFromUnitVectors(UP,n);
   item.g.quaternion.copy(q).multiply(twist.setFromAxisAngle(UP,item.yaw));
  }
 }
 const banditCampVisuals=createBanditCampVisuals(THREE,{anchor,shadowCasters});
 // Rebuilt longhouse: matching opaque physics and exterior roof layers.
 const houseAnchor=anchor(LONGHOUSE.x,LONGHOUSE.z,LONGHOUSE.yaw);
 const longhouse=buildHearthHouse(THREE,{root:houseAnchor,villageVisuals:artRemaster?null:villageVisuals});
 if(artRemaster)remasterHearthRoof(THREE,longhouse);
 applyHearthSurfacePaint(longhouse);
 if(artRemaster)remasterHearthFacade(THREE,longhouse);
 const roofTransparency=createRoofTransparency(longhouse.roof,{indoorOpacity:.12,fadeSpeed:9});
 // Structural walls and attached hides fade, not the house floor or the
 // freestanding totems and stepping stones by the front entrance.
 const permanentOutdoorDetails=new Set([
  'hearth-house-ceremonial-posts',
  'hearth-house-totem-collars',
  'hearth-house-totem-finial',
  'hearth-house-ceremonial-totem-pennant',
  'hearth-house-bone-wind-charms',
  'hearth-house-forecourt-edging',
  'hearth-house-forecourt-stepping-stones',
  'hearth-house-entry-threshold'
 ]);
 const wallTransparency=createSurfaceTransparency(longhouse.walls,{
  indoorOpacity:.20,fadeSpeed:9,
  shouldFade:mesh=>!permanentOutdoorDetails.has(mesh.name)
 });
 // The roof, wall planks and exterior timber all share one fade clock.
 let envelopeFade=0;
 const houseRat=createHouseRat(THREE,houseAnchor);
 longhouseRoofs.push(...longhouse.roofPlanes);
 shadowCasters.push(...longhouse.roofPlanes);
 let naracheTentIndex=0;
 function tent(x,z,r,yaw){
  const g=anchor(x,z,yaw);g.name='camp-hide-tent';
  if(artRemaster){
   const {canvas,frame}=createNaracheTent(THREE,r,hideTexture,naracheTentIndex++);
   g.add(canvas,frame);shadowCasters.push(canvas);return;
  }
  const rim=cyl(g,hideDark,0,.24,0,r,r,.49,14);
  rim.name='camp-tent-rim';
  const cone=new THREE.Mesh(createTentCanopyGeometry(THREE,r),hide);cone.name='camp-tent-canopy';cone.position.y=r*.71;g.add(cone);shadowCasters.push(cone);
  villageVisuals.addTent(g,r);
  // Same red entrance fabric and timber structural poles as main NexGame.
  for(let i=0;i<9;i++){const a=i*TAU/9;rod(g,wood,Math.sin(a)*r,0,Math.cos(a)*r,0,r*1.58,0,.09)}
  box(g,red,0,r*.71,r*.71,r*.64,.18,.18);
  const doorway=box(g,new THREE.MeshStandardMaterial({color:'#1b1c17',side:THREE.DoubleSide}),0,r*.34,r*.73,r*.44,r*.69,.08);doorway.rotation.x=-.48;
 }
 tent(11,-7,4.2,-.5);tent(-15,12,3.8,2.2);tent(13,16,3.4,-1.7);tent(-23,-15,3,.5);
 function totem(x,z,scale,crownLift=0){
  const main=x===-3&&z===-5;
  const forestSign=artRemaster&&x===35&&z===-14;
  const g=anchor(x,z,forestSign ? .25 : 0);
  g.name=main?'mentor-great-totem':forestSign?'east-trail-waymark':'camp-totem';
  g.scale.setScalar(scale);
  if(main&&artRemaster){g.add(createNaracheTotem(THREE));return;}
  if(forestSign){g.add(createNaracheForestSign(THREE));return;}
  cyl(g,wood2,0,2.4+crownLift/2,0,.48,.65,4.8+crownLift);
  for(let i=0;i<3;i++){const y=.9+i*1.25;cyl(g,i%2?teal:red,0,y,0,.53,.52,.26);box(g,bone,0,y+.43,.55,.66,.38,.13)}
  for(const sign of [-1,1]){const wing=box(g,teal,sign*1.1,4.3+crownLift,0,2,.35,.3);wing.rotation.z=sign*.15}
  ell(g,bone,0,5+crownLift,0,.55,.43,.45);
 }
 for(const [x,z,s] of [[-3,-5,1],[5,9,.75],[-5,25,.8],[35,-14,1.25]])totem(x,z,s,x===-3&&z===-5?2:0);
 function banner(x,z,angle){
  const g=anchor(x,z,angle);
  rod(g,wood,-1,0,0,-1,4.6,0,.11);rod(g,wood,1,0,0,1,4.6,0,.11);rod(g,wood,-1,4.3,0,1,4.3,0,.11);
  box(g,red,0,3.3,0,1.8,1.9,.1);box(g,teal,0,3.9,.08,1.4,.18,.07);
 }
 banner(-4,19,.2);banner(5,-14,-.1);
 const fire=anchor(-6,7);
 let flame;
 if(artRemaster){
  const art=createNaracheHearth(THREE);
  fire.add(art.hearth);flame=art.flame;
 }else{
  // Preserve the lightweight portal preview exactly as before.
  for(let i=0;i<9;i++){const a=TAU*i/9;ell(fire,rock,Math.sin(a)*1.15,.2,Math.cos(a)*1.15,.35,.22,.30)}
  for(let i=0;i<3;i++){const log=cyl(fire,wood,0,.25,0,.18,.18,1.9);log.rotation.z=Math.PI/2;log.rotation.y=i*Math.PI/3}
  flame=new THREE.Mesh(new THREE.ConeGeometry(.5,1.3,7),new THREE.MeshBasicMaterial({color:'#ffb253'}));flame.position.y=.7;fire.add(flame);
 }
 // Sculpted sandstone mesas and isolated boulders in the original valley.
 // A single instanced batch for each material means four additional draw calls.
 for(const material of [rockDark,rockLight,leaf,rock]){
  material.vertexColors=true;
  // MeshStandardMaterial does not supply ShaderMaterial's attribute defaults.
  // The shared leaf/rock materials also draw old geometry without a colour
  // buffer: explicitly keep those props white before their material tint.
  material.defaultAttributeValues={color:[1,1,1]};
 }
 // Only the mesa body uses this material; other village props retain their
 // original base colours and use the explicit white fallback above.
 rockDark.color.set('#9b8063');
 const valleyWalls=artRemaster?new Map(NARACHE_VALLEY_WALLS.map(id=>[id,createNaracheValleyWall(THREE,id)])):null;
 // The new bluff body includes its own ledge and summit. Leave all older
 // cap/grass transforms alone by using the same ordered list minus these IDs.
 const mesaTops=artRemaster?VALLEY_MESAS.filter((_,i)=>!NARACHE_LAKE_BLUFFS.includes(i)&&!NARACHE_HORIZON_CLIFFS.includes(i)):VALLEY_MESAS;
 if(valleyWalls)for(const id of NARACHE_LAKE_BLUFFS)
  valleyWalls.set(id,createNaracheLakeBluff(THREE,id,VALLEY_MESAS[id].height));
 if(valleyWalls)for(const id of NARACHE_HORIZON_CLIFFS)
  valleyWalls.set(id,createNaracheHorizonCliff(THREE,id));
 const gateBatch=artRemaster?createForestGateStoneBatch(THREE,rockDark,VALLEY_MESAS.length,valleyWalls):null;
 const mesaBase=gateBatch?.mesh||new THREE.InstancedMesh(createValleyStoneGeometry(THREE,'base'),rockDark,VALLEY_MESAS.length);
 const mesaCap=new THREE.InstancedMesh(createValleyStoneGeometry(THREE,'cap'),rockLight,mesaTops.length);
 const mesaGrass=new THREE.InstancedMesh(createValleyStoneGeometry(THREE,'grass'),leaf,mesaTops.length);
 const boulders=new THREE.InstancedMesh(createValleyStoneGeometry(THREE,'boulders'),rock,VALLEY_ROCKS.length);
 for(const obj of [mesaBase,mesaCap,mesaGrass,boulders]){obj.frustumCulled=false;scene.add(obj)}
 const stoneDummy=new THREE.Object3D(),stoneQ=new THREE.Quaternion(),stoneYaw=new THREE.Quaternion();
 function rebuildStones(){
  const radius=getRadius();
  function place(inst,i,x,z,offset,sx,sy,sz,spin){
   const n=localToNormal(x,z,radius);
   stoneDummy.position.copy(n).multiplyScalar(radius+heightAt(n)+offset);
   stoneQ.setFromUnitVectors(UP,n);
   stoneDummy.quaternion.copy(stoneQ).multiply(stoneYaw.setFromAxisAngle(UP,spin));
   stoneDummy.scale.set(sx,sy,sz);stoneDummy.updateMatrix();
   inst.setMatrixAt(i,stoneDummy.matrix);
  }
  for(let i=0;i<VALLEY_MESAS.length;i++){
   const v=VALLEY_MESAS[i];
   place(gateBatch||mesaBase,i,v.x,v.z,v.height/2-2,v.radius,v.height,v.radius,v.spin);
  }
  for(let i=0;i<mesaTops.length;i++){
   const v=mesaTops[i];
   place(mesaCap,i,v.x,v.z,v.height-2.8,v.radius*.85,2.3,v.radius*.85,v.spin);
   place(mesaGrass,i,v.x,v.z,v.height-1,v.radius*.76,1.3,v.radius*.76,v.spin);
  }
  for(let i=0;i<VALLEY_ROCKS.length;i++){
   const v=VALLEY_ROCKS[i],size=v.radius/.7;
   place(boulders,i,v.x,v.z,size*.34,size,size*.7,size*.9,v.spin);
  }
  if(gateBatch)gateBatch.update();else mesaBase.instanceMatrix.needsUpdate=true;
  for(const obj of [mesaCap,mesaGrass,boulders])obj.instanceMatrix.needsUpdate=true;
 }
 // Trees use the exact tree layout of the current NexGame zone.
 function tree(x,z,scale){
  const g=anchor(x,z);g.scale.setScalar(scale);
  villageVisuals.addTree(x,z,scale);
  rod(g,wood,0,0,0,.2,4.2,0,.33);for(const s of [-1,1])rod(g,wood,0,2,0,s*1.6,4.8,.2,.18);
  shadowCasters.push(ell(g,leaf,-1.4,4.8,0,2.4,.9,1.75));
  shadowCasters.push(ell(g,leaf2,1.4,5,.2,2.1,.95,1.6));
  shadowCasters.push(ell(g,leaf,0,5.65,0,2.5,.85,1.8));
 }
 const naracheTrees=artRemaster?createNaracheTrees(THREE,{scene,getRadius,toNormal:localToNormal,heightAt}):null;
 if(naracheTrees)shadowCasters.push(naracheTrees.crown);
 else for(const [x,z,s] of NARACHE_TREE_ANCHORS)tree(x,z,s);
 // Grass and rocks approximate the distribution; the main game uses instancing.
 let seed=179311;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const brush=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),leaf2,175);
 const dummy=new THREE.Object3D();const brushPoints=[];
 for(let i=0;i<900&&brushPoints.length<175;i++){
  const x=(rnd()-.5)*136,z=(rnd()-.5)*136;
  if(Math.hypot(x+5,z-4)<12||lakeRadius(x,z)<1.25||pathWear(x,z)>.2||Math.hypot(x+27,z+2)<18)continue;
  brushPoints.push({x,z,s:.36+rnd()*.56,yaw:rnd()*TAU});
 }
 // Replaced by the actual NexGame meadow (grass, three flower colors,
 // shrubs), so keep the original experimental brush instance hidden.
 brush.count=0;brush.frustumCulled=false;scene.add(brush);
 const meadow=createSphericalMeadow(THREE,{scene,getRadius,toNormal:localToNormal,heightAt,r2Vegetation,artRemaster,
  yardGrassWear:artRemaster?naracheYardGrassWear:null,
  accept:(x,z)=>Math.hypot(x,z)<69&&lakeRadius(x,z)>1.18&&pathWear(x,z)<.18&&
   (Math.abs(x+27)>12.8||Math.abs(z+2)>12.5)&&
   canWalkCamp(x,z,.5)});

 function updateBrush(){
  for(let i=0;i<brushPoints.length;i++){
   const {x,z,s,yaw}=brushPoints[i],n=localToNormal(x,z,getRadius());
   dummy.position.copy(n).multiplyScalar(getRadius()+heightAt(n)+.23);
   dummy.quaternion.setFromUnitVectors(UP,n).multiply(new THREE.Quaternion().setFromAxisAngle(UP,yaw));
   dummy.scale.set(s,.42*s,s);dummy.updateMatrix();brush.setMatrixAt(i,dummy.matrix);
  }
  brush.instanceMatrix.needsUpdate=true;
 }
 const terrainGeo=new THREE.BufferGeometry();
 const extent=87, grid=124,step=extent*2/grid,points=[],cols=[],indices=[];
 for(let j=0;j<=grid;j++)for(let i=0;i<=grid;i++){
  const x=-extent+i*step,z=-extent+j*step;
  // Only the outer east-side visual positions move; the existing radial
  // index boundary remains fixed at 84 in original grid coordinates.
  const visual=startTerrainVisualPoint(x,z);
  points.push(visual.x,visual.z);
  const c=startColorAt(x,z);cols.push(...c);
  if(i<grid&&j<grid){
   const cx=x+step*.5,cz=z+step*.5;
   if(Math.hypot(cx,cz)<84){
    const a=j*(grid+1)+i,b=a+grid+1;
    indices.push(a,a+1,b,b,a+1,b+1);
   }
  }
 }
 // The same procedural meadow and path map as the main NexGame.
 // Curves soften the initial prototype's abrupt angular junctions.
 // Everything is painted on the existing terrain, never new road collision.
 const smoothRoute=route=>{
  const points=[];
  for(let i=0;i<route.length-1;i++){
   const p0=route[Math.max(0,i-1)],p1=route[i],
    p2=route[i+1],p3=route[Math.min(route.length-1,i+2)];
   for(let step=0;step<3;step++){
    const t=step/3,t2=t*t,t3=t2*t;
    points.push([0,1].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+
     (2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+
     (-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)));
   }
  }
  points.push(route.at(-1));
  return points;
 };
 const routeSegments=ROUTES.flatMap((route,ri)=>{
  const curve=smoothRoute(route);
  return curve.slice(0,-1).map((a,i)=>({
   ax:a[0],az:a[1],bx:curve[i+1][0],bz:curve[i+1][1],
   width:ri===4?2.25:ri===1?3.25:3.5,forestApproach:ri===1
  }));
 });
 // Eastern road art fades out before the separate entrance rim (68–84 m),
 // where the start tile follows the globe's woodland ground.
 const paintedMap=createLandscapeMap(THREE,routeSegments,1280,{
  r2:r2Materials,art:artRemaster,naracheMeadow:artRemaster?{shore:LAKE}:null,
  surfacePaint:artRemaster?(x,z,pixel)=>{
   if(x>-8.8&&x<-3.2&&z>4.2&&z<9.8){
    const fromFire2=(x+6)*(x+6)+(z-7)*(z-7);
    return paintNaracheHearthGround(x,z,paintNaracheYardPixel(x,z,pixel,smooth(.74**2,2.7**2,fromFire2)));
   }
   if(Math.abs(x-LAKE.x)>LAKE.radiusX*1.35||Math.abs(z-LAKE.z)>LAKE.radiusZ*1.35)return paintNaracheYardPixel(x,z,pixel);
   const radius=lakeRadius(x,z);
   return radius<=NARACHE_BANK_PAINT_OUTER_RADIUS?paintLakeBankPixel(x,z,radius,pixel):
    paintNaracheYardPixel(x,z,pixel,smooth(NARACHE_BANK_PAINT_OUTER_RADIUS,1.35,radius));
  }:null,
  edgePaint:(x,z,pixel)=>forestEntranceTilePixel(x,z,pixel,{
   radius:getRadius(),r2:r2Materials,art:artRemaster})
 });
 const tileUVs=[];
 for(let i=0;i<points.length;i+=2)tileUVs.push((points[i]+95)/190,1-(points[i+1]+95)/190);
 const verts=new Float32Array(points.length/2*3);
 terrainGeo.setIndex(indices);
 terrainGeo.setAttribute('position',new THREE.BufferAttribute(verts,3));
 terrainGeo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 terrainGeo.setAttribute('uv',new THREE.Float32BufferAttribute(tileUVs,2));
 const terrainMaterial=new THREE.MeshStandardMaterial({map:paintedMap,roughness:1,side:THREE.DoubleSide});
 const patch=new THREE.Mesh(terrainGeo,terrainMaterial);
 patch.frustumCulled=false;scene.add(patch);
 // Water and shore geometries remain real-world metre sizes when the radius changes.
 function radialGeometry(radiusInner,radiusOuter,steps,segments,offsetMode){
  const pos=[],uv=[],ix=[];
  for(let j=0;j<=steps;j++){
   const q=j/steps,r=radiusInner+(radiusOuter-radiusInner)*q;
   for(let i=0;i<=segments;i++){
    const a=i/segments*TAU,edge=shoreVariation(a),x=LAKE.x+Math.cos(a)*LAKE.radiusX*r*edge,z=LAKE.z+Math.sin(a)*LAKE.radiusZ*r*edge;
    pos.push(x,z);uv.push(r*Math.cos(a)*.5+.5,r*Math.sin(a)*.5+.5);
    if(i<segments&&j<steps){const t=j*(segments+1)+i,b=t+segments+1;ix.push(t,b,t+1,b,b+1,t+1)}
   }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setIndex(ix);geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos.length/2*3),3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.userData={planar:pos,offsetMode};
  if(offsetMode==='water'||offsetMode==='shore'){
   // Pigment is baked into the existing rings, never an extra lake layer.
   // The shore adds only 546 RGB vertices; water keeps its original RGB3.
   const colors=[];
   for(let j=0;j<=steps;j++){
    const radius=radiusInner+(radiusOuter-radiusInner)*j/steps;
    for(let i=0;i<=segments;i++)colors.push(...lakeSurfaceColor(offsetMode,radius,i/segments*TAU,lakeArt));
   }
   geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  }
  geometry.computeBoundingSphere();
  return geometry;
 }
 const shore=radialGeometry(.97,1.22,5,90,'shore'),water=radialGeometry(0,.992,12,90,'water');
 // The native lake uses a scrolling glint texture. This overlay receives
 // its own radial geometry; a world-Y offset would clip into the globe.
 const rippleTexture=texture((context,size)=>paintLakeRipples(context,size,lakeArt),256);
 rippleTexture.wrapS=rippleTexture.wrapT=THREE.RepeatWrapping;
 rippleTexture.repeat.set(artRemaster?4:5,3);
 if(artRemaster){
  rippleTexture.center.set(.5,.5);
  rippleTexture.rotation=Math.PI*.43;
 }
 const shimmerGeometry=water.clone();shimmerGeometry.userData.offsetMode='shimmer';
 const shoreMesh=new THREE.Mesh(shore,shoreMat);shoreMesh.frustumCulled=false;shoreMesh.visible=!artRemaster;scene.add(shoreMesh);
 const lakeMesh=new THREE.Mesh(water,waterMat);lakeMesh.frustumCulled=false;lakeMesh.renderOrder=3;scene.add(lakeMesh);
 let fringe;
 function paintDaylight(uniforms){
  paintValley(patch,lakeMesh,scene.getObjectByName('NaracheMeadowGrass'),uniforms);
  fringe=meadowFringe(THREE,scene,{getRadius,toNormal:localToNormal,heightAt,uniforms,
   accept:(x,z)=>lakeRadius(x,z)>1.11&&pathWear(x,z)<.31&&Math.hypot(x+6,z-7)>2.7&&
    (Math.abs(x+27)>12.8||Math.abs(z+2)>12.5)&&canWalkCamp(x,z,.35)});
 }
 const shimmer=new THREE.Mesh(shimmerGeometry,new THREE.MeshBasicMaterial({
  map:rippleTexture,color:0xffffff,transparent:true,opacity:.34,depthWrite:false,
  side:THREE.DoubleSide,blending:THREE.AdditiveBlending
 }));
 shimmer.frustumCulled=false;shimmer.renderOrder=4;scene.add(shimmer);
 // Lake edge reeds use ONE instanced batch, recreated on radius change.
 const reeds=new THREE.InstancedMesh(artRemaster?createLakeReedArt(THREE):new THREE.CylinderGeometry(.027,.052,1,5),
  new THREE.MeshStandardMaterial(artRemaster?
   {color:0xffffff,roughness:1,vertexColors:true,side:THREE.DoubleSide}:
   {color:0x91ab70,roughness:1}),artRemaster?75:205);
 reeds.name='narache-lake-reeds';reeds.frustumCulled=false;scene.add(reeds);
 const reedPoints=[];
 for(let i=0;i<75;i++){
  // Permute the active instance prefix at lower quality, so reductions
  // thin all shores instead of stripping a whole side of the lake.
  const site=artRemaster?i*29%75:i;
  const a=site/75*TAU,rad=1.035+.045*Math.sin(site*8.7);
  // Leave natural breaks between clumps instead of a solid ring.
  if(artRemaster&&Math.sin(a*7+.6)+.52*Math.cos(a*11-.8)<-.63)continue;
  for(let j=artRemaster?1:0;j<(artRemaster?2:3);j++){
   const angle=a+(j-1)*.005,rr=rad+(j-1)*.013;
   const x=LAKE.x+Math.cos(angle)*LAKE.radiusX*rr*shoreVariation(angle);
   const z=LAKE.z+Math.sin(angle)*LAKE.radiusZ*rr*shoreVariation(angle);
   if(reedPoints.length>=205||pathWear(x,z)>.2)continue;
   reedPoints.push({x,z,h:.7+((site*7+j*13)%9)*.11,spin:angle+(j-1)*.13+(artRemaster?Math.sin(site*12.61)*2.2:0)});
  }
 }
 if(artRemaster){
  // Move some of the existing clumps from dry north bank into the shallows.
  // Reserve the first slots for their silhouette even in the economy preset.
  const beds=naracheNorthWaterReeds();
  const northSlots=reedPoints.flatMap(({x,z},i)=>LAKE.z-z>Math.abs(LAKE.x-x)*.7?[i]:[]);
  for(let i=0;i<reedPoints.length&&northSlots.length<beds.length;i++)
   if(!northSlots.includes(i))northSlots.push(i);
  const displaced=new Set(northSlots.slice(0,beds.length));
  const remaining=reedPoints.filter((_,i)=>!displaced.has(i));
  reedPoints.splice(0,reedPoints.length,...beds,...remaining);
 }
 const reedDummy=new THREE.Object3D(),reedQ=new THREE.Quaternion(),reedSpin=new THREE.Quaternion();
 function rebuildReeds(){
  for(let i=0;i<reedPoints.length;i++){
   const reed=reedPoints[i],normal=localToNormal(reed.x,reed.z,getRadius());
   reedDummy.position.copy(normal).multiplyScalar(getRadius()+heightAt(normal)+reed.h/2);
   reedQ.setFromUnitVectors(UP,normal);
   reedDummy.quaternion.copy(reedQ).multiply(reedSpin.setFromAxisAngle(UP,reed.spin));
   reedDummy.scale.set(artRemaster?1.26:.8,reed.h,artRemaster?1.26:.8);reedDummy.updateMatrix();
   reeds.setMatrixAt(i,reedDummy.matrix);
  }
  reeds.count=reedPoints.length;reeds.instanceMatrix.needsUpdate=true;
 }
 function updateSurface(geometry){
  const {planar,offsetMode}=geometry.userData,p=geometry.attributes.position;
  for(let i=0;i<planar.length;i+=2){
   const x=planar[i],z=planar[i+1],n=localToNormal(x,z,getRadius());
   const altitude=offsetMode==='water'?LAKE_SURFACE+.11:offsetMode==='shimmer'?LAKE_SURFACE+.135:heightAt(n)+.21;
   const r=getRadius()+altitude;p.setXYZ(i/2,n.x*r,n.y*r,n.z*r);
  }
  p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
 }
 function rebuild(){
  fringe?.rebuild();
  const attr=terrainGeo.attributes.position;
  for(let i=0;i<points.length;i+=2){
   const x=points[i],z=points[i+1],n=localToNormal(x,z,getRadius());
   const r=getRadius()+heightAt(n)+.12;attr.setXYZ(i/2,n.x*r,n.y*r,n.z*r);
  }
  attr.needsUpdate=true;terrainGeo.computeVertexNormals();
  const normals=terrainGeo.attributes.normal;
  for(let i=0;i<points.length;i+=2){
   const x=points[i],z=points[i+1];
   const w=startTerrainSeamNormalWeight(x,z);
   if(w<=0)continue;
   const n=localToNormal(x,z,getRadius());
   const k=i/2;
   const ax=normals.getX(k)*(1-w)+n.x*w;
   const ay=normals.getY(k)*(1-w)+n.y*w;
   const az=normals.getZ(k)*(1-w)+n.z*w;
   const len=Math.hypot(ax,ay,az)||1;
   normals.setXYZ(k,ax/len,ay/len,az/len);
  }
  normals.needsUpdate=true;terrainGeo.computeBoundingSphere();
  updateSurface(shore);updateSurface(water);updateSurface(shimmerGeometry);refreshAnchors();updateBrush();rebuildReeds();meadow.rebuild();rebuildStones();villageVisuals.rebuild();naracheTrees?.rebuild();
 }
 rebuild();
 let shadowsEnabled=false,shimmerStrength=.30,r2VillageMaps=null;
 function setGraphics(preset={}){
  fringe?.setDetail(preset.detail??.68);
  meadow.applyDensity(preset);
  villageVisuals.applyQuality(preset.detail);
  reeds.count=Math.floor(reedPoints.length*Math.max(0,Math.min(1,preset.reeds??1)));
  shimmerStrength=Math.max(0,Math.min(.45,preset.shimmer??.30));
  shimmer.material.opacity=shimmerStrength;
  shimmer.visible=shimmerStrength>0;
  if(Number.isInteger(preset.waterColor)){
   waterTint.setHex(preset.waterColor);
   if(artRemaster)waterMat.color.copy(waterTint);
  }
  shadowsEnabled=!!preset.shadows;
  // Shadows are independent of whether the roof is translucent.
  for(const caster of shadowCasters)caster.castShadow=shadowsEnabled;
  patch.receiveShadow=shadowsEnabled;
  // Standard Three.js bump shading reuses the colour atlas, so no second
  // texture is needed on iPhone. The ground mesh never changes its shape.
  const useR2=r2Materials&&(preset.detail??0)>.9&&!preset.portal;
  if(useR2&&!r2VillageMaps){
   try{r2VillageMaps=createR2MaterialMaps(THREE,{repeatX:95,repeatY:95});}
   catch(error){console.warn('R2 village detail unavailable; using classic terrain',error);}
  }
  const maps=useR2?r2VillageMaps:null;
  const bump=maps?null:(preset.detail??0)>=.60&&!preset.portal?(preset.microBump||paintedMap):null;
  if(terrainMaterial.bumpMap!==bump||terrainMaterial.normalMap!==(maps?.normalMap||null)||
   terrainMaterial.roughnessMap!==(maps?.roughnessMap||null)){
   terrainMaterial.bumpMap=bump;
   terrainMaterial.normalMap=maps?.normalMap||null;
   terrainMaterial.roughnessMap=maps?.roughnessMap||null;
   terrainMaterial.needsUpdate=true;
  }
  terrainMaterial.normalScale.set(.31,.31);
  terrainMaterial.bumpScale=(preset.detail??0)>.9?.052:.024;
 }
 function updateInteriorView(x,z,dt=1/60){
  const inside=insideHouse(x,z);
  // Roof and walls fade together; floor, actors, sun and shadows stay unchanged.
  const target=inside?1:0;
  const delta=Math.max(0,Math.min(.25,Number(dt)||0));
  envelopeFade+=(target-envelopeFade)*(1-Math.exp(-9*delta));
  if(Math.abs(target-envelopeFade)<.001)envelopeFade=target;
  roofTransparency.setProgress(envelopeFade);
  wallTransparency.setProgress(envelopeFade);
 }
 return {rebuild,updateInteriorView,setGraphics,meadow,paintDaylight,
  animate(t){houseRat.animate(t);banditCampVisuals.animate(t);
   flame.scale.y=1+Math.sin(t*9)*.12;
   if(artRemaster)flame.rotation.z=.058*Math.sin(t*5.7);
   rippleTexture.offset.set(t*.006,t*.003);
   if(!artRemaster)waterMat.color.copy(waterTint).multiplyScalar(1+.018*Math.sin(t*1.3));}};
}


// Original Tauren procedural mesh as it exists in NexGame's game.js,
// with networking, equipment and inventory intentionally not copied.
export function createTauren(THREE,scene,{fur=0x836144,clothColor=null,costume=null,artStyle=null,player=false,remotePlayer=false,raceId='hornfolk',classId='warrior'}={}){
 if(raceId==='orc'){const actor=createOrc(THREE,scene);if(classId==='hunter')equipHunterVisual(THREE,actor);return actor;}
 const TAU=Math.PI*2;
 const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:1,metalness:0,...extra});
 function texture(draw,size=128){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
 const outfit=getActorOutfitMaps(THREE);
 const M={red:material(0x9a4931,{map:outfit.cloth}),teal:material(0x427b70),gold:material(0xd7ae5e),bone:material(0xe5d5aa),black:material(0x231f19),wood:material(0x5b3d24)};
 const G=getSmoothActorPrimitives(THREE);
 function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
 function mesh(parent,geometry,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1,cast=true){const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m}
 const ell=(p,m,x,y,z,sx,sy,sz,cast=true)=>mesh(p,G.sphere,m,x,y,z,sx,sy,sz,cast);
 const box=(p,m,x,y,z,sx,sy,sz,cast=true)=>mesh(p,G.box,m,x,y,z,sx,sy,sz,cast);
 function rod(p,m,a,b,r=.08,r2=r,segments=7){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),d=bv.clone().sub(av);const obj=mesh(p,new THREE.CylinderGeometry(r2,r,d.length(),segments),m,...av.clone().add(bv).multiplyScalar(.5).toArray());obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return obj}
const fisher=costume==='quiet-reed';
const elder=costume==='stonehorn'&&!player&&!remotePlayer;
const windswept=artStyle==='windswept'&&!fisher&&!elder;
const rounded=windswept||elder;
const {pelt:taurenFurMap,muzzle:taurenMuzzleMap,horn:hornMap}=getTaurenSurfaceMaps(THREE);
const taurenMaterials={mane:material(fisher?0x646256:elder?0x8e8572:0x36261d,{map:taurenFurMap}),muzzle:material(fisher?0xb7af90:elder?0xc0ad8e:0xc5a47b,{map:taurenMuzzleMap}),nose:material(0x503b30,{roughness:.65}),hoof:material(0x382e25),horn:material(0xffffff,{map:hornMap}),eye:material(0xc4944e,{roughness:.32}),hide:material(0x68442c,{map:outfit.leather,roughness:.88}),trim:material(0x9a7450),ivory:material(0xc7b28a)};
// Ring profiles form continuous tapered muscle volumes, instead of stacked balls.
function taurenForm(parent,mat,rings,segments=14,power=1){
 return mesh(parent,createSmoothActorForm(THREE,rings,{segments:Math.max(16,segments),power}),mat);
}
function taurenHorn(parent,sign,heroSculpt=false){
 const points=elder?[[.29,.28,0],[.67,.43,-.14],[1.08,.56,-.27],[1.36,.71,-.24],[1.44,.95,-.10]].map(([x,y,z])=>new THREE.Vector3(sign*x,y,z)):hornPathPoints(THREE,sign);
 const curve=new THREE.CatmullRomCurve3(points);
 const p=[],uv=[],ix=[],steps=elder?18:24,sides=elder?12:16,up=new THREE.Vector3(0,0,1);
 for(let i=0;i<=steps;i++){const t=i/steps,point=curve.getPoint(t),tangent=curve.getTangent(t),normal=new THREE.Vector3().crossVectors(tangent,up).normalize(),binormal=new THREE.Vector3().crossVectors(tangent,normal).normalize();
  for(let j=0;j<=sides;j++){const a=j/sides*TAU,r=heroSculpt?carveTaurenHornRadius(t,a,hornRadius(t)):hornRadius(t);const v=point.clone().addScaledVector(normal,Math.cos(a)*r).addScaledVector(binormal,Math.sin(a)*r);p.push(v.x,v.y,v.z);uv.push(j/sides,t)}
 }
 for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const normals=g.attributes.normal;for(let ring=0;ring<=steps;ring++){const a=ring*(sides+1),b=a+sides;const normal=new THREE.Vector3().fromBufferAttribute(normals,a).add(new THREE.Vector3().fromBufferAttribute(normals,b)).normalize();normals.setXYZ(a,normal.x,normal.y,normal.z);normals.setXYZ(b,normal.x,normal.y,normal.z)}mesh(parent,g,taurenMaterials.horn);
}
function makeTauren({fur=0x836144,cloth=M.red,weapon=false,scale=1,heroSculpt=false}={}){
 const T=taurenMaterials,pelt=material(windswept?new THREE.Color(fur).lerp(new THREE.Color('#9c755c'),.34):fur,{map:taurenFurMap}),root=group(scene),body=group(root,0,1.4,0),chest=group(body),neck=group(chest,0,1.02,.48),head=group(neck);
 // All villagers and avatars share the cached curved mane master.
 // Existing joints and mesh count are preserved.
 const lockGeometry=heroSculpt?createTaurenFurLockGeometry(THREE):G.cone;
 const flow=player||remotePlayer;
 const lockMaterial=heroSculpt?material(fisher?0x938e7d:elder?0x98907b:flow?0x795b46:0x745443,{map:taurenFurMap,
  vertexColors:true,roughness:.96}):T.mane;
 const kneeFurMaterial=heroSculpt?material(fur,{map:taurenFurMap,vertexColors:true}):pelt;
 // The shoulder hump rises above the low, forward-set bovine head.
 taurenForm(chest,pelt,rounded?
  [[-.24,.51,.37,.025],[.12,.62,.44,.03],[.49,.79,.53,.01],[.83,.91,.56,-.075],
   [1.12,.90,.53,-.115],[1.40,.68,.44,-.18],[1.57,.32,.27,-.23],[1.62,.12,.105,-.23]]:
  [[-.17,.47,.34,.03],[.15,.62,.43,.02],[.53,.89,.55,-.02],[.95,1.02,.6,-.12],[1.26,.87,.54,-.22],[1.49,.56,.39,-.28],[1.58,.2,.14,-.26]]);
 const maneBase=elder?null:ell(chest,T.mane,0,.99,-.41,.72,.81,.40);
 if(fisher)maneBase.visible=false;
 if(elder)taurenForm(chest,T.mane,[[.75,.28,.126,-.47],[.95,.49,.185,-.47],[1.25,.56,.23,-.43],[1.48,.46,.17,-.37],[1.60,.23,.10,-.31],[1.63,.085,.044,-.28]],16);
 if(windswept){
  // Rounded underlayer closes the silhouette seen from the side; the
  // sculpted outer sheet contains the long coherent locks seen from behind.
  maneBase.position.set(0,1.14,-.43);
  maneBase.scale.set(.55,.53,.315);
  createWindsweptMane(THREE,chest,null);
 }
 // Pointed overlapping locks define the mane in profile and from behind.
 if(!rounded)for(let row=0;row<4;row++)for(let col=-2;col<=2;col++){
  const y=.35+row*.28,width=.22+row*.1,x=col*width*.42;
  if(flow){
   const stagger=Math.sin(col*2.7+row*4.2),edge=Math.abs(col);
   const tuft=mesh(chest,lockGeometry,lockMaterial,
    x+(row%2?.054:-.035)+stagger*.042,y-edge*.025+stagger*.095,
    -.685-.083*Math.sin(row*.6)+edge*.04,
    .119+row*.018,.55+.13*stagger,.076+row*.009);
   tuft.rotation.set(-.21+row*.085,stagger*.29,Math.PI-col*.19+stagger*.14);
  }else{
   const tuft=mesh(chest,lockGeometry,lockMaterial,x,y-.07*Math.abs(col),-.69-.08*Math.sin(row*.6),.14+row*.017,.40,.12);
   tuft.rotation.x=-.15;tuft.rotation.z=Math.PI-col*.10;
   if(fisher)tuft.visible=false;
  }
 }
 for(const s of [-1,1]){
  if(!rounded)ell(chest,pelt,s*.44,.86,.33,.49,.36,.27).rotation.z=-s*.16;
  if(!elder)rod(chest,T.hide,[s*.62,.95,.51],[s*.44,.12,.41],.053,.052);
  if(!elder)for(let i=0;i<3;i++)ell(chest,T.ivory,s*(.6-i*.035),.77-i*.14,.57,.055,.064,.038);
 }
 // Broad brow, sloping forehead, cheekbones and a long square muzzle.
 taurenForm(head,pelt,rounded?
  [[-.48,.16,.17,.27],[-.37,.31,.285,.28],[-.19,.408,.365,.22],[.06,.475,.40,.125],
   [.29,.462,.355,.025],[.44,.367,.28,-.025],[.56,.185,.15,-.06],[.61,.08,.07,-.075]]:
  [[-.44,.27,.23,.20],[-.29,.43,.33,.21],[.03,.5,.39,.1],[.31,.47,.36,.01],[.53,.36,.28,-.06],[.62,.15,.13,-.09]],16,.83);
 if(rounded){
  // One rounded muzzle volume meets the jaw instead of stacked pads.
  taurenForm(head,T.muzzle,[[-.51,.125,.11,.58],[-.42,.285,.245,.64],
   [-.28,.367,.308,.666],[-.13,.377,.316,.672],[.024,.279,.239,.61],[.06,.16,.12,.57]],16,1.14);
  ell(head,T.nose,0,-.126,.922,.319,.117,.137);
 }else{
  ell(head,T.muzzle,0,-.37,.55,.45,.24,.43);
  ell(head,T.muzzle,0,-.16,.64,.48,.24,.42);
  ell(head,T.nose,0,-.11,.94,.40,.135,.15);
 }
 // A fine mouth line and separate lower lip keep the snout readable at play distance.
 rod(head,T.nose,[-(rounded?.215:.32),-.40,.9],[rounded?.215:.32,-.40,.9],.012,.012,6);
 for(const s of [-1,1]){
  if(!rounded)ell(head,pelt,s*.39,-.12,.29,.19,.3,.23).rotation.z=-s*.2;
  const ear=group(head,s*.49,.27,-.12);ear.rotation.z=s*.18;
  ell(ear,pelt,s*.23,0,0,.37,.14,.17);ell(ear,T.muzzle,s*.25,.02,.117,.24,.074,.022);
  ell(head,T.mane,s*.25,.16,.388,.178,.103,.049).rotation.z=s*.18;
  // Readable eye socket, iris and pupil sit above the face surface. All three
  // must stay in FRONT of the surrounding skull/anatomy v2 at iPhone scale.
  ell(head,T.ivory,s*.251,.135,.475,rounded?.079:.105,.047,.022);
  ell(head,T.eye,s*.25,.134,.501,rounded?.055:.059,.047,.021);
  ell(head,M.black,s*.247,.134,.523,.025,.034,.013);
  const brow=ell(head,pelt,s*.27,.256,.418,rounded?.181:.222,rounded?.053:.073,.099);brow.rotation.z=s*.23;
  ell(head,M.black,s*(rounded?.179:.245),-.095,rounded?1.047:1.06,rounded?.068:.092,rounded?.039:.046,.024).rotation.z=-s*.27;
  taurenHorn(head,s,heroSculpt);
  // Cheek locks fall into two bead-bound braids, animated independently below.
  if(!rounded)for(let i=0;i<3;i++){const lock=mesh(head,lockGeometry,lockMaterial,s*(.42-i*.035),-.20-i*.14,.17,flow?.132:.17,flow?.49:.42,flow?.106:.16);lock.rotation.z=Math.PI+s*.2}
 }
 const fringe=mesh(head,lockGeometry,lockMaterial,0,.40,.15,.30,.40,.18);fringe.rotation.z=windswept?2.54:Math.PI;
 if(elder){fringe.position.set(.085,.51,.19);fringe.scale.set(.30,.39,.19);fringe.rotation.set(-.30,0,-2.36);}
 if(windswept){
  fringe.position.set(-.12,.53,.215);fringe.scale.set(.205,.63,.115);
  fringe.rotation.set(-.38,.05,2.52);
 }
 if(!elder){
  const noseRing=mesh(head,new THREE.TorusGeometry(.115,.026,6,14),M.gold,0,-.28,1.067);noseRing.rotation.x=.1;
  if(windswept){noseRing.scale.setScalar(.78);noseRing.position.y=-.256;}
  if(fisher){noseRing.position.set(.84,.24,.055);noseRing.scale.setScalar(.78);noseRing.rotation.x=.2;}
  const beard=mesh(head,lockGeometry,lockMaterial,0,-.65,.44,fisher?.184:.24,fisher?.76:.58,fisher?.17:.23);beard.rotation.z=Math.PI;
  if(windswept){beard.scale.set(.185,.48,.16);beard.position.y=-.56;}
 }else{
  const beard=taurenForm(head,T.mane,[[-1.02,.036,.034,.34],[-.92,.109,.081,.38],[-.76,.188,.132,.43],
   [-.58,.271,.161,.46],[-.42,.321,.164,.48],[-.30,.244,.092,.46]],16);
  beard.name='ngw-stonehorn-beard';
 }
 const braids=[];
 for(const s of [-1,1]){const b=group(head,s*.39,-.35,.25);taurenForm(b,T.mane,[[-.55,.065,.067],[-.40,.095,.09],[-.1,.12,.11],[.04,.12,.10]],8);if(!elder)for(let i=0;i<3;i++)ell(b,T.mane,s*(i%2?.025:-.025),-.13-i*.12,0,.12,.095,.1);mesh(b,G.cylinder,elder?T.trim:M.teal,0,-.43,0,.10,.13,.10);mesh(b,G.cylinder,M.gold,0,-.49,0,.103,.025,.103);braids.push(b)}
 // The plain travelling wraps are the base appearance, not equipped armor.
 mesh(body,G.cylinder,T.hide,0,-.055,.015,.64,.24,.46);box(body,M.gold,0,-.05,.48,.31,.24,.07);box(body,T.hide,0,-.05,.525,.17,.13,.035);
 for(const z of [-.4,.43]){const panel=group(body,0,0,z);panel.rotation.x=z>0?-.07:.07;taurenForm(panel,cloth,[[-.69,.37,.054],[-.53,.42,.055],[-.14,.50,.06]],16,.55);box(panel,T.trim,0,-.24,z>0?.069:-.069,.70,.08,.025);box(panel,T.ivory,0,-.44,z>0?.072:-.072,.065,.37,.025)}
 const arms=[];
 for(const s of [-1,1]){
  const shoulder=group(chest,s*.99,.96,-.035),elbow=group(shoulder,s*.13,-.69,.015),hand=group(elbow,s*.025,-.69,.035);
  if(rounded){
   taurenForm(shoulder,pelt,[[-.77,.221,.208,.025,s*.13],[-.55,.254,.251,.015,s*.095],
    [-.30,.316,.294,0,s*.035],[-.10,.345,.317,-.012,-s*.01],
    [.09,.286,.275,-.016,-s*.07],[.23,.155,.166,-.02,-s*.12],[.27,.063,.074,-.02,-s*.15]],16);
   taurenForm(elbow,pelt,[[-.72,.222,.214,.035,s*.025],[-.53,.261,.248,.028,s*.021],
    [-.28,.308,.286,.013,s*.015],[-.07,.282,.263,.004],[.11,.21,.203,.002]],16);
  }else{
   ell(shoulder,pelt,s*.10,-.05,0,.43,.42,.40);
   taurenForm(shoulder,pelt,[[-.74,.235,.24,.02,s*.13],[-.53,.33,.33,0,s*.13],[-.29,.39,.37,-.01,s*.06],[.04,.35,.34,0]],12);
   taurenForm(elbow,pelt,[[-.68,.25,.24,.035,s*.025],[-.44,.33,.30,.025],[-.17,.35,.32,.01],[.04,.24,.25]],12);
  }
  mesh(elbow,G.cylinder,T.hide,s*.02,-.56,.03,.28,.23,.265);
  for(const y of [-.66,-.47])mesh(elbow,G.cylinder,T.trim,s*.02,y,.03,.283,.033,.268);
  ell(hand,pelt,0,-.1,.015,.29,.27,.25);
  // Three heavy fingers and an opposed thumb give the hands a recognisable shape.
  for(let i=0;i<3;i++){const x=(i-1)*.15;ell(hand,pelt,x,-.265,.08,.085,.17,.14);ell(hand,T.hoof,x,-.33,.18,.059,.073,.032)}
  ell(hand,pelt,-s*.26,-.085,.18,.13,.18,.13).rotation.z=-s*.35;
  arms.push({shoulder,elbow,hand});
 }
 const legs=[];
 for(const s of [-1,1]){
  const hip=group(root,s*.43,1.4,0),knee=group(hip,0,-.72,0),foot=group(knee,0,-.68,0);
  taurenForm(hip,pelt,[[-.76,.21,.23],[-.48,.32,.32,-.05],[-.13,.38,.36,-.05],[.1,.30,.29]],12);
  taurenForm(knee,pelt,[[-.66,.19,.21,-.01],[-.49,.205,.23,-.075],[-.21,.27,.28,-.09],[.04,.235,.24]],12);
  // Cloven hooves have a real gap and a bevelled toe, with the old IK contact height.
  for(const dx of [-.125,.125]){const toe=taurenForm(foot,T.hoof,[[-.205,.115,.255,.10,dx],[-.17,.12,.28,.105,dx],[.03,.106,.25,.09,dx],[.16,.086,.18,.035,dx]],8,.38);toe.castShadow=true}
  for(let i=0;i<3;i++){const lock=mesh(knee,lockGeometry,kneeFurMaterial,(i-1)*.12,-.47,.035,.105,.30,.14);lock.rotation.z=Math.PI}
  legs.push({hip,knee,foot,sign:s});
 }
 const tail=group(body,0,.01,-.4);rod(tail,pelt,[0,0,0],[0,-.52,-.32],.085,.055);rod(tail,pelt,[0,-.52,-.32],[0,-.98,-.43],.055,.045);ell(tail,T.mane,0,-1.04,-.43,.15,.28,.15);
  return {root,body,chest,neck,tail,braids,arms,legs,head};
}

  const actor=makeTauren({weapon:false,fur,cloth:clothColor===null?M.red:material(clothColor,{map:outfit.cloth}),heroSculpt:true});
  actor.root.userData.surfaceRevision=windswept?'windswept-1':elder?'stonehorn-1':'smooth-actor-1';
  if(fisher)createFisherMantle(THREE,actor.chest,outfit.cloth);
  if(elder)createStonehornMantle(THREE,actor.chest,outfit.cloth);
  if(classId==='hunter')equipHunterVisual(THREE,actor);
  // Refreshed anatomy attaches only to existing joints, without moving the
  // weapon/shield grips. Existing NPCs stay lightweight; remote players receive
  // the shared silhouette at reduced detail.
  const anatomy=(player||remotePlayer)?createTaurenAnatomy(THREE,actor,{fur,remote:remotePlayer,windswept}):null;
  const visualDetails=player?createTaurenVisualDetails(THREE,actor,{windswept}):null;
  if(visualDetails&&anatomy){
   const setOriginalQuality=visualDetails.setQuality.bind(visualDetails);
   visualDetails.setQuality=value=>{setOriginalQuality(value);anatomy.setQuality(value);};
  }
  return {root:actor.root,body:actor.body,chest:actor.chest,neck:actor.neck,
   tail:actor.tail,braids:actor.braids,arms:actor.arms,legs:actor.legs,
   head:actor.head,visualDetails,anatomy};
}
