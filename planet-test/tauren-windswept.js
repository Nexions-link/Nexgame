// Original swept mane for the playable Tauren. One broad sculpted fabric of
// hair, with strands painted into its ridges rather than separate cone meshes.
const geometryCache=new WeakMap();
export function createWindsweptMane(THREE,chest,peltMap){
 if(!geometryCache.has(THREE)){
  const position=[],color=[],uv=[],indices=[];
  const rows=13,columns=34;
  const root=new THREE.Color('#44312b'),tips=new THREE.Color('#a67250');
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
   const t=j/rows,u=i/columns,s=u*2-1;
   const drift=u+.062*Math.sin(t*4.8+u*3)+.04*t*t;
   const band=Math.sin((drift*6.6+.26*t)*Math.PI*2);
   const accent=Math.sin((u*15.1+.63*t)*Math.PI*2);
   const span=.35+.33*Math.sin(t*Math.PI*.96)+.135*t;
   const x=s*span+.24*t*t+.042*Math.sin(t*3.2+u*5);
   const drop=(1.42-.30*Math.pow(Math.abs(s-.19),1.62)+.165*band*t*t+.09*s)*t;
   const y=1.75-.26*s*s-drop;
   const curl=.60+.27*Math.sin(Math.PI*(.10+t*.73))-.14*t*t;
   const z=-curl+.18*s*s+.016*band+.006*accent;
   position.push(x,y,z);uv.push(u,t);
   const brightness=.89+.145*band+.038*accent;
   color.push(...root.clone().lerp(tips,.12+.53*t+.10*band).multiplyScalar(brightness).toArray());
   if(i<columns&&j<rows){
    const a=j*(columns+1)+i,b=a+columns+1;
    indices.push(a,b,a+1,b,b+1,a+1);
   }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  geo.userData.actorShared=true;geometryCache.set(THREE,geo);
 }
 const mesh=new THREE.Mesh(geometryCache.get(THREE),new THREE.MeshStandardMaterial({
  vertexColors:true,map:peltMap,side:THREE.DoubleSide,roughness:.94
 }));
 mesh.name='ngw-windswept-mane';
 mesh.userData.cosmeticOnly=true;
 mesh.raycast=()=>{};
 chest.add(mesh);
 return mesh;
}
