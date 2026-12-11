import {HIGH_WATCH_ROPE,HIGH_WATCH_TRAIL} from './high-watch-trail.js?v=64685';
// A first geometry study. No collision, no texture, and never in portal preview.
export function createHighWatchArt(THREE,{scene,radius,heightAt}){
 const xyz=[],rgb=[],n=new THREE.Vector3(),c=new THREE.Color();
 const shale=new THREE.Color('#738577'),moss=new THREE.Color('#718b56'),
  post=new THREE.Color('#645243'),roof=new THREE.Color('#48685c'),trim=new THREE.Color('#bda081'),
  canvas=new THREE.Color('#936951'),iron=new THREE.Color('#5b6d65');
 function frame(p,yaw=0){
  const a=Math.cos(p.lat),b=Math.sin(p.lat),s=Math.sin(p.lon),k=Math.cos(p.lon);
  const up=new THREE.Vector3(a*s,b,a*k),east=new THREE.Vector3(k,0,-s),
   south=new THREE.Vector3(b*s,-a,b*k);
  return ([x,y,z])=>n.copy(up).multiplyScalar(radius)
   .addScaledVector(east,x*Math.cos(yaw)+z*Math.sin(yaw))
   .addScaledVector(south,z*Math.cos(yaw)-x*Math.sin(yaw)).normalize().multiplyScalar(radius+heightAt(n)+y);
 }
 function tri(at,a,b,d,color,v=1){
  for(const p of [a,b,d]){
   at(p).toArray(xyz,xyz.length);
   c.copy(color).multiplyScalar(v);rgb.push(c.r,c.g,c.b);
  }
 }
 function face(at,a,b,d,e,color,v=1){tri(at,a,b,d,color,v);tri(at,a,d,e,color,v);}
 function box(at,x,y,z,w,h,d,color,shade=1){
  const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,f=z-d/2,g=z+d/2;
  const X=[a,l,f],Y=[b,l,f],Z=[b,l,g],W=[a,l,g];
  const I=[a,t,f],J=[b,t,f],K=[b,t,g],L=[a,t,g];
  for(const [u,v,p,q,w] of [[X,Y,J,I,.7],[Y,Z,K,J,.83],[Z,W,L,K,.87],[W,X,I,L,.75],
   [I,J,K,L,1.12],[W,Z,Y,X,.56]])face(at,u,v,p,q,color,w*shade);
 }
 function stones(at,x,z,rx,rz,y,h,index){
  const count=5, ring=(u,q)=>Array.from({length:count},(_,i)=>{
   const a=i*Math.PI*2/count+index*.8,shape=1+.13*Math.cos(i*4+index);
   return [x+rx*q*Math.cos(a)*shape,u,z+rz*q*Math.sin(a)*shape];
  });
  const a=ring(y,1),b=ring(y+h,.72);
  for(let i=0;i<count;i++){
   const j=(i+1)%count;
   face(at,a[i],a[j],b[j],b[i],shale,.69+.058*((i+index)%5));
   tri(at,b[i],b[j],[x+.07,y+h+.036,z-.05],i%3===0?moss:shale,.92+.048*i);
  }
 }
 // Ridge bend: a tangle beside the lane, visible but not a collider.
 const check=frame(HIGH_WATCH_TRAIL[2],.54);
 for(let i=0;i<5;i++)stones(check,-2.25+i*.27,-.63+.14*Math.cos(i),.31,.28,0,.24+.07*i,i);
 for(const [x,y,z,w,h,d] of [[-2.22,.33,-.60,1.75,.31,.26],[-2.00,.44,-.45,1.5,.20,.18],[-2.72,.41,-.94,.18,.18,.78]])
  box(check,x,y,z,w,h,d,post,.78);
 // The tether pin is physically visible on the far side of the windfall.
 // Keep it off the footpath and in the same textureless static draw.
 const pin=frame(HIGH_WATCH_ROPE,.46);
 stones(pin,.47,.12,.43,.31,-.02,.37,11);
 box(pin,.45,.31,.16,.135,.63,.14,post,1.08);
 const ropeColor=new THREE.Color('#a45b40');
 for(let i=0;i<9;i++){
  const a=i/9*2*Math.PI,b=(i+1)/9*2*Math.PI;
  const point=(t,r,y)=>[.45+Math.cos(t)*r,y,.16+Math.sin(t)*r];
  face(pin,point(a,.096,.43),point(b,.096,.43),point(b,.133,.46),point(a,.133,.46),ropeColor,.97);
  face(pin,point(a,.133,.46),point(b,.133,.46),point(b,.111,.49),point(a,.111,.49),ropeColor,1.18);
 }
 box(pin,.57,.30,.23,.055,.34,.052,ropeColor,.96);
 // Off-axis lean-to. Leave the arrival circle and normal approach unobstructed.
 const camp=frame(HIGH_WATCH_TRAIL[3],.38),side=2.70;
 for(let j=0;j<2;j++)for(let i=0;i<5;i++)
  stones(camp,side-1.10+i*.55+j*.12,-1.23,.38,.38,j*.34,.40,i+8*j);
 for(const [x,z,height] of [[side-1.35,-1.17,2.1],[side+1.35,-1.17,2.10],[side-1.35,.88,2.58],[side+1.35,.88,2.58]]){
  stones(camp,x,z,.31,.29,0,.32,9);
  box(camp,x,height*.51,z,.16,height,.17,post);
 }
 for(let i=0;i<8;i++){
  const x=side-1.58+i*.396;
  const sag=i===4?-.07:0;
  face(camp,[x,2.11,-1.48],[x+.41,2.11,-1.48],[x+.41,2.53+sag,1.16],[x,2.55+sag,1.16],
   roof,.86+.13*Math.cos(i*1.1));
 }
 face(camp,[side-1.59,2.55,1.17],[side+1.60,2.55,1.17],[side+1.60,2.39,1.17],[side-1.59,2.39,1.17],trim);
 box(camp,side,.32,-.54,2.0,.22,.93,post);
 // Rolled bed and two bindings to make the destination look occupied.
 box(camp,side-.46,.53,-.51,1.03,.22,.68,canvas);
 for(const d of [-.50,-.09])box(camp,side+d,.54,-.51,.045,.24,.71,trim,.99);
 box(camp,side+.65,.7,-.59,.41,.42,.46,iron);
 const geom=new THREE.BufferGeometry();
 geom.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
 geom.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
 geom.computeVertexNormals();geom.computeBoundingSphere();
 const mesh=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));
 mesh.name='high-watch-shelter-draft';
 scene.add(mesh);return mesh;
}
