// Dark iron field kettle and three bound hazel stakes: one opaque mesh,
// no textures, light, animation or new world collision.
export function createScoutCookpot(THREE){
 const positions=[],normals=[],colors=[];
 const v=new THREE.Vector3(),n=new THREE.Vector3(),color=new THREE.Color();
 const iron=new THREE.Color('#30352f'),edge=new THREE.Color('#848775');
 const wood=new THREE.Color('#523722'),bark=new THREE.Color('#a47b47'),rope=new THREE.Color('#bd9c66');
 const oxidized=new THREE.Color('#3f5245'),soot=new THREE.Color('#242824');
 const yAxis=new THREE.Vector3(0,1,0);
 function add(primitive,shade){
  const g=primitive.index?primitive.toNonIndexed():primitive;
  const p=g.attributes.position,q=g.attributes.normal;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);n.fromBufferAttribute(q,i);shade(color,v,n);
   positions.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);colors.push(color.r,color.g,color.b);
  }
  g.dispose();if(g!==primitive)primitive.dispose();
 }
 function spar(a,b,base,tip,facets,shade){
  const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),dir=to.clone().sub(from);
  const g=new THREE.CylinderGeometry(tip,base,dir.length(),facets,1,true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(yAxis,dir.normalize()));
  g.translate(...from.lerp(to,.5).toArray());add(g,shade);
 }
 for(let i=0;i<3;i++){
  const t=.28+i*Math.PI*2/3,c=Math.cos(t),s=Math.sin(t);
  spar([c*.88,-.04,s*.88],[-c*.10,2.77,-s*.10],.09,.049,6,
   (out,p,q)=>out.copy(wood).lerp(bark,.25+.24*Math.max(0,q.y)+.11*Math.sin(p.y*8+i)));
 }
 const knot=new THREE.CylinderGeometry(.13,.16,.19,7,1,true);knot.translate(0,2.57,0);
 add(knot,(out,p)=>out.copy(wood).lerp(rope,.57+.2*Math.sin(p.y*137)));
 const pot=new THREE.LatheGeometry([
  [0,1.39],[.28,1.41],[.44,1.53],[.50,1.72],[.48,1.94],[.53,1.97],
  [.53,2.035],[.45,2.035],[.42,1.90],[.35,1.61],[0,1.54]
 ].map(([x,y])=>new THREE.Vector2(x,y)),12);
 add(pot,(out,p,q)=>{
  if(p.y>1.96)out.copy(iron).lerp(edge,.63+.15*Math.max(0,q.y));
  else if(q.y>0||p.y<1.53)out.copy(soot).lerp(iron,.2);
  else out.copy(iron).lerp(oxidized,.30+.12*Math.sin(p.x*11-p.z*7));
 });
 const handle=[[-.49,1.95,0],[-.43,2.20,0],[-.24,2.34,0],[.24,2.34,0],[.43,2.20,0],[.49,1.95,0]];
 for(let i=1;i<handle.length;i++)spar(handle[i-1],handle[i],.024,.024,5,out=>out.copy(edge));
 spar([0,2.58,0],[0,2.34,0],.023,.023,5,out=>out.copy(iron));
 const geo=new THREE.BufferGeometry();
 for(const [key,values] of [['position',positions],['normal',normals],['color',colors]])
  geo.setAttribute(key,new THREE.Float32BufferAttribute(values,3));
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89}));
 mesh.name='scout-cookpot';return mesh;
}
