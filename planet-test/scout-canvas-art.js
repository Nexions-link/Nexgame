// Original hide canopy: curved cloth panels, raised sewn seams, a dark flap
// and its trim in one batch. Coordinates are entirely inside the old camp prop.
export function createScoutCanopy(THREE,r,index=0){
 const p=[],colors=[],steps=18,tau=Math.PI*2;
 const palette=[
  ['#72684b','#afa279','#c9b589','#99895e'],
  ['#59664d','#81946c','#a9ae80','#637e62'],
  ['#84674c','#ad8968','#c7aa82','#8e795a']
 ][index%3].map(c=>new THREE.Color(c));
 const dark=new THREE.Color('#342f25'),linen=new THREE.Color('#d3bc8d'),rim=new THREE.Color('#69593e');
 const tint=new THREE.Color();
 const rings=[[.72,1],[1.22,.84],[1.82,.60],[2.30,.32],[2.58,.052]].map(
  ([y,rho])=>[.79+(y-.72)*r*.80,rho]);
 function shape(i,j,dx=0){
  const [height,spread]=rings[j],a=i*tau/steps;
  const bulge=1-.065*Math.cos(a*6)-.012*Math.cos(a*3+index);
  const rad=Math.min(r,(j===0?1:spread*bulge)*r)+dx*r;
  return [Math.sin(a)*rad,height+.025*Math.sin(3*a)*spread*(j===0?0:1),Math.cos(a)*rad];
 }
 function tri(a,b,c,col){
  p.push(...a,...b,...c);colors.push(col.r,col.g,col.b,col.r,col.g,col.b,col.r,col.g,col.b);
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
 for(let i=0;i<steps;i++){
  const j=i+1;
  for(let k=0;k<rings.length-1;k++){
   const a=shape(i,k),b=shape(j,k),c=shape(j,k+1),d=shape(i,k+1);
   tint.copy(palette[1]).lerp(palette[2],.14+k*.15)
    .lerp(palette[3],.09+.18*(i%3===0)+.07*Math.sin(i*1.77));
   tri(a,b,c,tint);
   tint.lerp(palette[0],.07*(1+k%2));tri(a,c,d,tint);
  }
  tri(shape(i,4),shape(j,4),[0,rings[4][0]+.095,0],rim);
  if(i%3===0){
   for(let k=0;k<4;k++){
    quad(shape(i-.022,k,.014),shape(i+.022,k,.014),
     shape(i+.020,k+1,.015),shape(i-.020,k+1,.015),rim);
   }
  }
  // Individually shaded lower stitched binding.
  const a=shape(i,0,.002),b=shape(j,0,.002);
  quad([a[0],a[1]-.058,a[2]],[b[0],b[1]-.058,b[2]],b,a,rim);
 }
 // The tied roll and front fabric opening are painted geometry; no passable
 // interior is implied. Local +Z is the same side as the old flat flap.
 const z=r*.967,top=r*.825,w=r*.24;
 quad([-w,.07,z],[w,.07,z],[w*.67,1.14,top],[-w*.67,1.14,top],dark);
 quad([-w*1.17,.07,z-.014],[-w,.07,z+.008],[-w*.67,1.14,top+.008],[-w*.91,1.18,top-.015],rim);
 quad([w,.07,z+.008],[w*1.17,.07,z-.014],[w*.91,1.18,top-.015],[w*.67,1.14,top+.008],rim);
 quad([-w*.92,1.12,top+.011],[w*.91,1.12,top+.011],[w*.87,1.23,top+.019],[-w*.86,1.23,top+.019],linen);
 for(const x of [-w*.58,w*.58])quad([x-.02,1.09,top+.024],[x+.02,1.09,top+.024],[x+.02,1.25,top+.027],[x-.02,1.25,top+.027],dark);
 const g=new THREE.BufferGeometry();
 for(const [key,values] of [['position',p],['color',colors]])g.setAttribute(key,new THREE.Float32BufferAttribute(values,3));
 g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}));
 m.name='scout-sewn-canopy';return m;
}
