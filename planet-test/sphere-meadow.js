// Native NexGame meadow density and geometry, bent onto a spherical world.
// Instanced draw calls: grass, three blossom colors, shrubs and small stones.
import {scatterMeadow} from '../meadow.js?v=0.3.7.1';
import {createWeatheredStoneGeometry} from './stone-surface.js?v=1';
import {sculptMeadowGrass} from './r2-vegetation.js?v=1';
// Narache's meadow reads at the fixed mobile camera as many repeats of
// the same stiff arrowhead. Vary height, curl and colour within each tuft
// without subdividing it or increasing scatter density.
const NARACHE_BLADES=[
 // angle, height, base radius, shoulder reach, tip reach, half width, sideways curl
 [.14,.58,.11,.21,.53,.049,.075],
 [1.01,.71,.075,.15,.37,.056,-.08],
 [2.26,.46,.115,.25,.58,.049,.071],
 [2.93,.62,.06,.15,.34,.044,-.066],
 [4.06,.40,.145,.29,.61,.056,-.057],
 [5.21,.56,.11,.19,.49,.050,.093]
];
const ROOT_TONES=[[.36,.51,.28],[.38,.53,.26],[.41,.56,.28]];
const SHOULDER_TONES=[[.56,.69,.36],[.53,.67,.38],[.58,.69,.34]];
const TIP_TONES=[[.70,.78,.45],[.64,.75,.44],[.74,.79,.43]];

function naracheMeadowBladeData(){
 const positions=[],colors=[],normals=[];
 for(let i=0;i<NARACHE_BLADES.length;i++){
  const [a,h,base,belly,reach,width,curve]=NARACHE_BLADES[i];
  const dx=Math.cos(a),dz=Math.sin(a),tx=-dz,tz=dx;
  const point=(radial,y,lateral)=>[dx*radial+tx*lateral,y,dz*radial+tz*lateral];
  const lean=(radial,vertical)=>{
   const inv=1/Math.hypot(radial,vertical);
   return [-dx*vertical*inv,radial*inv,-dz*vertical*inv];
  };
  const bY=h*(i%2===0?.55:.61);
  const ROOT=lean(belly-base,bY),BLEND=lean(reach-base,h),TIP=lean(reach-belly,h-bY);
  const root=ROOT_TONES[i%3],mid=SHOULDER_TONES[i%3],tip=TIP_TONES[i%3];
  const left=point(base,0,width*.71),right=point(base,0,-width*.71);
  const l=point(belly,bY,curve*.34+width),r=point(belly,bY,curve*.34-width*.79);
  const end=point(reach,h,curve);
  const push=(p,c,n)=>{positions.push(...p);colors.push(...c);normals.push(...n);};
  push(left,root,ROOT);push(l,mid,BLEND);push(right,root,ROOT);
  push(right,root,ROOT);push(l,mid,BLEND);push(r,mid,BLEND);
  push(l,mid,BLEND);push(end,tip,TIP);push(r,mid,BLEND);
 }
 return {positions,colors,normals,bladeCount:NARACHE_BLADES.length};
}

