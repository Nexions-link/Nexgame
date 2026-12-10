// Two continuous piecewise-linear axes concentrate available texels on the
// walking strip without a second texture, renderer pass or update loop.
// Cut points lie on the existing 180×112 sphere UV grid, so interpolation
// does not smear across the density change inside a triangle.
const routeU=[55/180,73/180,.22,.55];
const routeV=[52/112,59/112,.38,.64];
function warp(v,a,b,c,d){
 if(v<a)return v*c/a;
 if(v>b)return d+(v-b)*(1-d)/(1-b);
 return c+(v-a)*(d-c)/(b-a);
}
export const packForestU=u=>warp(u,...routeU);
export const packForestV=v=>warp(v,...routeV);
export const unpackForestU=u=>warp(u,routeU[2],routeU[3],routeU[0],routeU[1]);
export const unpackForestV=v=>warp(v,routeV[2],routeV[3],routeV[0],routeV[1]);

export function buildPackedForestUV(THREE,geometry){
 const base=geometry.attributes.uv,a=new Float32Array(base.count*2);
 for(let i=0;i<base.count;i++){
  a[i*2]=packForestU(base.getX(i));a[i*2+1]=packForestV(base.getY(i));
 }
 geometry.setAttribute('uv2',new THREE.BufferAttribute(a,2));
}
