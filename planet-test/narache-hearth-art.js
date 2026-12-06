// Original low-poly camp hearth. Two opaque meshes, no textures, particles,
// emissive pass or dynamic lights: all apparent heat is vertex pigment.
export function createNaracheHearth(THREE){
 const hearth=new THREE.Group(),tau=Math.PI*2;
 const p=[],n=[],c=[],indices=[],vertices=new Map(),color=new THREE.Color();
 const scratch=new THREE.Vector3(),normal=new THREE.Vector3();
 const ash=new THREE.Color('#342721'),stone=new THREE.Color('#9c8b73');
 const char=new THREE.Color('#211813'),bark=new THREE.Color('#684732');
 const grain=new THREE.Color('#aa7350'),warm=new THREE.Color('#c77739');
 const coal=new THREE.Color('#321a12'),glow=new THREE.Color('#f0772c');
 function add(primitive,shade){
  const g=primitive.index?primitive.toNonIndexed():primitive;
  const pos=g.attributes.position,norm=g.attributes.normal;
  for(let i=0;i<pos.count;i++){
   scratch.fromBufferAttribute(pos,i);normal.fromBufferAttribute(norm,i);
   shade(color,scratch,normal,i);
   const v=[scratch.x,scratch.y,scratch.z,normal.x,normal.y,normal.z,color.r,color.g,color.b];
   const key=v.map(value=>Math.round(value*1e5)).join(',');
   let index=vertices.get(key);
   if(index===undefined){
    index=p.length/3;vertices.set(key,index);
    p.push(...v.slice(0,3));n.push(...v.slice(3,6));c.push(...v.slice(6));
   }
   indices.push(index);
  }
  g.dispose();if(g!==primitive)primitive.dispose();
 }
 for(let i=0;i<10;i++){
  const a=i/10*tau+.07*Math.sin(i*17.1),r=1.03+.09*Math.sin(i*8.3);
  const x=Math.sin(a)*r,z=Math.cos(a)*r;
  const g=new THREE.IcosahedronGeometry(1,i%2&&i!==9?1:0);
  // Irregular worn stones, with warm inner faces and soot nearer the bed.
  g.scale(.34+.06*Math.sin(i*4.6),.26+.07*Math.sin(i*6.8),.32+.04*Math.cos(i*2.7));
  g.rotateY(a+.25*Math.sin(i));g.rotateZ(.18*Math.sin(i*2.4));
  g.translate(x,.22+.04*Math.cos(i*7),z);
  add(g,(out,v,nm)=>{
   const inside=Math.max(0,-(nm.x*x+nm.z*z));
   const variation=.30+.31*Math.max(0,nm.y)+.08*Math.sin(i*16.4+v.x*19+v.z*11);
   out.copy(ash).lerp(stone,variation).lerp(warm,Math.min(.33,inside*.43));
  });
 }
 for(let i=0;i<5;i++){
  const g=new THREE.CylinderGeometry(.13,.185,1.66+.10*Math.sin(i*7),8);
  const a=i*2.26,gx=.11*Math.cos(a),gz=.14*Math.sin(a);
  g.rotateZ(Math.PI/2+.11*Math.cos(i));g.rotateY(a);
  g.translate(gx,.23+i*.067,gz);
  add(g,(out,v,nm)=>{
   const end=Math.abs(nm.x*Math.cos(a)-nm.z*Math.sin(a))>.94;
   const radius=Math.min(1,Math.hypot(v.x,v.z));
   out.copy(char).lerp(end?grain:bark,(end?.45:.31)+radius*.31+.07*Math.sin(v.x*33+v.z*27+i));
   out.lerp(warm,(1-radius)*.28);
  });
 }
 for(let i=0;i<13;i++){
  const a=i*2.399963,r=.17+.57*Math.sqrt(i/13);
  const g=new THREE.IcosahedronGeometry(.15+.04*Math.sin(i*2),0);
  g.scale(1,.50,1);g.translate(Math.cos(a)*r,.16+.07*Math.cos(i*4),Math.sin(a)*r);
  add(g,(out,_v,nm)=>out.copy(coal).lerp(glow,Math.max(0,nm.y)*(.24+.53*(i%4)/3)));
 }
 // Cookware shares the opaque bed mesh. Replace six high-detail stones with
 // their coarser shapes to pay for the tripod and pot within the old triangle budget.
 const woodHoney=new THREE.Color('#a2794b'),woodDeep=new THREE.Color('#573421');
 const copper=new THREE.Color('#b86130'),copperLight=new THREE.Color('#e0a878');
 const soot=new THREE.Color('#503026'),linen=new THREE.Color('#c7a779');
 const pottery=new THREE.Color('#566f59');
 function rod(ax,ay,az,bx,by,bz,top,bottom,facets,shade){
  const axis=new THREE.Vector3(bx-ax,by-ay,bz-az);
  const g=new THREE.CylinderGeometry(top,bottom,axis.length(),facets,1,true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()));
  g.translate((ax+bx)/2,(ay+by)/2,(az+bz)/2);
  add(g,shade);
 }
 for(let i=0;i<3;i++){
  const a=.57+i*tau/3,r=1.38;
  rod(Math.cos(a)*r,-.08,Math.sin(a)*r,-.15*Math.cos(a),3.12,-.15*Math.sin(a),.067,.105,6,
   (out,v,nm)=>out.copy(woodDeep).lerp(woodHoney,.30+.23*Math.max(0,nm.y)+.11*Math.sin(v.y*18+i)));
 }
 const binding=new THREE.CylinderGeometry(.13,.17,.22,6,1,true);
 binding.translate(0,2.88,0);
 add(binding,(out,v,nm)=>out.copy(woodDeep).lerp(linen,.57+.17*Math.sin(v.y*129)+.13*Math.max(0,nm.y)));
 rod(0,2.84,0,0,2.43,0,.026,.026,4,(out)=>out.copy(soot));
 // An open copper pot with a rolled lip and a dark, inward-facing rim.
 const points=[[0,1.52],[.27,1.54],[.46,1.64],[.50,1.97],[.48,2.04],[.42,2.04],[.39,1.88],[0,1.84]];
 const pot=new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),10);
 add(pot,(out,v,nm)=>{
  if(Math.hypot(v.x,v.z)<.43&&v.y>1.82&&nm.y>.05&&v.y<2.025){out.copy(soot);return;}
  const rim=v.y>=2.03;
  out.copy(soot).lerp(rim?copperLight:copper,(rim?.93:.25+.58*Math.min(1,(v.y-1.51)/.52))+.06*Math.sin(v.x*8+v.z*11));
 });
 for(const sign of [-1,1]){
  rod(0,2.45,0,sign*.40,2.25,0,.024,.024,4,(out)=>out.copy(soot));
  rod(sign*.40,2.25,0,sign*.50,1.96,0,.024,.024,4,(out)=>out.copy(soot));
 }
 const crock=new THREE.LatheGeometry([[0,.01],[.24,.015],[.34,.20],[.29,.43],[.19,.47],[.16,.52],[0,.52]]
  .map(([r,y])=>new THREE.Vector2(r,y)),7);
 crock.translate(-.45,0,1.68);
 add(crock,(out,v,nm)=>out.copy(soot).lerp(v.y>.43?linen:pottery,.58+.28*Math.max(0,nm.y)));
 const staticGeometry=new THREE.BufferGeometry();
 for(const [name,data] of [['position',p],['normal',n],['color',c]]){
  staticGeometry.setAttribute(name,new THREE.Float32BufferAttribute(data,3));
 }
 staticGeometry.setIndex(indices);
 const bed=new THREE.Mesh(staticGeometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
 bed.name='narache-hearth-bed';hearth.add(bed);

 const fp=[],fc=[];
 const palette=['#f75922','#ff982e','#ffde78','#fff1ad'].map(hex=>new THREE.Color(hex));
 // Double-sided intersecting opaque flame tongues read from any camera yaw.
 // An asymmetrical swept silhouette is painted from gold core to ember edge.
 function tongue(angle,x,z,width,height,lean,base,core){
  const rows=[[0,.64,0],[.20,1,-.12],[.45,.78,.04],[.70,.47,.42],[.88,.21,.76],[1,0,1]];
  const put=(row,col)=>{
   const [f,w,bend]=rows[row],along=(col*width*w+lean*bend);
   fp.push(x+Math.cos(angle)*along,base+height*f,z+Math.sin(angle)*along);
   const inner=col===0;
   color.copy(inner?palette[core?3:2]:palette[0]);
   color.lerp(palette[1],(inner?.25:.46)*f);
   fc.push(color.r,color.g,color.b);
  };
  for(let j=0;j<rows.length-1;j++){
   for(let k=-1;k<1;k++){
    put(j,k);put(j,k+1);put(j+1,k);
    if(j<rows.length-2){put(j,k+1);put(j+1,k+1);put(j+1,k);}
   }
  }
 }
 tongue(.20,0,.03,.35,1.34,.27,.25,false);
 tongue(1.81,-.03,0,.32,1.20,-.26,.24,false);
 tongue(2.42,-.22,.19,.25,.83,.33,.23,false);
 tongue(1.12,.28,-.16,.19,.98,-.25,.25,false);
 tongue(.84,.05,.13,.21,.73,.11,.21,true);
 const flameGeometry=new THREE.BufferGeometry();
 flameGeometry.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));
 flameGeometry.setAttribute('color',new THREE.Float32BufferAttribute(fc,3));
 const flame=new THREE.Mesh(flameGeometry,new THREE.MeshBasicMaterial({
  vertexColors:true,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false
 }));
 flame.name='narache-hearth-flame';hearth.add(flame);
 return {hearth,flame};
}

export function paintNaracheHearthGround(x,z,pixel){
 const dx=x+6,dz=z-7;
 if(Math.abs(dx)>=2.8||Math.abs(dz)>=2.8)return pixel;
 const r=Math.hypot(dx,dz);
 const edge=2.15+.28*Math.sin(dx*3+dz*2)+.18*Math.cos(dx*4-dz*3);
 const w=Math.min(1,Math.max(0,(edge-r)/1.53));
 if(w===0)return pixel;
 const contact=w*w*(3-2*w);
 const hot=Math.max(0,1-r/1.26);
 return pixel.map((channel,i)=>i===3?channel:Math.round(channel*(1-contact*.81)+contact*[45+hot*32,35+hot*10,29][i]*.81));
}
