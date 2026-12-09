// Fixed, opaque shell meshes for Narache's longhouse. Coordinates are local
// to the original roof/awning panels, so fades and world anchors stay intact.
function shell(THREE){
 const points=[],tints=[],uv=[],indices=[];
 const C=new THREE.Color();
 function face(corners,tint){
  const first=points.length/3;
  C.set(tint);
  corners.forEach(([x,y,z,brightness=1])=>{
   points.push(x,y,z);
   tints.push(C.r*brightness,C.g*brightness,C.b*brightness);
   uv.push(z*.19,x*.23);
  });
  for(let i=1;i<corners.length-1;i++)indices.push(first,first+i,first+i+1);
 }
 function finish(name){
  const geo=new THREE.BufferGeometry();
  geo.name=name;
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  return geo;
 }
 return {face,finish};
}
const hash=(n,s)=>{const a=Math.sin(n*31.871+s*17.113)*43758.5453;return a-Math.floor(a);};
const timber=['#78513d','#986747','#996e4e','#875d49','#ac815c','#a06d4d'];
export function cedarRoofGeometry(THREE,length,depth,side){
 const {face,finish}=shell(THREE),half=length/2,end=depth/2;
 const low=-.161,edge=.166,nRows=5,nAlong=10;
 const at=(u,y,v,light)=>[side*u,y,v,light];
 const course=(vertices,c)=>face(side<0?vertices.toReversed():vertices,c);
 // A single closed fascia defines the old shadow envelope.
 course([at(-half,low,-end),at(half,low,-end),at(half,low,end),at(-half,low,end)],'#4c3427');
 for(const z of [-end,end]){
  const front=[at(-half,low,z),at(-half,edge,z),at(half,edge,z),at(half,low,z)];
  course(z>0?front.toReversed():front,'#61422d');
 }
 for(const u of [-half,half]){
  const rim=[at(u,low,-end),at(u,low,end),at(u,edge,end),at(u,edge,-end)];
  course(u<0?rim:rim.toReversed(),'#4e3223');
 }
 for(let row=0;row<nRows;row++){
  const start=-half+row*length/nRows,across=length/nRows;
  const cuts=[-end];
  for(let k=1;k<nAlong;k++)cuts.push(-end+depth*(k+(.44*hash(k+row*80,side)-.22)+(row%2?.28:-.24))/nAlong);
  cuts.push(end);
  for(let col=0;col<nAlong;col++){
   const id=row*nAlong+col;
   const rand=hash(id,side);
   const v0=cuts[col]+(col?.032:0),v1=cuts[col+1]-(col+1<nAlong?.032:0);
   const out=start+across-(row<nRows-1?.026:0),droop=(rand-.5)*.11;
   const lift=.113+rand*.107;
   const a=at(out-(row<nRows-1?droop:.03),edge+lift,v0,1.09);
   const b=at(out+(row<nRows-1?droop:0),edge+lift*(.88+.20*rand),v1,.91);
   const color=timber[(Math.floor(rand*timber.length)+row%3)%timber.length];
   course([at(start,edge,v0,.72),at(start,edge,v1,.84),b,a],color);
   course([a,b,at(b[0]*side,edge,v1,.53),at(a[0]*side,edge,v0,.60)],color);
  }
  // The narrow dark exposed course beneath the individual cedar shakes
  // fills the seams without a second overlapping roof or another material.
  course([at(start,edge-.025,-end),at(start,edge-.025,end),at(start+across,edge-.025,end),at(start+across,edge-.025,-end)],'#493227');
 }
 return finish('narache-cedar-roof-shell');
}

export function loomAwningGeometry(THREE,length,depth,side){
 const {face,finish}=shell(THREE);
 const h=length/2,d=depth/2;
 const row=[-d,-.44,.32,d-.20,d];
 const at=(u,y,v,s=1)=>[u,y,v,s],widths=10;
 const fabric=['#48796f','#507d6f','#496c61'];
 const edge=['#92543a','#a46143','#9b593d'];
 const bands=['#caa469','#e0ba81','#d7af71'];
 const corner=(u,v,k,f)=>at(u, .11-.05*(u/h)**2+.046*Math.cos(k*1.6)+.02*f,v);
 for(let i=0;i<widths;i++){
  const a=-h+length*i/widths,b=-h+length*(i+1)/widths,mid=(a+b)/2;
  for(let j=0;j<row.length-1;j++){
   const z0=row[j],z1=row[j+1];
   face([corner(a,z0,i,0),corner(a,z1,i,1),corner(b,z1,i+1,1),corner(b,z0,i+1,0)],
    j===3?bands[(i+2+side)%3]:j===2?edge[(i+side+3)%3]:fabric[(i+j+3+side)%3]);
  }
  const za=corner(a,d,i,1),zb=corner(b,d,i+1,1);
  face([zb,za,at(a,-.08,d+.006),at(mid,-.28-(i%3)*.035,d+.05),at(b,-.08,d+.006)],
   edge[(i+3+side)%3]);
  const l=length/widths*.24;
  face([at(mid,.047,d+.025),at(mid-l,-.076,d+.036),at(mid,-.192,d+.053),at(mid+l,-.076,d+.036)],
    bands[(i+side+3)%3]);
 }
 return finish('narache-woven-porch-shell');
}

// Called once, before the stock surface painter and fade controller make
// material clones. The legacy shell, gameplay module and portal stay intact.
export function remasterHearthRoof(THREE,house){
 const cedar=house.roofPlanes[0].material.clone();
 cedar.color.set('#fff');cedar.vertexColors=true;
 cedar.map=house.floor.children[1].material.map;
 const retiredRoofMaterial=house.roofPlanes[0].material;
 for(const [i,panel] of house.roofPlanes.entries()){
  const {width,depth}=panel.geometry.parameters,side=i*2-1;
  for(const layer of [...panel.children]){
   if(layer.name!=='hearth-house-roof-hide-patches')continue;
   panel.remove(layer);layer.geometry.dispose();layer.material.dispose();
  }
  panel.geometry.dispose();panel.geometry=cedarRoofGeometry(THREE,width,depth,side);
  panel.material=cedar;panel.name='hearth-house-cedar-roof';
 }
 retiredRoofMaterial.dispose();
 const porch=house.roof.getObjectByName('hearth-house-ceremonial-porch');
 const panels=porch.children.filter(p=>p.name==='hearth-house-porch-hide-roof');
 const loom=panels[0].material.clone();
 loom.color.set('#fff');loom.vertexColors=true;
 for(const [i,panel] of panels.entries()){
  const {width,depth}=panel.geometry.parameters;
  const border=panel.getObjectByName('hearth-house-awning-red-edging');
  panel.remove(border);border.geometry.dispose(); // Red material is shared with the interior.
  panel.geometry.dispose();panel.geometry=loomAwningGeometry(THREE,width,depth,i*2-1);
  panel.material=loom;
 }
}
