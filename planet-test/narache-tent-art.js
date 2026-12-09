// Narache's camp tents: one continuous hide shell and one opaque wood/trim
// batch, with an actual cloth opening, not a dark shape on top of the hide.
// No positions, playable space, nav radius or material maps are introduced.
const TAU=Math.PI*2;
function batch(THREE,name){
 const xyz=[],color=[],tex=[],idx=[],c=new THREE.Color();
 function face(points,tint='#fff'){
  const base=xyz.length/3;
  c.set(tint);
  for(const [x,y,z,u=0,v=0,light=1] of points){
   xyz.push(x,y,z);color.push(c.r*light,c.g*light,c.b*light);tex.push(u,v);
  }
  for(let i=1;i<points.length-1;i++)idx.push(base,base+i,base+i+1);
 }
 function finish(){
  const g=new THREE.BufferGeometry();g.name=name;
  for(const [key,data,n] of [['position',xyz,3],['color',color,3],['uv',tex,2]])
   g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  return g;
 }
 return {face,finish};
}
function lashPole(THREE,face,controls,color,section=4){
 const centers=controls.map(([x,y,z])=>new THREE.Vector3(x,y,z));
 const rings=controls.map(([, , ,width],index)=>{
  const p=centers[index];
  const d=centers[Math.min(index+1,centers.length-1)].clone()
   .sub(centers[Math.max(index-1,0)]).normalize();
  const u=new THREE.Vector3(Math.abs(d.x)>.92?0:1,0,Math.abs(d.x)>.92?1:0).cross(d).normalize();
  const v=d.clone().cross(u).normalize();
  return Array.from({length:section},(_,i)=>{
   const a=(i+.5)*TAU/section,light=[.76,1.05,.88,1.14][i%4];
   const q=p.clone().addScaledVector(u,width*Math.cos(a)).addScaledVector(v,width*Math.sin(a));
   return [...q.toArray(),0,0,light];
  });
 });
 for(let q=0;q<rings.length-1;q++)for(let i=0;i<section;i++){
  const a=rings[q],b=rings[q+1],j=(i+1)%section;
  face([a[i],a[j],b[j],b[i]],color);
 }
 face(rings.at(-1),color);face(rings[0].toReversed(),color);
}

