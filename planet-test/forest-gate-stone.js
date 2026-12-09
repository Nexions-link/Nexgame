// Hero sandstone only at the two walk-through cliffs on the eastern trail.
// Rest of the valley uses the old 8-sided geometry. Assemble all bodies into
// one static indexed draw; recompute world transforms only on a radius rebuild.
import {createValleyStoneGeometry} from './valley-stone-sculpt.js?v=1';

const SIDES=20, TAU=2*Math.PI;
const profiles=[
 // Height, radius, value, root/clinging moss.
 [-.50,.986,.76,.58],[-.42,.958,.83,.62],[-.35,.934,.95,.20],
 [-.27,.934,1.08,.02],[-.232,.975,1.12,.02],[-.211,.972,.86,.02],
 [-.197,.923,.76,.04],[-.117,.932,1.05,.05],
 [-.018,.963,1.18,.03],[.015,.985,1.13,.02],[.038,.926,.79,.07],
 [.083,.928,.90,.09],[.165,.945,1.05,.13],[.241,.976,1.14,.11],
 [.279,.922,.81,.15],[.338,.925,1.04,.22],[.429,.956,1.11,.34],[.50,.928,1.08,.40]
];
export const FOREST_GATE_CLIFFS=Object.freeze([6,7]);

export function createForestGateCliff(THREE,hand){
 const positions=[],colors=[],indices=[];
 const sand=new THREE.Color('#b8a18e'),mineral=new THREE.Color('#938891'),
  moss=new THREE.Color('#697c48'),sample=new THREE.Color();
 const seed=hand===6?.79:2.86;
 for(let j=0;j<profiles.length;j++){
  const [height,base,value,mossAmount]=profiles[j];
  for(let i=0;i<SIDES;i++){
   const a=TAU*i/SIDES,e=Math.sin(a*3+seed),fracture=Math.sin(a*5+seed+j*.46);
   const roll=Math.cos(a*2+seed),crease=Math.pow(.5+.5*Math.cos(a*7-seed+j*.23),3);
   const r=Math.min(.999,Math.max(.904,base+.013*e+.012*fracture-.022*crease));
   // Bedding bends around the bluff. Compression near the cap keeps the
   // original top/bottom heights and the existing cap and grass overlap.
   const drift=.058*Math.sin(a*2+seed+height*4)+.033*e;
   const y=height+(1-2*Math.abs(height))*(drift+.015*roll+.012*fracture);
   const theta=a+.017*e*(height+.1)+.015*fracture;
   positions.push(r*Math.sin(theta),y,r*Math.cos(theta));
   const deposits=.5+.5*Math.sin(a*6+seed+height*4);
   const damp=Math.pow(.5+.5*Math.sin(a*4-seed+height*12),1.2);
   sample.copy(sand).lerp(mineral,.13+.34*deposits)
    .lerp(moss,mossAmount*(.20+.73*damp))
    .multiplyScalar(value*(.89+.10*e+.10*deposits-.16*crease));
   colors.push(sample.r,sample.g,sample.b);
  }
 }
 for(let j=0;j<profiles.length-1;j++){
  for(let i=0;i<SIDES;i++){
   const a=j*SIDES+i,b=j*SIDES+(i+1)%SIDES;
   indices.push(a,b,a+SIDES,b,b+SIDES,a+SIDES);
  }
 }
 // The old roof has a smaller footprint, so the top slab also needs its
 // own faces. Separate its normals from the weathered vertical face.
 for(const isTop of [false,true]){
  const start=positions.length/3, ring=(isTop?profiles.length-1:0)*SIDES;
  for(let i=0;i<SIDES;i++){
   const k=(ring+i)*3; positions.push(...positions.slice(k,k+3));colors.push(...colors.slice(k,k+3));
  }
  positions.push(0,isTop?.5:-.5,0);
  sample.copy(isTop?sand:moss).multiplyScalar(isTop?1.08:.76);
  colors.push(sample.r,sample.g,sample.b);
  for(let i=0;i<SIDES;i++){
   const a=start+i,b=start+(i+1)%SIDES,c=start+SIDES;
   indices.push(...(isTop?[c,a,b]:[c,b,a]));
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(indices);
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 return geometry;
}

export function createForestGateStoneBatch(THREE,material,count,extraBodies=null){
 const old=createValleyStoneGeometry(THREE,'base');
 const gate=FOREST_GATE_CLIFFS.map(id=>createForestGateCliff(THREE,id));
 const parts=Array.from({length:count},(_,i)=>gate[FOREST_GATE_CLIFFS.indexOf(i)]||extraBodies?.get(i)||old);
 const offsets=[],indices=[],colors=[];
 let countVertices=0;
 for(const part of parts){
  offsets.push(countVertices);
  for(const n of part.index.array)indices.push(n+countVertices);
  const tint=part===old?material.color:null;
  const {color}=part.attributes;
  for(let n=0;n<color.count;n++)colors.push(color.getX(n)*(tint?.r??1),
   color.getY(n)*(tint?.g??1),color.getZ(n)*(tint?.b??1));
  countVertices+=part.attributes.position.count;
 }
 const g=new THREE.BufferGeometry();
 g.name='valley-mesa-base';
 const pos=new THREE.Float32BufferAttribute(new Float32Array(countVertices*3),3);
 const norm=new THREE.Float32BufferAttribute(new Float32Array(countVertices*3),3);
 g.setIndex(indices);g.setAttribute('position',pos);g.setAttribute('normal',norm);
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 const mesh=new THREE.Mesh(g,material);mesh.frustumCulled=false;
 // Keep untouched bodies exactly tinted beside the remastered sections.
 material.color.set(0xffffff);
 const v=new THREE.Vector3(),normalMatrix=new THREE.Matrix3();
 function setMatrixAt(i,matrix){
  const {position,normal}=parts[i].attributes;
  normalMatrix.getNormalMatrix(matrix);
  for(let s=0;s<position.count;s++){
   v.fromBufferAttribute(position,s).applyMatrix4(matrix);
   pos.setXYZ(offsets[i]+s,v.x,v.y,v.z);
   v.fromBufferAttribute(normal,s).applyNormalMatrix(normalMatrix);
   norm.setXYZ(offsets[i]+s,v.x,v.y,v.z);
  }
 }
 function update(){
  pos.needsUpdate=norm.needsUpdate=true;
  g.computeBoundingSphere();
 }
 return {mesh,setMatrixAt,update};
}
