import {sculptFlintHand} from './flintwalker-hand.js?v=64658';

// Vertex-coloured, closed skin meshes. One draw each for a whole hand or foot;
// there are no separate nail/finger/foot-texture draw calls.
export const FLINT_PALM_Y=-.17;
export const FLINT_GRIP_Z=.074;
export const FLINT_BOW_PALM=[0,-.10,.015];
export const FLINT_SOLE=-.205;
const cache=new WeakMap();
const skin=0xa77b59, crease=0x886047, nail=0xb38a70, knuckle=0xb18a6b;
export function flintExtremity(THREE,part,side,detail){
 let entries=cache.get(THREE);
 if(!entries){entries=new Map();cache.set(THREE,entries);}
 const key=[part,side,detail].join(':');
 if(entries.has(key))return entries.get(key);
 if(part!=='foot'){
  const hand=sculptFlintHand(THREE,part,side,detail);
  entries.set(key,hand);return hand;
 }
 const pos=[],rgb=[],idx=[];
 // Rows along a local vertical/depth axis: center along axis, width, second
 // radius, x offset, second-axis offset, skin tone. Zero-radius ends are caps.
 function section(rows,sides,depth=false){
  const first=pos.length/3, color=new THREE.Color();
  rows.forEach(([a,w,d,x,z,tone],i)=>{
   color.set(tone);
   for(let j=0;j<sides;j++){
    const th=j*2*Math.PI/sides;
    const xx=x+w*Math.sin(th),zz=z+d*Math.cos(th);
    pos.push(xx,depth?zz:a,depth?-a:zz);
    rgb.push(color.r,color.g,color.b);
    if(i<rows.length-1){
     const u=first+i*sides+j,v=first+i*sides+(j+1)%sides;
     idx.push(u,u+sides,v,v,u+sides,v+sides);
    }
   }
  });
 }
 function digit(points,radii,sides){
  const start=pos.length/3,c=new THREE.Color(),t=new THREE.Vector3(),v=new THREE.Vector3();
  points.forEach(([x,y,z],i)=>{
   const p=points[Math.max(0,i-1)],q=points[Math.min(points.length-1,i+1)];
   t.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();
   v.set(1,0,0).addScaledVector(t,-t.x).normalize();
   const b=new THREE.Vector3().crossVectors(v,t);
   for(let j=0;j<sides;j++){
    const a=2*Math.PI*j/sides,k=radii[i],d=Math.cos(a);
    pos.push(x+k*(v.x*Math.sin(a)-b.x*d),y+k*(v.y*Math.sin(a)-b.y*d),z+k*(v.z*Math.sin(a)-b.z*d));
    c.set(i===1?knuckle:i===points.length-2&&d>.4?nail:skin);rgb.push(c.r,c.g,c.b);
    if(i<points.length-1){
     const u=start+i*sides+j,n=start+i*sides+(j+1)%sides;
     idx.push(u,u+sides,n,n,u+sides,n+sides);
    }
   }
  });
 }
  // Heel → ankle → instep → ball. Flat, wide support and five graded toes;
  // the largest toe is medial on either foot.
  const floor=FLINT_SOLE;
  section([
   [.215,.001,.001,side*.025,-.025,crease],[.176,.102,.088,side*.025,-.025,crease],
   [.103,.098,.091,side*.021,-.021,skin],[.035,.091,.099,side*.013,-.009,skin],
   [-.021,.103,.119,side*.001,.012,skin],[-.086,.118,.168,-side*.006,.046,knuckle],
   [-.134,.132,.197,-side*.013,.072,skin],[-.176,.130,.193,-side*.013,.068,skin],
   [-.198,.115,.174,-side*.013,.058,crease],[floor,.073,.102,-side*.005,.027,crease],
   [floor,.001,.001,0,.014,crease]
  ],detail?24:10);
  for(let i=0;i<5;i++){
   const x=side*(-.111+i*.049),z=.315-i*.019,w=.034-i*.003;
   digit([[x,floor+.050,.188-i*.007],[x,floor+.044,z-.032],
    [x,floor+.028,z-.004],[x,floor+.026,z+.012]],
   [w*.78,w,w*.84,.001],detail?8:5);
  }
  // Joint pivot is already placed 0.205 m above terrain by the foot IK.
  for(let i=1;i<pos.length;i+=3)pos[i]=Math.max(floor,pos[i]);
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(idx);geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));geometry.computeVertexNormals();
 geometry.computeBoundingSphere();geometry.userData.actorShared=true;
 entries.set(key,geometry);return geometry;
}

export function setFlintHandPose(hand,pose='rest'){
 const skin=hand?.getObjectByName('flint-hand-skin');
 const shape=skin?.flintGripShapes;
 if(shape)skin.geometry=shape[pose]||shape.rest;
}
