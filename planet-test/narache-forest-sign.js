// The east trail marker is one opaque mesh. No text/group overhead, texture,
// collider or extra shadow pass. The model's local +X is the arrow heading.
export function createNaracheForestSign(THREE){
 const position=[],normal=[],color=[];
 const wood='#966848',endGrain='#a88053',jade='#27685d',blackwood='#58432e',brass='#d5a865';
 function slab(outline,depth,z,hex,relief=0){
  const shape=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
  const geo=new THREE.ExtrudeGeometry(shape,{
   depth,steps:1,bevelEnabled:relief>0,bevelSize:relief,bevelThickness:relief,bevelSegments:1
  });
  const a=geo.attributes.position,n=geo.attributes.normal,c=new THREE.Color(hex);
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),facing=Math.abs(n.getZ(i));
   const variation=.95+.05*Math.sin(x*5.1+y*7.7)+.035*Math.sin(x*17+y*3);
   const v=variation*(.79+.21*facing);
   position.push(x,y,a.getZ(i)+z);normal.push(n.getX(i),n.getY(i),n.getZ(i));
   color.push(c.r*v,c.g*v,c.b*v);
  }
  geo.dispose();
 }
 function paint(outline,plane,hex,axisX=false){
  const c=new THREE.Color(hex),side=Math.sign(plane),winding=axisX?-side:side;
  const pts=outline.map(([x,y])=>new THREE.Vector2(x,y));
  for(const [a,b,d] of THREE.ShapeUtils.triangulateShape(pts,[])){
   const v=pts[a],w=pts[b],t=pts[d];
   const sign=Math.sign((w.x-v.x)*(t.y-v.y)-(w.y-v.y)*(t.x-v.x));
   for(const p of sign===winding?[v,w,t]:[v,t,w]){
    if(axisX){position.push(plane,p.y,p.x);normal.push(side,0,0);}
    else{position.push(p.x,p.y,plane);normal.push(0,0,side);}
    color.push(c.r,c.g,c.b);
   }
  }
 }
 const rectangle=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]];
 slab([[-.39,-.04],[.39,-.04],[.34,1.64],[.25,4.78],[.10,5.13],[-.22,5.05],[-.30,3.98],[-.29,1.29]],.62,-.31,wood,.06);
 slab([[-.43,.04],[.43,.04],[.40,.41],[.31,.53],[-.36,.51]],.67,-.335,blackwood);
 for(const y of [1.01,2.38])slab(rectangle(-.32,y,.34,y+.13),.66,-.33,blackwood);
 const arrow=[
  [-1.22,3.24],[-1.40,3.35],[-1.37,4.20],[.78,4.25],[.78,4.62],
  [2.03,3.75],[.79,2.91],[.79,3.23]
 ];
 const inlay=[
  [-1.22,3.41],[-1.19,4.05],[.91,4.10],[.92,4.34],
  [1.74,3.75],[.93,3.16],[.93,3.40]
 ];
 slab(arrow,.33,-.165,endGrain,.062);
 for(const face of [-1,1]){
  const at=(height)=>face*height;
  paint(inlay,at(.229),jade);
  const crown=[[-.42,3.99],[-.11,3.75],[-.23,3.75],[-.02,3.54],[-.36,3.54],
   [-.36,3.44],[-.48,3.44],[-.48,3.54],[-.81,3.54],[-.60,3.75],[-.73,3.75]];
  paint(crown,at(.232),'#f1cb80');
  paint([[.22,3.63],[.91,3.63],[.91,3.51],[1.37,3.75],[.91,3.98],[.91,3.86],[.22,3.86]],at(.232),'#f1cb80');
  for(const [x,y] of [[-1.08,3.76],[.24,2.58],[-.19,2.58]])
   paint([[x-.07,y],[x,y-.061],[x+.07,y],[x,y+.061]],at(y>3?.232:.371),brass);
 }
 // A frontal blaze on the post makes the route marker identifiable when
 // approached end-on, before the pointed head and its broad side come into view.
 const badge=[[-.31,2.75],[-.24,2.39],[.24,2.39],[.31,2.75],[.24,3.13],[-.24,3.13]];
 const fir=[[-.16,2.79],[0,3.02],[.16,2.79],[.085,2.79],[.23,2.59],[.04,2.59],
  [.04,2.49],[-.04,2.49],[-.04,2.59],[-.23,2.59],[-.085,2.79]];
 for(const face of [-1,1]){
  paint(badge,face*.395,endGrain,true);
  paint(badge.map(([x,y])=>[x*.86,2.76+(y-2.76)*.88]),face*.397,jade,true);
  paint(fir,face*.399,'#f1cb80',true);
 }
 const geometry=new THREE.BufferGeometry();
 for(const [name,values] of [['position',position],['normal',normal],['color',color]])
  geometry.setAttribute(name,new THREE.Float32BufferAttribute(values,3));
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}));
 mesh.name='narache-east-forest-sign';
 return mesh;
}
