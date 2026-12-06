// Two vertex-painted quest clues. One opaque, untextured mesh per site;
// registration, interaction and visibility stay in offline-rpg.js.
const clay=[.191,.094,.038],clayEdge=[.157,.081,.033],print=[.049,.025,.013];
const stone=[[.17,.231,.205],[.24,.302,.272],[.34,.392,.314]];
const root=[[.116,.065,.033],[.229,.128,.061],[.313,.183,.092]];
const names=['wolf-track-art','wolf-den-art'];
export function createForestDenArt(THREE,index){
 if(index!==0&&index!==1)throw new RangeError('Unknown wolf clue');
 const positions=[],colors=[];
 function tri(a,b,c,tone){
  positions.push(...a,...b,...c);colors.push(...tone,...tone,...tone);
 }
 // Rings run counterclockwise about the vertical axis, giving the caps upward normals.
 function oval(cx,cy,cz,rx,rz,n,angle=0,jitter=0){
  return Array.from({length:n},(_,i)=>{
   const a=i*Math.PI*2/n,w=1+jitter*Math.sin(i*2.7+.61);
   const x=rx*Math.sin(a)*w,z=rz*Math.cos(a)*w;
   return [cx+x*Math.cos(angle)+z*Math.sin(angle),cy,cz+z*Math.cos(angle)-x*Math.sin(angle)];
  });
 }
 function cap(p,tone){
  for(let i=1;i<p.length-1;i++)tri(p[0],p[i],p[i+1],tone);
 }
 function sides(low,high,palette){
  for(let i=0;i<low.length;i++){
   const j=(i+1)%low.length,t=palette[i%palette.length];
   tri(low[i],low[j],high[j],t);tri(low[i],high[j],high[i],t);
  }
 }
 function solid(x,y,z,rx,rz,h,n,angle,palette){
  const a=oval(x,y-.15,z,rx*.83,rz*.89,n,angle,.14);
  const b=oval(x-.13*h,y+.46*h,z,rx,rz,n,angle,.14);
  const c=oval(x+.12*h,y+h,z-.19*h,rx*.67,rz*.64,n,angle,.21);
  sides(a,b,palette);sides(b,c,palette);cap(c,palette[2]);
 }
 if(index===0){
  // Tarnished clay catching the light below a broken oak root.
  const a=oval(0,.017,0,1.34,1.79,11,-.18,.22),b=oval(0,.078,0,1.25,1.65,11,-.18,.19);
  sides(a,b,[clayEdge]);
  for(let i=0;i<b.length;i++){
   const tint=[1,.94,1.03,1.08,.97][i%5];
   tri([0,.078,0],b[i],b[(i+1)%b.length],clay.map(v=>v*tint));
  }
  solid(.75,.02,-.88,.59,.56,.73,6,.41,root);
  solid(1.05,.02,-.28,.25,.58,.23,5,.3,root);
  function paw(x,z,angle){
   const spot=(dx,dz,rx,rz,n)=>{
    const p=oval(x+dx*Math.cos(angle)+dz*Math.sin(angle),.086,z+dz*Math.cos(angle)-dx*Math.sin(angle),rx,rz,n,angle);
    cap(p,print);
   };
   spot(0,.085,.195,.152,7);
   for(const [dx,dz] of [[-.212,-.071],[-.078,-.233],[.074,-.25],[.212,-.107]])spot(dx,dz,.071,.103,6);
  }
  paw(-.38,.85,-.37);paw(.32,.23,.09);paw(-.46,-.42,-.19);paw(.17,-1.03,.22);
 }else{
  // An abandoned rocky hollow. The low roof is visibly supported, not a
  // walkable cave. Its black recess is shaded geometry, not a light or decal.
  solid(-.91,.02,-.11,.70,.79,.91,6,.19,stone);
  solid(.92,.01,-.33,.63,.79,1.01,6,-.51,stone);
  solid(-.13,.77,-.32,1.35,.67,.47,7,-.14,stone);
  solid(-.1,.00,-.88,.88,.47,.86,6,.23,[[.071,.086,.073],[.083,.099,.085],[.14,.16,.13]]);
  solid(.93,.01,.58,.39,.45,.37,5,.14,root);
  solid(-1.11,.01,.61,.41,.52,.33,5,-.4,root);
  cap(oval(0,.044,.51,.69,1.04,9,.21,.17),clayEdge);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98}));
 mesh.name=names[index];return mesh;
}
