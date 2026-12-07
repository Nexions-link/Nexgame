// One opaque mesh for the lakeside workshop sign and its creel. Oiled wood,
// carved fish, cork and wicker use vertex pigment, not new textures.
export function createNaracheFishingSign(THREE){
 const positions=[],normals=[],colors=[];
 const wood='#966647',dark='#614331',light='#bd8c57',teal='#36786d',gold='#e5c080';
 function add(primitive,shade){
  const g=primitive.index?primitive.toNonIndexed():primitive;
  const p=g.attributes.position,n=g.attributes.normal;
  const c=new THREE.Color();
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
   c.set(typeof shade==='function'?shade(x,y,z,ny):shade);
   const v=.93+.065*Math.sin(16*x+2*y+4*z)+.045*Math.sin(4*x-12*y+5*z);
   positions.push(x,y,z);normals.push(nx,ny,nz);colors.push(c.r*v,c.g*v,c.b*v);
  }
  g.dispose();if(g!==primitive)primitive.dispose();
 }
 function cut(outline,depth,z,shade,bevel=0){
  const path=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
  const g=new THREE.ExtrudeGeometry(path,{depth,steps:1,bevelEnabled:bevel>0,
   bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});
  g.translate(0,0,z);add(g,shade);
 }
 function lathe(profile,sides,x,z,shade){
  const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),sides);
  g.translate(x,0,z);add(g,shade);
 }
 function box(w,h,d,x,y,z,shade){
  const g=new THREE.BoxGeometry(w,h,d);
  g.translate(x,y,z);add(g,shade);
 }
 function rod(from,to,wide,narrow,facets,shade){
  const start=new THREE.Vector3(...from),end=new THREE.Vector3(...to),axis=end.clone().sub(start);
  const g=new THREE.CylinderGeometry(narrow,wide,axis.length(),facets,1,false);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()));
  g.translate(...start.add(end).multiplyScalar(.5).toArray());add(g,shade);
 }
 rod([.03,-.08,0],[-.015,1.58,0],.09,.056,6,wood);
 const board=[[-.62,1.12],[-.63,1.47],[-.56,1.52],[.56,1.54],[.63,1.47],[.62,1.15],[.55,1.09],[-.57,1.08]];
 cut(board,.13,-.065,(_x,_y,_z,ny)=>ny>.4?light:wood,.028);
 for(const side of [-1,1]){
  const face=side*.095;
  const motif=[[-.47,1.406],[-.31,1.35],[-.16,1.405],[.09,1.465],[.26,1.418],[.40,1.35],[.42,1.306],[.26,1.24],[.06,1.197],[-.16,1.234],[-.31,1.288],[-.47,1.224],[-.42,1.319]];
  cut(motif,.027,side>0?face:face-.027,teal,.004);
  for(const [x,y,w,h,shade] of [[.23,1.355,.051,.047,gold],[.12,1.327,.025,.122,light],[-.567,1.31,.042,.044,gold],[.558,1.33,.042,.044,gold]]){
   const f=side*(x===.23||x===.12?.124:.099);
   box(w,h,.012,x,y,f,shade);
  }
 }
 // Open woven creel, stout handle and two cork floats capture the trade at
 // a glance; no collider, equipped item or loot is associated with them.
 const x=-.37,z=.06;
 lathe([[0,-.055],[.21,-.055],[.27,.14],[.24,.39],[.235,.47],[.19,.47],[.18,.39],[.19,.12],[0,.12]],10,x,z,
  (fx,y,_fz,ny)=>ny>.62&&y<.38?dark:(Math.floor((y+.06)*22+fx*3)%2?light:wood));
 lathe([[.231,.382],[.253,.398],[.251,.44],[.231,.453]],10,x,z,light);
 const handle=[[-.20,.43],[-.16,.565],[-.09,.63],[.09,.63],[.16,.565],[.20,.43]];
 for(let i=1;i<handle.length;i++){
  const [a,b]=handle[i-1],[c,d]=handle[i];
  rod([x+a,b,z],[x+c,d,z],.024,.024,5,dark);
 }
 for(const [cx,y,color] of [[.02,.16,'#bd794f'],[.11,.12,'#bacfa8']]){
  const g=new THREE.IcosahedronGeometry(.081,0);
  g.scale(.70,1.15,.70);g.translate(x+cx,y,z+.23);add(g,color);
 }
 const geometry=new THREE.BufferGeometry();
 for(const [name,values] of [['position',positions],['normal',normals],['color',colors]])
  geometry.setAttribute(name,new THREE.Float32BufferAttribute(values,3));
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}));
 mesh.name='narache-fishing-workshop-sign';
 return mesh;
}
