import {LONGHOUSE} from './hearth-house.js?v=10';

const removed=new Set([
 'hearth-house-hide-wall-panels','hearth-house-lashed-timber',
 'hearth-house-hide-lacings','hearth-house-side-wing','hearth-house-front-pier',
 'hearth-house-side-counter-braces','hearth-house-entrance-carvings',
 'hearth-house-entrance-emblem'
]);

// Cut cedar, recessed joints and one carved doorway band. This replaces old
// exterior add-ons only; the original floor, envelope and roof still drive
// the house, and the original wall fade will traverse the new batch.
export function remasterHearthFacade(THREE,house){
 const {accents}=house;
 const timberMap=accents.getObjectByName('hearth-house-lashed-timber')?.material.map;
 if(!timberMap)return null;
 const colors=[],positions=[],uv=[],indices=[];
 const tone=value=>new THREE.Color(value);
 const cedar=[0xbf905e,0xcba676,0xb98b5e,0xaa794f,0xcdab7e,0xc09465].map(tone);
 const base=tone(0x714931),endgrain=tone(0xb78a60),joint=tone(0x51382b);
 const trim=tone(0x548c7a),bright=tone(0xc3a574),pin=tone(0x40372c);
 const roofTone=tone(0x8c613f);
 const fade=(a,b,t)=>a.clone().lerp(b,t);
 const hash=i=>Math.abs(Math.sin(i*37.683+8.07)*6143.531)%1;
 const {width,depth,height,doorWidth}=LONGHOUSE,hw=width/2,hd=depth/2;
 const front=(u,v,n)=>[u,v,hd+n];
 const faces=[
  [front,[[-hw+.16,-doorWidth/2-.033],[doorWidth/2+.033,hw-.16]]],
  [(u,v,n)=>[-u,v,-hd-n],[[-hw+.15,hw-.15]]],
  [(u,v,n)=>[hw+n,v,-u],[[-hd+.14,hd-.14]]],
  [(u,v,n)=>[-hw-n,v,u],[[-hd+.14,hd-.14]]]
 ];
 function surface(face,vertices,shades,shift=0){
  const k=positions.length/3;
  for(let i=0;i<vertices.length;i++){
   const [u,v,n]=vertices[i],c=Array.isArray(shades)?shades[i]:shades;
   positions.push(...face(u,v,n));colors.push(c.r,c.g,c.b);
   // Wood grain runs along the vertical stock; each plank gets a different
   // phase of the existing tile. No new texture read or new upload.
   uv.push(u*.69+shift,v*.115);
  }
  indices.push(k,k+1,k+2);
  if(vertices.length===4)indices.push(k,k+2,k+3);
 }
 // Closed-looking, slightly bowed plank fronts. The seam is the narrow real
 // gap on top of the original closed wall. Open hidden backs add no triangles.
 function board(face,L,R,y0,y1,relief,light,offset,seed=0,beam=false){
  const w=R-L,t=Math.min(w*.16,.081),inside=relief+.007;
  const M=(L+R)/2,flare=hash(seed+270)*.09-.045;
  const a=[L,y0,relief],b=[R,y0+.018,relief],c=[R,y1+flare,relief],d=[L,y1-.043,relief];
  const e=[L+t,y0+.048,inside+.063],f=[R-t,y0+.039,inside+.045],
   g=[R-t,y1-.048+flare,inside+.104],j=[L+t,y1-.071,inside+.076];
  surface(face,[a,e,j,d],fade(light,joint,.34),offset);
  surface(face,[f,b,c,g],fade(light,joint,.59),offset);
  surface(face,[a,b,f,e],fade(light,joint,.37),offset);
  surface(face,[j,g,c,d],fade(light,endgrain,.33),offset);
  const y=y0+(y1-y0)*.24;
  const ea=[e[0],y,inside+.077],fb=[f[0],y+.027,inside+.060];
  surface(face,[e,f,fb,ea],[fade(light,base,.43),fade(light,base,.56),fade(light,base,.21),fade(light,base,.17)],offset);
  surface(face,[ea,fb,g,j],[fade(light,base,.17),fade(light,base,.21),light,light],offset);
  if(!beam&&w>.70&&hash(seed+73)>.29){
   // Hand-cut end checks, stitched in rather than creating trim objects.
   const y=y1-(y1-y0)*(.12+hash(seed+24)*.46),xx=M+(hash(seed+47)-.5)*w*.36;
   const nz=inside+.106;
   surface(face,[[xx-.052,y-.075,nz],[xx+.055,y-.08,nz],[xx+.019,y+.14,nz]],
    fade(light,joint,.37),offset);
  }
 }
 for(const [side,[face,bays]] of faces.entries()){
  let idx=0;
  for(const [left,right] of bays){
   for(let l=left;l<right-.1;){
    const seed=side*70+idx;
    let r=Math.min(right,l+.66+hash(seed)*.70);
    if(right-r<.42)r=right;
    const c=cedar[(idx*3+side+Math.floor(hash(seed+52)*6))%cedar.length];
    const y0=.57+hash(seed+11)*.19,y1=height-.64-hash(seed+9)*.26;
    board(face,l,r-.04,y0,y1,.038+hash(seed+19)*.072,c,hash(seed+41)*5,seed);
    l=r;idx++;
   }
   for(const [y,h,material] of [[.72,.41,base],[height-.76,.42,roofTone]]){
    const l=left+.015,r=right-.015;
    board(face,l,r,y-h/2,y+h/2,.177,material,side*.33,side+20,true);
   }
   const mounts=side===0?[left+.28,right-.28]:[left+.28,(left+right)*.5,right-.28];
   for(const [i,u] of mounts.entries()){
    if(side===0&&Math.abs(u)<doorWidth/2+1.04)continue;
    board(face,u-.23,u+.24,.32,height-.13,.205,base,i*.27,side+i,true);
    for(const y of [1.01,6.70]){
     const z=.42;
     surface(face,[[u-.25,y-.15,z],[u+.25,y-.15,z],[u+.25,y+.11,z],[u-.25,y+.11,z]],
      fade(endgrain,base,.22),i*.27);
    }
   }
  }
 }
 // Jambs outside the 6.8m opening and a full header entirely above it.
 const edge=doorWidth/2;
 for(const s of [-1,1]){
  const L=s<0?-edge-.63:edge+.035,R=s<0?-edge-.035:edge+.63;
  board(front,L,R,.28,8.75,.388,roofTone,s+.76,45+s,true);
  board(front,L+.05,R-.05,.36,1.22,.544,base,s+1,51+s,true);
  const center=(R+L)/2;
  for(const y of [1.5,2.38,3.26,4.14,5.02,5.90,6.78]){
   const z=.574,w=.11;
   surface(front,[[center-w,y,z],[center,y-.17,z],[center+w,y,z],[center,y+.17,z]],trim);
   surface(front,[[center-.034,y-.014,z+.008],[center+.034,y-.014,z+.008],[center,y+.059,z+.008]],bright);
  }
 }
 board(front,-edge-.70,edge+.70,7.44,8.42,.451,base,.38,45,true);
 const bandZ=.596,bandY=7.86;
 for(let i=-6;i<=6;i++){
  const u=i*.52,w=i===0?.34:.17,h=i===0?.24:.12;
  surface(front,[[u-w,bandY,bandZ],[u,bandY-h,bandZ],[u+w,bandY,bandZ],[u,bandY+h,bandZ]],
   i===0?bright:i%2?trim:pin);
 }
 const mesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({
  map:timberMap,vertexColors:true,roughness:.94,side:THREE.FrontSide
 }));
 const geometry=mesh.geometry;
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 mesh.name='hearth-house-jointed-cedar-facade';
 mesh.receiveShadow=true;mesh.castShadow=false;
 for(const part of [...accents.children])if(removed.has(part.name))accents.remove(part);
 accents.add(mesh);
 return mesh;
}
