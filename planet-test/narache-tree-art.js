// River ash: a local deciduous silhouette, baked once into two opaque draws.
// These coordinates are the original village layout, not new obstacles.
export const NARACHE_TREE_ANCHORS=Object.freeze([
 [-26,21,1.2],[54,35,1],[34,-26,.95],[-34,-30,1.15],[9,49,1.2],
 [-39,40,1.1],[51,25,1.3],[57,-21,.8],[-47,-7,1.1]
].map(Object.freeze));
const TAU=Math.PI*2;
const clip=n=>Math.max(0,Math.min(1,n));
function sample(seed,i){
 let n=Math.imul(seed+379,0x45d9f3b)^Math.imul(i+127,0x27d4eb2d);
 n=Math.imul(n^(n>>>16),0x45d9f3b);
 return ((n^(n>>>16))>>>0)/4294967295;
}
function builder(THREE,name){
 const positions=[],colors=[],indices=[],color=new THREE.Color();
 return {
  vertex(x,y,z,r,g,b){
   const i=positions.length/3;positions.push(x,y,z);
   color.setRGB(clip(r),clip(g),clip(b),THREE.SRGBColorSpace);
   colors.push(color.r,color.g,color.b);return i;
  },
  tri(a,b,c){indices.push(a,b,c);},
  build(){
   const geo=new THREE.BufferGeometry();geo.name=name;
   geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
   geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
   geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
  }
 };
}
function rings(mesh,rows,foot,tip){
 for(let l=0;l<rows.length-1;l++){
  const a=rows[l],b=rows[l+1];
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   mesh.tri(a[i],b[i],a[j]);mesh.tri(a[j],b[i],b[j]);
  }
 }
 const first=rows[0],last=rows.at(-1);
 for(let i=0;i<first.length;i++){
  const j=(i+1)%first.length;
  mesh.tri(foot,first[i],first[j]);mesh.tri(tip,last[j],last[i]);
 }
}
function wood(THREE){
 const mesh=builder(THREE,'narache-riverash-bark-v1');
 const up=new THREE.Vector3(0,1,0),q=new THREE.Quaternion(),offset=new THREE.Vector3();
 const tube=(points,sides,seed,roots=false)=>{
  const rows=points.map(([x,y,z,r],layer)=>{
   const a=points[Math.max(0,layer-1)],b=points[Math.min(points.length-1,layer+1)];
   q.setFromUnitVectors(up,new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize());
   return Array.from({length:sides},(_,i)=>{
    const angle=i*TAU/sides+seed*.12;
    const ridged=1+.13*Math.cos(angle*3+seed)+.09*(sample(seed,i)-.5);
    const radius=r*ridged*(roots&&layer===0?(i%3===0?1.63:1.04):1);
    offset.set(Math.cos(angle)*radius,0,Math.sin(angle)*radius).applyQuaternion(q);
    const grain=(sample(seed+1,i)-.5)*.12+(sample(seed+8,layer*sides+i)-.5)*.04;
    const base=roots&&layer===0?.73:1;
    return mesh.vertex(x+offset.x,y+offset.y,z+offset.z,base*(.45+grain),base*(.31+grain*.86),base*(.205+grain*.69));
   });
  });
  const a=points[0],b=points.at(-1);
  rings(mesh,rows,mesh.vertex(a[0],a[1],a[2],.27,.20,.14),mesh.vertex(b[0],b[1],b[2],.43,.30,.21));
 };
 tube([[0,-.045,0,.49],[.11,.48,-.04,.34],[.10,1.82,-.08,.29],[-.05,3.04,.08,.23],
  [-.32,4.22,.13,.16],[-.05,5.82,-.40,.061]],7,8,true);
 tube([[-.05,2.77,.04,.155],[-.60,3.64,-.10,.14],[-1.40,4.71,-.24,.088],[-2.15,5.20,-.35,.032]],5,2);
 tube([[-.04,3.03,.12,.177],[.49,3.83,.21,.128],[1.03,4.34,.40,.093],[2.04,5.33,.27,.031]],5,3);
 tube([[-.29,3.96,.14,.12],[-.52,4.33,.65,.082],[-.61,5.33,1.32,.031]],5,4);
 tube([[.35,3.63,.18,.087],[.94,4.16,-.52,.066],[1.57,4.77,-1.06,.029]],5,5);
 tube([[-.51,3.51,-.14,.085],[-.84,4.64,-.78,.065],[-1.51,5.72,-1.26,.029]],5,6);
 return mesh.build();
}
const CROWN=[
 [-1.48,4.97,-.15,1.38,.83,1.21,-.12],
 [1.32,5.27,.22,1.59,1.08,1.29,.03],
 [-.10,5.95,-.49,1.58,1.04,1.38,.07],
 [-.58,5.28,1.12,1.49,.77,1.14,-.04],
 [1.59,4.77,-1.02,1.20,.69,1.13,-.02],
 [-1.56,5.62,-1.17,1.09,.75,1.06,.04]
];
function crowns(THREE){
 const mesh=builder(THREE,'narache-riverash-crown-v1');
 CROWN.forEach(([x,y,z,rx,ry,rz,tint],seed)=>{
  const palette=(h,i)=>{
   const grain=(sample(seed+34,i)-.5)*.185;
   return [.31+.235*h+tint+grain,.41+.26*h+tint*.73+grain*.68,.235+.135*h+tint*.49+grain*.43];
  };
  const n=11,rows=[[-.62,.65],[-.09,1],[.55,.76]].map(([h,width],row)=>Array.from({length:n},(_,i)=>{
   const a=TAU*(i/n+row*.037)+seed*.48;
   const scallop=(i+seed)%3===0?-.12:.045;
   const lobed=width*(.86+.25*sample(seed+1,i)+.20*sample(seed+4,i+row*n)+scallop);
   const rise=h+(sample(seed+63,i+row*n)-.5)*.37;
   return mesh.vertex(x+rx*lobed*Math.cos(a)+rise*.18,y+ry*(rise+.12*Math.sin(a*3+seed)+scallop*.43),
    z+rz*lobed*Math.sin(a)-rise*.15,...palette((h+1)*.5,i+row*n));
  }));
  rings(mesh,rows,mesh.vertex(x-.06,y-.94*ry,z+.16,...palette(0,28)),
   mesh.vertex(x+.24,y+ry*(.91+.13*sample(seed,29)),z-.24,...palette(1,29)));
 });
 return mesh.build();
}
// One batch for bark and one for the shadow-casting crown. The instance
// transforms use the same local-to-sphere projection and elevation bias as
// the former trees. Different scale/aspect/yaw keeps their profiles varied.
export function createNaracheTrees(THREE,{scene,getRadius,toNormal,heightAt}){
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98});
 const stem=new THREE.InstancedMesh(wood(THREE),material,NARACHE_TREE_ANCHORS.length);
 const crown=new THREE.InstancedMesh(crowns(THREE),material,NARACHE_TREE_ANCHORS.length);
 stem.name='narache-riverash-bark';crown.name='narache-riverash-crowns';
 const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),q=new THREE.Quaternion();
 const tint=new THREE.Color();
 NARACHE_TREE_ANCHORS.forEach((_,i)=>{
  const v=sample(81,i);
  // Instance color is linear, a small neutral/warm variation around white.
  tint.setRGB(.91+.09*v,.91+.09*(1-v),.83+.14*v);
  crown.setColorAt(i,tint);
 });
 scene.add(stem,crown);
 function rebuild(){
  const R=getRadius();
  for(const [i,[x,z,s]] of NARACHE_TREE_ANCHORS.entries()){
   const n=toNormal(x,z,R);
   dummy.position.copy(n).multiplyScalar(R+heightAt(n)+.06);
   dummy.quaternion.setFromUnitVectors(up,n).multiply(q.setFromAxisAngle(up,i*2.39996323+.48));
   dummy.scale.set(s*(.90+.19*sample(78,i)),s*(.95+.13*sample(92,i)),s*(.89+.19*sample(84,i)));
   dummy.updateMatrix();
   stem.setMatrixAt(i,dummy.matrix);crown.setMatrixAt(i,dummy.matrix);
  }
  for(const mesh of [stem,crown]){
   mesh.instanceMatrix.needsUpdate=true;
   // Recompute after the sphere's radius changes, not each render.
   mesh.computeBoundingSphere();
  }
 }
 return {stem,crown,rebuild};
}