export function createNaracheTent(THREE,r,oldHideMap,variant=0){
 if(!Number.isFinite(r)||r<=0)throw new RangeError('Positive Narache tent radius required');
 const cloth=batch(THREE,'narache-tailored-hide');
 const trim=batch(THREE,'narache-timber-and-bindings');
 const index=((variant%4)+4)%4;
 const binding=['#557b71','#a86647','#4e7265','#a37d52'][index];
 const hide=['#ead8b4','#e6ceaa','#e5ddbe','#daceab'][index];
 // Panel boundaries converge only at the peak. The first five rows never
 // cross the entrance gap. The next ring closes it at the pointed lintel.
 const rings=[
  [.08,.986,.32], [.18,1,.29], [.40,.817,.27],
  [.63,.624,.235], [.81,.478,.132], [.93,.398,0],
  [1.12,.260,0], [1.34,.101,0]
 ];
 const segments=14;
 const nodes=rings.map(([height,radius,half],row)=>{
  const ring=[];
  for(let k=0;k<=segments;k++){
   const unroll=k/segments;
   const a=half+(TAU-half*2)*unroll;
   const fold=row===1?0:.018*Math.sin(k*2.7+.3*row)*Math.sin(Math.PI*unroll);
   const rr=radius+fold;
   const h=height+(row===1?.021: .013)*Math.sin(k*2.1)*Math.sin(Math.PI*unroll);
   ring.push([r*Math.sin(a)*rr,r*h,r*Math.cos(a)*rr,a/TAU,
    height/1.49,.77+.15*(.5+.5*Math.sin(k*2.1+row*.43))+(k%2?.07:0)]);
  }
  return ring;
 });
 for(let row=0;row<nodes.length-1;row++)for(let j=0;j<segments;j++){
  const a=nodes[row],b=nodes[row+1];
  cloth.face([a[j],a[j+1],b[j+1],b[j]],row===0?'#ab8b62':hide);
 }
 const top=[0,r*1.48,0];
 for(let j=0;j<segments;j++){
  const last=nodes.at(-1),v=(last[j][3]+last[j+1][3])/2;
  cloth.face([last[j],last[j+1],[...top,v,.996,.90]],hide);
 }
 // A recessed, shallow vestibule has real side walls and a mat, but does not
 // add an indoor area. Old footprint navigation still governs all four tents.
 const pocket=[
  [-.266,.075,.692],[-.215,.39,.61],[-.117,.66,.486],[0,.91,.36],
  [.117,.66,.486],[.215,.39,.61],[.266,.075,.692]
 ].map(p=>p.map(x=>x*r));
  const seam=[0,.075*r,.700*r],cap=pocket[3];
 for(const [points,tint] of [[pocket.slice(0,4),'#584936'],[pocket.slice(3),'#493e30']]){
  trim.face([...points.map((p,i)=>[...p,0,0,.73+Math.abs(i-1)*.07]),[...seam,0,0,.99]],tint);
 }
 // The little inner stitch catches light, without making the recess flat.
 trim.face([[seam[0]-.008*r,seam[1],seam[2]+.004*r],
  [cap[0]-.006*r,cap[1]-.041*r,cap[2]+.017*r],
  [cap[0]+.006*r,cap[1]-.041*r,cap[2]+.017*r],
  [seam[0]+.008*r,seam[1],seam[2]+.004*r]],'#68523b');
 const left=nodes.slice(0,6).map(a=>a[0]),right=nodes.slice(0,6).map(a=>a.at(-1));
 for(const [edge,sign] of [[left,1],[right,-1]]){
  const inner=edge.map(([x,y,z],i)=>[
   x*.86-sign*.020*r,y-(i===0?0:.010*r),z-(.066+.023*Math.sin(i*.7))*r,0,0,.76+.07*i
  ]);
  for(let j=0;j<edge.length-1;j++){
   const lip=edge[j],upper=edge[j+1],a=inner[j],b=inner[j+1];
   trim.face([[...lip.slice(0,3),0,0,.92],a,b,[...upper.slice(0,3),0,0,1.03]],binding);
   const valleyA=[a[0]*.85,a[1],a[2]-.16*r,0,0,.61];
   const valleyB=[b[0]*.85,b[1],b[2]-.12*r,0,0,.76];
   trim.face([a,valleyA,valleyB,b],'#805d44');
  }
  // One flap folds back toward the tie instead of lying across the hole.
  const [x,y,z]=edge[1],top=inner[3];
  trim.face([[x+sign*.018*r,y-.028*r,z+.012*r,0,0,1.03],
   [x+sign*.096*r,y-.050*r,z-.050*r,0,0,.69],
   [top[0]+sign*.034*r,top[1]+.016*r,top[2]+.054*r,0,0,.98]],binding);
 }
 const join=left.at(-1),deck=.76*r;
 trim.face([[-.30*r,.079*r,.962*r],[-.252*r,.067*r,deck],[.252*r,.067*r,deck],[.30*r,.079*r,.962*r]],'#947652');
 // Five curved timber legs, two of them framing the doorway.
 // Keep the decorative poles at or inside the old 1.58r height.
 const foot=(a,f,y)=>[Math.sin(a)*r*f,r*y,Math.cos(a)*r*f];
 for(const a of [-.40,.41,2.13,3.54,4.87]){
  // The rods follow the actual cut rings all the way down. They do
  // not vanish inside a billow only to jut out again near the ground.
  const path=[
   [...foot(a,1.005,.049),.024*r],
   [...foot(a,1.015,.181),.023*r],
   [...foot(a,.842,.402),.020*r],
   [...foot(a,.511,.814),.018*r],
   [...foot(a,.084,1.435),.014*r],
   [...foot(a,.049,1.575),.0085*r]
  ];
  const wood=a>2.6?'#805431':'#69472f';
  lashPole(THREE,trim.face,path,wood,3);
 }
 const tieA=[-.14*r,.73*r,.557*r],tieB=[.14*r,.76*r,.56*r];
 lashPole(THREE,trim.face,[[...tieA,.0225*r],[...tieB,.0212*r]],'#a17a4f',5);
 lashPole(THREE,trim.face,[[-.10*r,1.408*r,.055*r,.024*r],[.097*r,1.424*r,.063*r,.0218*r]],
  '#c7a77a',5);
 // Short tabs give the rolled front hide a coloured hem matching the porch.
 const lipY=join[1]-.010*r,lipZ=join[2]+.025*r;
 trim.face([[-.106*r,lipY,lipZ],[.102*r,lipY-.012*r,lipZ],
  [.135*r,lipY-.133*r,lipZ+.12*r],[-.158*r,lipY-.146*r,lipZ+.12*r]],binding);
 trim.face([[-.158*r,lipY-.146*r,lipZ+.12*r],[.135*r,lipY-.133*r,lipZ+.12*r],
  [.121*r,lipY-.158*r,lipZ+.124*r],[-.139*r,lipY-.168*r,lipZ+.126*r]],'#be9568');

 const canvas=new THREE.Mesh(cloth.finish(),new THREE.MeshStandardMaterial({
  map:oldHideMap,vertexColors:true,roughness:.98,side:THREE.DoubleSide
 }));
 canvas.name='camp-tent-canopy';canvas.receiveShadow=true;
 const frame=new THREE.Mesh(trim.finish(),new THREE.MeshStandardMaterial({
  vertexColors:true,roughness:1,side:THREE.DoubleSide
 }));
 frame.name='narache-tent-trim';frame.receiveShadow=true;
 return {canvas,frame};
}
