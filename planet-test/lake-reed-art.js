// One reusable clump for Narach's shoreline. Leaf planes taper and curl,
// and a cattail seed head breaks the silhouette without alpha textures.
export function createLakeReedArt(THREE){
 const positions=[],colors=[];
 const color=value=>new THREE.Color(value);
 const ochre=color('#947045'),tip=color('#65412b'),stalk=color('#607f46');
 function append(geometry,position,pigment){
  const triangles=geometry.toNonIndexed();
  const data=triangles.getAttribute('position');
  for(let i=0;i<data.count;i++){
   positions.push(...position(data.getX(i),data.getY(i),data.getZ(i)));
   colors.push(...pigment(data.getY(i)).toArray());
  }
  triangles.dispose();geometry.dispose();
 }
 // Origins are centred on the old reed anchor and use its 1 m scale.
 append(new THREE.CylinderGeometry(.010,.018,.90,4,1,true),
  (x,y,z)=>[x+(y+.45)*.11,y-.09,z+.02],()=>stalk);
 append(new THREE.CylinderGeometry(.033,.043,.19,6),
  (x,y,z)=>[x+.085+y*.11,y+.383,z+.02],y=>y>0?tip:ochre);
 for(const [angle,height,reach,width,hex] of [
  [.1,.71,.27,.078,'#8aab53'],[2.15,.84,.21,.066,'#9fb960'],
  [4.1,.62,.34,.087,'#6d8d47'],[5.2,.95,.18,.049,'#a8b869']
 ]){
  const dirX=Math.cos(angle),dirZ=Math.sin(angle),leaf=color(hex);
  const blade=(t,side)=>{
   const spread=width*.5*Math.pow(Math.sin(Math.PI*t),.75)*side;
   const bend=reach*t*t;
   return [dirX*bend-dirZ*spread,-.49+t*height,dirZ*bend+dirX*spread];
  };
  const emit=(t,side)=>{
   positions.push(...blade(t,side));
   colors.push(...leaf.clone().multiplyScalar(.69+.31*t+.09*side).toArray());
  };
  for(let i=0;i<5;i++){
   const a=i/5,b=(i+1)/5;
   if(i>0){emit(a,-1);emit(a,1);emit(b,-1);}
   if(i<4){emit(b,-1);emit(a,1);emit(b,1);}
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 return geometry;
}
