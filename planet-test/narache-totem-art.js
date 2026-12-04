// The camp's original waymark: carved bird and inlaid pigments in one
// opaque, texture-free mesh. Local dimensions stay inside the old marker.
export function createNaracheTotem(THREE){
 const pos=[],rgb=[],idx=[];
 const colors=new Map();
 function tint(hex,factor){
  if(!colors.has(hex))colors.set(hex,new THREE.Color(hex));
  const c=colors.get(hex);
  return [c.r*factor,c.g*factor,c.b*factor];
 }
 function face(points,hex,factors=1,reverse=false){
  const first=pos.length/3;
  points.forEach((p,i)=>{
   pos.push(...p);
   rgb.push(...tint(hex,Array.isArray(factors)?factors[i]:factors));
  });
  for(let j=1;j<points.length-1;j++){
   if(reverse)idx.push(first,first+j+1,first+j);else idx.push(first,first+j,first+j+1);
  }
 }
 // Flat tangential facets retain the tool marks, while the near-vertical
 // profile gently twists to read like a hewn log, not a straight cylinder.
 function loft(rings,{sides=8,palette,phase=Math.PI/8}){
  const point=([y,rx,rz,x=0,z=0,turn=0],i)=>{
   const a=phase+i/sides*2*Math.PI+turn;
   const notch=1+.046*Math.sin(i*53.1+.4)+.025*Math.cos(i*107.9);
   return [x+rx*Math.cos(a)*notch,y,z+rz*Math.sin(a)*notch];
  };
  for(let j=0;j<rings.length-1;j++){
   const [col,dark]=palette(j);
   for(let i=0;i<sides;i++){
    const variation=.84+.16*Math.sin(i*10.15+j*.38)**2;
    face([point(rings[j],i),point(rings[j+1],i),point(rings[j+1],i+1),point(rings[j],i+1)],
     col,[variation*dark,variation,variation*.96,variation*dark]);
   }
  }
  face(Array.from({length:sides},(_,i)=>point(rings[0],i)),palette(0)[0],.65);
  face(Array.from({length:sides},(_,i)=>point(rings.at(-1),i)),palette(rings.length-2)[0],1.05,true);
 }
 const timber=[
  [-.035,.575,.523],[.23,.592,.524,.014], [.61,.524,.468,.024,.002,.07],
  [1.11,.487,.449,.01,.004,.064],[1.87,.462,.421,-.02,.018,.02],
  [2.67,.510,.416,-.022,.026,-.058],[3.32,.505,.419,-.013,.018,-.029],
  [3.86,.449,.382,.018,.002,.008],[4.63,.468,.389,.021,-.012,.03],
  [5.24,.434,.359,.007,-.009,.017],[6.22,.375,.327,-.02,-.018,.1],
  [6.91,.355,.318,-.036,-.018,.13],[7.28,.222,.229,-.045,-.020,.11]
 ];
 loft(timber,{palette:j=>j===0?['#6f6552',.69]:j===1?['#8f7859',.77]:
  [(['#906a47','#9b7049','#9d714c','#815538'])[j%4],.83]});
 // Convex bevelled carving. Front and back are separate shallow reliefs
 // with a face inset, so the trim remains legible from either route.
 function relief(outline,side,outer,inner,edge,paint,depth=.014,bevel=.79){
  const signed=outline.reduce((sum,[x,y],i)=>{
   const n=outline[(i+1)%outline.length];return sum+x*n[1]-n[0]*y;
  },0);
  const pts=signed>0?outline:[...outline].reverse();
  const center=pts.reduce(([x,y],q)=>[x+q[0]/pts.length,y+q[1]/pts.length],[0,0]);
  const ring=(amount,z)=>pts.map(([x,y])=>[
   center[0]+(x-center[0])*amount,center[1]+(y-center[1])*amount,side*z
  ]);
  const r0=ring(1,outer),r1=ring(bevel,inner);
  const r2=depth>0?ring(1,outer-depth):null;
  for(let i=0;i<pts.length;i++){
   const n=(i+1)%pts.length;
   face([r0[i],r0[n],r1[n],r1[i]],edge,[.83,.91,1.08,1.05],side<0);
   if(r2)face([r2[i],r2[n],r0[n],r0[i]],edge,.56,side<0);
  }
  face(r1,paint,r1.map(q=>.83+.18*(q[1]-center[1]+.5)),side<0);
 }
 const feather=[
  [[.39,6.54],[.95,6.62],[1.49,6.81],[2.075,7.02],[1.96,6.68],[1.40,6.40],[.77,6.28],[.39,6.27]],
  [[.40,6.41],[1.47,6.60],[1.90,6.67],[1.76,6.36],[1.21,6.08],[.64,6.01],[.40,6.13]],
  [[.38,6.24],[1.28,6.45],[1.53,6.40],[1.39,6.15],[.94,5.88],[.50,5.79],[.38,5.99]]
 ];
 // The wings are solid carved boards with the feather tint on both sides.
 // Deeper feathers first so none of the overlapping tops are coplanar.
 for(const side of [-1,1]){
  const shade=side>0?['#6c4a34','#b48a53','#975238']:['#604530','#a77a4e','#8b4934'];
  for(const s of [-1,1]){
   for(let i=2;i>=0;i--){
    const where=feather[i].map(([x,y])=>[s*x,y+(s===1?0:.027*Math.min(1,x))]);
    const d=.29+(.12*(2-i));
    relief(where,side,d,d+.035,shade[i],['#47796b','#336256','#8c4a36'][i],d,.84);
   }
  }
  // Eye sockets, cheek and a beak read as separate cuts into the crest.
  relief([[-.59,6.30],[-.50,6.81],[-.31,7.23],[.28,7.31],[.53,6.88],[.62,6.34],[.24,6.12],[-.22,6.12]],
   side,.395,.464,'#633f2c','#a76b43',.395,.86);
  for(const s of [-1,1]){
   relief([[.10,6.72],[.31,6.83],[.51,6.77],[.50,6.61],[.30,6.51],[.13,6.59]].map(([x,y])=>[s*x,y]),
    side,.469,.487,'#5e3a2a','#ceb474',.015,.77);
   relief([[.235,6.70],[.345,6.744],[.404,6.69],[.361,6.612],[.261,6.614]].map(([x,y])=>[s*x,y]),
    side,.488,.498,'#59422b','#382c23',0,.91);
  }
  relief([[-.17,6.62],[.17,6.62],[.16,6.39],[-.018,6.26],[-.13,6.41]],
   side,.484,.644,'#9b682f','#d7a455',.02,.57);
  // Two geometric badges repeat the turquoise and ochre of camp textiles.
  for(const y of [2.10,3.54]){
   relief([[0,y+.49],[.325,y+.19],[.325,y-.17],[0,y-.42],[-.325,y-.17],[-.325,y+.19]],
    side,.413,.48,'#553b2c',y>3?'#3e7265':'#895139',.022,.81);
   relief([[0,y+.30],[.202,y],[0,y-.235],[-.202,y]],
    side,.483,.504,'#825934','#c5a669',0,.76);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
 geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96}));
 mesh.name='narache-carved-waymark';
 // The prop has never been a collider or a shadow caster.
 mesh.raycast=()=>{};
 return mesh;
}
