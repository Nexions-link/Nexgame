// Original hide canopy: curved cloth panels, raised sewn seams, a dark flap
// and its trim in one batch. Coordinates are entirely inside the old camp prop.
export function createScoutCanopy(THREE,r,index=0,groundOffset=()=>0){
 const p=[],colors=[],steps=18,tau=Math.PI*2;
 const palette=[
  ['#72684b','#afa279','#c9b589','#99895e'],
  ['#59664d','#81946c','#a9ae80','#637e62'],
  ['#84674c','#ad8968','#c7aa82','#8e795a']
 ][index%3].map(c=>new THREE.Color(c));
 const dark=new THREE.Color('#342f25'),linen=new THREE.Color('#d3bc8d'),rim=new THREE.Color('#69593e');
 const tint=new THREE.Color();
 const rings=[[-.12,1],[.50,.99],[.99,.965],[1.52,.76],[1.95,.43],[2.30,.055]]
  .map(([y,rho],i)=>[i<3?y:.99+(y-.99)*r*.91,rho]);
 const skirt=new THREE.Color('#60543d'),band=new THREE.Color('#705745');
 const phase=[.38,-.66,.91][index%3];
 function shape(i,j,dx=0){
  const [height,spread]=rings[j],a=i*tau/steps;
  const bulge=1-.065*Math.cos(a*6)-.012*Math.cos(a*3+index);
  const rad=Math.min(r,(j===0?1:spread*bulge)*r)+dx*r;
  const skew=j<3?0:Math.pow(j/5,2)*.16*r;
  const x=Math.sin(a)*rad+Math.sin(phase)*skew;
  const z=Math.cos(a)*rad+Math.cos(phase)*skew;
  const ground=j<2?groundOffset(x,z)*(j===0?1:.52):0;
  const lean=j<2?0:.11*Math.sin(a+phase)*r*spread;
  return [x,height+ground+lean+.025*Math.sin(3*a)*spread*(j===0?0:1),z];
 }
 function tri(a,b,c,col){
  p.push(...a,...b,...c);colors.push(col.r,col.g,col.b,col.r,col.g,col.b,col.r,col.g,col.b);
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 for(let i=0;i<steps;i++){
  const j=i+1;
  for(let k=0;k<rings.length-1;k++){
   const a=shape(i,k),b=shape(j,k),c=shape(j,k+1),d=shape(i,k+1);
   if(k<2){
    const door=i===0||i===steps-1;
    tint.copy(palette[3]).lerp(door?dark:skirt,k===0?.48:.22);
    if(door)tint.lerp(dark,.60);
    else tint.lerp(palette[2],.065*(1+Math.sin(i*1.67+phase)));
   }else{
    tint.copy(palette[1]).lerp(palette[2],.09+k*.13)
     .lerp(palette[3],.09+.18*(i%3===0)+.07*Math.sin(i*1.77));
   }
   tri(a,b,c,tint);
   tint.lerp(palette[0],.07*(1+k%2));tri(a,c,d,tint);
  }
  const crest=shape(i,5),crestEnd=shape(j,5);
  tri(crest,crestEnd,[Math.sin(phase)*.16*r,rings[5][0]+.095,Math.cos(phase)*.16*r],rim);
  if(i%3===0){
   for(let k=1;k<5;k++)
    quad(shape(i-.024,k,.008),shape(i+.024,k,.008),
     shape(i+.024,k+1,.011),shape(i-.024,k+1,.011),rim);
  }
  // A distinct woven belt around the skirt, no black solid plinth.
  const a=shape(i,1,.009),b=shape(j,1,.009);
  if(i!==0&&i!==steps-1)quad([a[0],a[1]-.052,a[2]],[b[0],b[1]-.052,b[2]],b,a,band);
 }
 // The entrance remains an opaque flap. Tabs are integrated into the same
 // shell; turn the whole tent toward the camp, never open a physical door.
 const a=shape(-.86,2,.015),b=shape(.86,2,.015);
 quad([a[0],a[1]-.16,a[2]+.026],[b[0],b[1]-.16,b[2]+.026],
  [b[0],b[1]-.065,b[2]+.013],[a[0],a[1]-.065,a[2]+.013],linen);
 const g=new THREE.BufferGeometry();
 for(const [key,values] of [['position',p],['color',colors]])g.setAttribute(key,new THREE.Float32BufferAttribute(values,3));
 g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}));
 m.name='scout-sewn-canopy';return m;
}