export function meadowGrassBladeData({r2=false,artRemaster=false}={}){
 if(artRemaster&&r2)return naracheMeadowBladeData();
 const positions=[],colors=[],bladeCount=6;
 const emit=(v,c)=>{positions.push(...v);colors.push(...c)};
 const tri=(a,b,c,ca,cb,cc)=>{emit(a,ca);emit(b,cb);emit(c,cc)};
 for(let i=0;i<bladeCount;i++){
  const phase=i*Math.PI*2/bladeCount+.12;
  const dx=Math.cos(phase),dz=Math.sin(phase),tx=-dz,tz=dx;
  const height=.60+(i%3)*.13,spread=.11+(i%3)*.055;
  const w=.09+(i%2)*.017;
  const low=[dx*.10,0,dz*.10],
   left=[low[0]+tx*w,0,low[2]+tz*w],
   right=[low[0]-tx*w,0,low[2]-tz*w],
   shoulder=[dx*spread,height*.57,dz*spread],
   tip=[dx*(spread+.24),height,dz*(spread+.24)];
  const light=[.78,.88,.61],dark=[.39,.64,.36],mid=[.61,.77,.44];
  const l=[shoulder[0]+tx*w*.56,shoulder[1],shoulder[2]+tz*w*.56];
  const r=[shoulder[0]-tx*w*.56,shoulder[1],shoulder[2]-tz*w*.56];
  tri(left,right,l,dark,dark,mid);
  tri(right,r,l,dark,mid,mid);
  tri(l,r,tip,mid,mid,light);
 }
 const data={positions,colors,bladeCount};
 return r2?sculptMeadowGrass(data):data;
}
function clumpGeometry(THREE,r2=false,artRemaster=false){
 const data=meadowGrassBladeData({r2,artRemaster}),geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(data.positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(data.colors,3));
 if(data.normals)geometry.setAttribute('normal',new THREE.Float32BufferAttribute(data.normals,3));
 else geometry.computeVertexNormals();
 return geometry;
}
export function meadowShrubLeafData(){
 const positions=[],colors=[];
 const put=(p,c)=>{positions.push(...p);colors.push(...c)};
 const face=(a,b,c,ca,cb=ca,cc=ca)=>{put(a,ca);put(b,cb);put(c,cc)};
 for(let i=0;i<11;i++){
  const angle=i*Math.PI*2/11,dx=Math.cos(angle),dz=Math.sin(angle),tx=-dz,tz=dx;
  const h=.64+(i%4)*.095,reach=.53+(i%3)*.075;
  const base=[dx*.13,.07,dz*.13];
  const m=[dx*reach*.53,h*.72,dz*reach*.53];
  const point=[dx*reach,h,dz*reach];
  const width=.15+(i%3)*.017;
  const left=[m[0]+tx*width,m[1],m[2]+tz*width];
  const right=[m[0]-tx*width,m[1],m[2]-tz*width];
  const dark=[.37,.56,.35],mid=[.56,.74,.45],tip=[.78,.87,.59];
  face(base,left,point,dark,mid,tip);
  face(base,point,right,dark,tip,mid);
  // A second bent leaf on every other branch fills the middle without
  // collapsing the entire shrub into a solid geometric green stone.
  if(i%2===0){
   const small=[dx*reach*.25+tx*.23,h*.82,dz*reach*.25+tz*.23];
   face(m,[m[0]+tx*.12,m[1]-.08,m[2]+tz*.12],small,mid,dark,tip);
  }
 }
 return {positions,colors};
}
function shrubGeometry(THREE){
 const data=meadowShrubLeafData(),geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(data.positions,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(data.colors,3));
 geo.computeVertexNormals();return geo;
}
function blossomGeometry(THREE,hex){
 const stem=new THREE.Color(0x6a8b48),leaf=new THREE.Color(0x93ae62);
 const petal=new THREE.Color(hex),core=new THREE.Color(0xffd37b);
 const positions=[],colors=[];
 const tri=(a,b,c,ca,cb,cc)=>{
  positions.push(...a,...b,...c);
  for(const color of [ca,cb,cc])colors.push(color.r,color.g,color.b);
 };
 for(const a of [0,Math.PI/2]){
  const x=Math.cos(a)*.045,z=Math.sin(a)*.045;
  tri([-x,0,-z],[x,0,z],[0,.57,0],stem,stem,leaf);
 }
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5,cs=Math.cos(a),sn=Math.sin(a);
  const sideX=-sn*.12,sideZ=cs*.12;
  const tip=[cs*.26,.63,sn*.26];
  const left=[cs*.09+sideX,.57,sn*.09+sideZ];
  const right=[cs*.09-sideX,.57,sn*.09-sideZ];
  tri([0,.55,0],left,tip,core,petal,petal);
  tri([0,.55,0],tip,right,core,petal,petal);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();return geometry;
}

