// Copper Arrow's felt mantle, clasp and map roll. Bake everything into the
// existing jacket draw (and shadow) in chest space; never alter shared rig data.
const TAU=2*Math.PI;
const NAMES={base:'flint-jacket-and-cross-body-sash',dressed:'copper-arrow-outfit'};
const cached=new WeakMap();
export function dressCopperArrow(THREE,actor){
 const jacket=actor.chest.getObjectByName(NAMES.base);
 if(!jacket?.geometry.attributes.clothCoord)return null;
 const source=jacket.geometry;
 let outfit=cached.get(source);
 if(!outfit){
  const pos=[],nor=[],col=[],indices=[],uv=[],sideUV=[],weights=[],clothUV=[];
  const vec=v=>new THREE.Vector3(...v);
  const color=id=>new THREE.Color(id);
  const ink=color(0xc9c5b7),olive=color(0xf6edda),seam=color(0xffe6bd);
  const felt=color(0xac573d),feltDark=color(0x743c30),edge=color(0xc89361);
  const leather=color(0x694837),strap=color(0x805b3c),copper=color(0xd99558);
  const parchment=color(0xe4c995);
  const add=(p,n,c,k=-1)=>{
   pos.push(...p.toArray());nor.push(...n.toArray());col.push(c.r,c.g,c.b);
   for(const [name,out] of [['uv',uv],['sideProjection',sideUV],['projectionWeights',weights],['clothCoord',clothUV]]){
    const attr=source.attributes[name];
    out.push(k<0?(name==='projectionWeights'?-1:0):attr.getX(k),k<0?0:attr.getY(k));
   }
  };
  function tri(a,b,c,tone){
   const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
   if(n.lengthSq()<.5)return;
   const offset=pos.length/3;
   for(const p of [a,b,c])add(p,n,tone);
   indices.push(offset,offset+1,offset+2);
  }
  function quad(a,b,c,d,tone){tri(a,b,c,tone);tri(a,c,d,tone);}
  const {position,normal,clothCoord}=source.attributes;
  for(let k=0;k<position.count;k++){
   const u=clothCoord.getX(k),v=clothCoord.getY(k),a=u*TAU;
   const folds=.48+.22*Math.sin(5*a+v*12)+.13*Math.sin(11*a-v*8);
   const c=ink.clone().lerp(olive,folds);
   const hem=Math.min(Math.abs(v-.91+.018*Math.sin(a)),Math.abs(v-.98));
   const dart=Math.abs(Math.abs(u-.5)-(.12+.09*v));
   if(hem<.034||dart<.03)c.lerp(seam,hem<.034?.42:.24);
   // Front and rear straps trace a continuous path over the same shoulder.
   const cross=v-(.48-.39*Math.sin(a)+.045*Math.cos(a));
   if(Math.abs(cross)<.075&&Math.cos(a)<-.3)c.lerp(strap,Math.abs(cross)>.044?.16:.23);
   add(new THREE.Vector3().fromBufferAttribute(position,k),new THREE.Vector3().fromBufferAttribute(normal,k),c,k);
  }
  indices.push(...source.index.array);
  let stride=2;
  while(stride<clothCoord.count&&clothCoord.getX(stride)>clothCoord.getX(stride-1))stride++;
  const rows=position.count/stride;
  function fit(u,v,lift){
   const angle=u*TAU;
   const x=u*(stride-1),i=Math.min(stride-2,Math.floor(x)),t=x-i;
   let j=0;
   while(j<rows-2&&clothCoord.getY((j+1)*stride)<v)j++;
   const y0=clothCoord.getY(j*stride),y1=clothCoord.getY((j+1)*stride);
   const f=Math.max(0,Math.min(1,(v-y0)/(y1-y0)));
   const at=k=>new THREE.Vector3().fromBufferAttribute(position,k);
   const k=j*stride+i;
   return at(k).lerp(at(k+1),t).lerp(at(k+stride).lerp(at(k+stride+1),t),f)
    .add(vec([Math.sin(angle)*lift,0,Math.cos(angle)*lift]));
  }
  // Wrap the cloth around one shoulder, tapering to short points at the
  // front and back. Bias the fold lift outward so edges clear the old vest.
  const width=14;
  function cloth(u,t,lift=0){
   const side=Math.sin(Math.PI*u),a=.027+u*.415;
   const top=.022+.019*Math.sin(u*TAU),bottom=.19+.245*side+.042*Math.sin(2.5*TAU*u);
   return fit(a,top+(bottom-top)*t,.030+side*.027*t+.011*Math.sin(u*TAU*3)*t+lift);
  }
  const rings=[0,.18,.45,.72,.92,1];
  for(let i=0;i<width;i++)for(let j=0;j<rings.length-1;j++){
   const a=i/width,b=(i+1)/width,lo=rings[j],hi=rings[j+1];
   const tone=j===4?edge:feltDark.clone().lerp(felt,.60+.27*Math.sin((i+.5)*.8)+.065*j);
   quad(cloth(a,lo),cloth(a,hi),cloth(b,hi),cloth(b,lo),tone);
   if(j===4)quad(cloth(a,hi),cloth(a,hi,-.022),cloth(b,hi,-.022),cloth(b,hi),feltDark);
  }
  // Sewn stitches along the hem: broad enough to read without a texture.
  for(let i=1;i<width-1;i+=2){
   const u=i/width,v=u+.031;
   quad(cloth(u,.945,.004),cloth(u,.985,.004),cloth(v,.985,.004),cloth(v,.945,.004),parchment);
  }
  // Small beveled solids are baked with the cloth; their primitive materials
  // are not created. Preserve real hard edges on the leather caps and metal.
  function shape(geo,center,axis,c){
   const p=geo.attributes.position,n=geo.attributes.normal,index=geo.index;
   const quaternion=new THREE.Quaternion().setFromUnitVectors(vec([0,1,0]),vec(axis).normalize());
   const origin=vec(center);
   const offset=pos.length/3;
   for(let k=0;k<p.count;k++){
    add(new THREE.Vector3().fromBufferAttribute(p,k).applyQuaternion(quaternion).add(origin),
     new THREE.Vector3().fromBufferAttribute(n,k).applyQuaternion(quaternion),c);
   }
   for(let i=0;i<(index?.count??p.count);i++)indices.push(offset+(index?index.array[i]:i));
   geo.dispose();
  }
  const clasp=cloth(.10,.66,.022);
  shape(new THREE.CylinderGeometry(.091,.081,.028,8),clasp.toArray(),[.22,0,1],leather);
  // Hammered arrow silhouette on the copper pin (separate head and shaft,
  // both in the same mesh; not part of gameplay equipment).
  const claspPoint=(x,y)=>clasp.clone().add(vec([x,y,.021-.22*x]));
  const tip=claspPoint(.065,.046),a=claspPoint(.005,.040),b=claspPoint(.039,-.013);
  tri(a,b,tip,copper);
  quad(claspPoint(-.070,-.039),claspPoint(-.056,-.056),claspPoint(.038,.018),claspPoint(.023,.037),copper);
  // A diagonal cylindrical map case across the back: bound leather caps,
  // a narrow exposed edge of rolled paper and two harness loops.
  const axis=[.52,.854,0];
  const roll=(offset,length,top,bottom,tone)=>shape(new THREE.CylinderGeometry(top,bottom,length,10),
   [-.035+axis[0]*offset,.48+axis[1]*offset,-.359],axis,tone);
  roll(0,.69,.083,.090,leather);
  roll(-.325,.075,.097,.097,strap);
  roll(-.165,.046,.094,.094,copper);
  roll(.194,.041,.092,.092,copper);
  roll(.345,.08,.096,.096,strap);
  roll(.386,.03,.063,.071,parchment);
  // Leather harness tabs continue into the coat, so the case never floats.
  for(const off of [-.165,.194]){
   shape(new THREE.BoxGeometry(.115,.046,.135),
    [-.035+axis[0]*off,.48+axis[1]*off,-.307],axis,strap);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('sideProjection',new THREE.Float32BufferAttribute(sideUV,2));
  geometry.setAttribute('projectionWeights',new THREE.Float32BufferAttribute(weights,2));
  geometry.setAttribute('clothCoord',new THREE.Float32BufferAttribute(clothUV,2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  geometry.userData.actorShared=true;
  // Keep the original painted seams and leather grain on the base jacket.
  // Gear triangles carry a distinct mask and use baked colors only; both
  // layers share the one draw and the atlas already used by the actor.
  const baseMaterial=jacket.material;
  const material=baseMaterial.clone();
  material.vertexColors=true;
  material.onBeforeCompile=(shader,renderer)=>{
   baseMaterial.onBeforeCompile(shader,renderer);
   const from='vec3 fwFront=texture2D(map,vMapUv).rgb;';
   const to='diffuseColor.rgb*=fwColor;';
   shader.fragmentShader=shader.fragmentShader
    .replace(from,`vec3 fwColor=vec3(1.0); if(vFlintWeights.x>=0.0){
    ${from}`)
    .replace('vec3 fwColor=mix(fwBase,fwFront,vFlintWeights.x);','fwColor=mix(fwBase,fwFront,vFlintWeights.x);')
    .replace(to,`}
    ${to}`)
    .replace('totalEmissiveRadiance*=fwColor;',
     'totalEmissiveRadiance*=vFlintWeights.x>=0.0?fwColor:vec3(0.0);');
  };
  material.customProgramCacheKey=()=>baseMaterial.customProgramCacheKey()+'-copper-arrow';

  material.userData.actorShared=true;
  outfit={geometry,material};
  cached.set(source,outfit);
 }
 jacket.geometry=outfit.geometry;
 jacket.material=outfit.material;
 jacket.name=NAMES.dressed;
 return jacket;
}