export function createSphericalMeadow(THREE,{scene,getRadius,toNormal,heightAt,accept,r2Vegetation=false,artRemaster=false,yardGrassWear=null}){
 const UP=new THREE.Vector3(0,1,0),dummy=new THREE.Object3D();
 const upQuat=new THREE.Quaternion(),twist=new THREE.Quaternion();
 const layers=[];
 const allowed=(x,z)=>Math.hypot(x+5,z-4)>8&&accept(x,z);
 const grassPoints=scatterMeadow({count:2800,attempts:7800,seed:17031,extent:69,
  accept:(x,z)=>allowed(x,z)});
 const localGrassWear=artRemaster&&yardGrassWear?grassPoints.map(({x,z})=>yardGrassWear(x,z)):null;
 const grass=new THREE.InstancedMesh(clumpGeometry(THREE,r2Vegetation,artRemaster),new THREE.MeshStandardMaterial({
  color:0xffffff,roughness:1,side:THREE.DoubleSide,vertexColors:true
 }),grassPoints.length);
 grass.name='NaracheMeadowGrass';
 scene.add(grass);layers.push({mesh:grass,points:grassPoints,mode:'grass'});
 const flowerPoints=scatterMeadow({count:455,attempts:4100,seed:69241,extent:65,
  accept:(x,z)=>allowed(x,z)&&Math.hypot(x+5,z-4)>13&&
   Math.sin(x*.23+z*.075)*Math.cos(z*.21-x*.12)>.05});
 const flowers=[];
 for(let variant=0;variant<3;variant++){
  const rows=flowerPoints.filter((_,i)=>i%3===variant);
  const flower=new THREE.InstancedMesh(
   blossomGeometry(THREE,[0xf7d879,0xd5b2ee,0xf7eee0][variant]),
   new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),rows.length);
  scene.add(flower);flowers.push(flower);layers.push({mesh:flower,points:rows,mode:'flower'});
 }
 const shrubPoints=scatterMeadow({count:160,attempts:1900,seed:83649,extent:66,
  accept:(x,z)=>allowed(x,z)&&Math.hypot(x+5,z-4)>19&&Math.sin(x*.17-z*.19)>.1});
 const shrubs=new THREE.InstancedMesh(shrubGeometry(THREE),
  new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,vertexColors:true,
   side:THREE.DoubleSide}),shrubPoints.length);
 scene.add(shrubs);layers.push({mesh:shrubs,points:shrubPoints,mode:'shrubs'});
 // Pebbles change the look, never the physics or interaction positions.
 const pebblePoints=scatterMeadow({count:210,attempts:2500,seed:28641,extent:66,
  accept:(x,z)=>allowed(x,z)&&Math.sin(x*.21+z*.34)>0});
 const pebbles=new THREE.InstancedMesh(createWeatheredStoneGeometry(THREE,'trail'),
  new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,vertexColors:true,flatShading:true}),pebblePoints.length);
 scene.add(pebbles);layers.push({mesh:pebbles,points:pebblePoints,mode:'pebbles'});
 function rebuild(){
  const radius=getRadius();
  for(const {mesh,points,mode} of layers){
   for(let i=0;i<points.length;i++){
    const p=points[i],normal=toNormal(p.x,p.z,radius);
    const elevation=heightAt(normal);
    const scale=mode==='grass'?.50+p.scale*.7:mode==='flower'?.7+p.scale*.5:p.scale;
    const localHeight=mode==='grass'?0:mode==='flower'?.012:mode==='pebbles'?.055*p.scale:.31*p.scale;
    dummy.position.copy(normal).multiplyScalar(radius+elevation+localHeight);
    upQuat.setFromUnitVectors(UP,normal);
    dummy.quaternion.copy(upQuat).multiply(twist.setFromAxisAngle(UP,p.angle));
    if(mode==='shrubs')dummy.scale.set(.54*scale,.34*scale,.48*scale);
    else if(mode==='pebbles')dummy.scale.set(.20*.85*scale,.20*.33*scale,.20*1.1*scale);
    else if(mode==='grass'&&artRemaster){
     const wear=localGrassWear?.[i]||0;
     dummy.scale.set(1.14*scale*(1-.18*wear),1.14*scale*(1-.67*wear),1.14*scale*(1-.18*wear));
    }else dummy.scale.setScalar(scale);
    dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    if(mode==='grass'){
     const wear=localGrassWear?.[i]||0;
     mesh.setColorAt(i,new THREE.Color().setHSL(artRemaster?.245+p.variety*.058-.105*wear:.18+p.variety*.065,
      artRemaster?.46+.05*p.variety-.18*wear:.32+.07*p.variety,artRemaster?.30+p.variety*.13-.055*wear:.36+p.variety*.15));
    }
    if(mode==='shrubs')mesh.setColorAt(i,new THREE.Color().setHSL(artRemaster?.23+p.variety*.05:.19+p.variety*.07,artRemaster?.38:.28,artRemaster?.30+p.variety*.13:.32+p.variety*.14));
    if(mode==='pebbles')mesh.setColorAt(i,new THREE.Color().setHSL(.09+p.variety*.03,.12,.43+p.variety*.13));
   }
   mesh.instanceMatrix.needsUpdate=true;
   mesh.frustumCulled=false;
   mesh.castShadow=false;mesh.receiveShadow=false;
   mesh.count=points.length;
  }
 }
 function applyDensity(preset){
  const fraction=key=>Math.max(0,Math.min(1,Number(preset[key])||0));
  for(const {mesh,points,mode} of layers)
   mesh.count=Math.floor(points.length*fraction(mode==='grass'?'grass':mode==='flower'?'flowers':mode==='pebbles'?'pebbles':'shrubs'));
 }
 rebuild();
 return {rebuild,applyDensity,counts:{grass:grassPoints.length,flowers:flowerPoints.length,shrubs:shrubPoints.length,pebbles:pebblePoints.length}};
}
