// Tileable value noise. A single small mipmapped texture serves sky, earth and water.
export function weatherPixels(size=256){
 let seed=93171;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const data=new Uint8Array(size*size*4);
 const smooth=x=>x*x*(3-2*x);
 const mix=(a,b,t)=>a+(b-a)*t;
 const layers=[4,8,16,32,64,128].map(n=>{
  const grid=Float32Array.from({length:n*n},random);
  const at=(x,y)=>grid[(x%n)+(y%n)*n];
  return (u,v)=>{
   const x=Math.floor(u*n),y=Math.floor(v*n),s=smooth(u*n-x);
   return mix(mix(at(x,y),at(x+1,y),s),mix(at(x,y+1),at(x+1,y+1),s),smooth(v*n-y));
  };
 });
 for(let i=0;i<size*size;i++){
  const u=i%size/size,v=Math.floor(i/size)/size;
  let sum=0;
  for(let k=0;k<6;k++)sum+=layers[k](u,v)*[.39,.26,.16,.10,.06,.03][k];
  data[i*4]=255*sum;
  data[i*4+1]=255*layers[2](u,v);
  data[i*4+2]=255*random();
  data[i*4+3]=255;
 }
 return data;
}

export function createDaySky(T,scene){
 const texture=new T.DataTexture(weatherPixels(),256,256);
 texture.wrapS=texture.wrapT=T.RepeatWrapping;
 texture.magFilter=T.LinearFilter;
 texture.minFilter=T.LinearMipmapLinearFilter;
 texture.generateMipmaps=true;
 texture.needsUpdate=true;
 const uniforms={feet:{value:new T.Vector3()},weather:{value:texture},clockTime:{value:0},zenith:{value:new T.Vector3()},
  sunlight:{value:new T.Vector3()},horizon:{value:new T.Color()}};
 const material=new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,toneMapped:false,
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;
   }`,
  fragmentShader:`
   varying vec3 ray;
   uniform sampler2D weather;
   uniform float clockTime;
   uniform vec3 zenith,sunlight,horizon;
   void main(){
    vec3 d=normalize(ray);
    float h=max(dot(d,zenith),0.);
    float s=max(dot(d,sunlight),0.);
    vec3 col=mix(horizon,vec3(.063,.29,.58),1.-exp(-4.2*h));
    vec3 p=d/(h+.16);
    vec2 uv=vec2(p.x+.36*p.z,p.y-.73*p.z)*.19+clockTime*vec2(.0016,.00039);
    float vapor=texture2D(weather,uv).r+.13*texture2D(weather,uv*3.1).r;
    float cover=smoothstep(.53,.69,vapor)*smoothstep(.005,.15,h);
    float edge=texture2D(weather,uv+.012).r;
    vec3 cloud=mix(vec3(.47,.62,.75),vec3(1.,.945,.81),smoothstep(.4,.69,vapor+.5*(vapor-edge-.065)));
    col=mix(col,cloud,cover*.91);
    col+=vec3(1.,.69,.31)*(.29*pow(s,9.)+.52*pow(s,180.)+1.6*smoothstep(.99965,.99985,s));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 });
 const sky=new T.Mesh(new T.SphereGeometry(1,32,16),material);
 sky.name='Narache cloud sky';
 sky.frustumCulled=false;
 sky.renderOrder=999;
 scene.add(sky);
 return {uniforms,update(camera,up,sun,fog,t,active){
  sky.visible=active;
  if(!active)return;
  sky.position.copy(camera.position);
  uniforms.zenith.value.copy(up);
  uniforms.sunlight.value.subVectors(sun.position,sun.target.position).normalize();
  uniforms.horizon.value.copy(fog.color);
  uniforms.clockTime.value=t;
 }};
}

// Extend the lit materials so fog, shadow maps and tone mapping still use Three's pipeline.
function surface(material,key,uniforms,fragment,vertex=''){
 const previous=material.onBeforeCompile;
 const originalKey=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>originalKey+'-golden-'+key;
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  Object.assign(shader.uniforms,uniforms);
  const defs='uniform sampler2D weather; uniform float clockTime; uniform vec3 feet; varying vec2 fieldUV; varying vec3 surfacePoint;\n';
  shader.vertexShader=defs+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nfieldUV=uv; surfacePoint=position;\n'+vertex);
  shader.fragmentShader=defs+shader.fragmentShader.replace('#include <opaque_fragment>',fragment+'\n#include <opaque_fragment>');
 };
 material.needsUpdate=true;
}

export function paintValley(patch,lake,grass,uniforms){
 surface(patch.material,'earth',uniforms,`
  vec2 metres=fieldUV*190.;
  float contact=distance(surfacePoint,feet);
  outgoingLight*=.45+.55*smoothstep(.04,.77,contact);
  vec3 grit=texture2D(weather,metres*.092).rgb;
  float shade=texture2D(weather,metres*.018+clockTime*vec2(.002,.0008)).r;
  float trail=smoothstep(.84,1.21,diffuseColor.r/max(.001,diffuseColor.g));
  vec2 cell=metres*3.7;
  vec3 chip=texture2D(weather,(floor(cell)+.5)/256.).rgb;
  vec2 stone=fract(cell)-.5+(chip.gb-.5)*.48;
  float edge=length(stone*vec2(1.,1.65));
  float pebble=(1.-smoothstep(.10,.18,edge))*smoothstep(.53,.71,chip.g);
  outgoingLight*=1.+pebble*(.24-4.1*stone.y)*trail*(1.-smoothstep(8.,26.,length(vViewPosition)));
  vec3 sunPatch=mix(vec3(.57,.72,.83),vec3(1.16,1.08,.96),smoothstep(.32,.65,shade));
  vec3 pigment=mix(vec3(.81,1.03,.86),vec3(1.18,.98,.85),trail);
  float tooth=dot(grit-.5,vec3(.39,.17,.26));
  outgoingLight*=mix(vec3(1.),sunPatch*pigment*(1.+tooth),1.-smoothstep(48.,86.,length(metres-95.)));
 `);
 surface(lake.material,'water',uniforms,`
  vec2 p=fieldUV-.5;
  float bank=smoothstep(.30,.5,length(p));
  vec2 a=texture2D(weather,fieldUV*vec2(2.,6.)+clockTime*vec2(.017,-.032)).rg;
  vec2 b=texture2D(weather,fieldUV.yx*vec2(8.,3.)+clockTime*vec2(.038,.013)+a*.045).rg;
  float wave=a.x*.56+b.x*.44;
  float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  vec3 pool=mix(vec3(.008,.139,.174),vec3(.083,.44,.38),bank);
  outgoingLight=mix(outgoingLight,pool,.53)*(.57+.86*wave);
  outgoingLight=mix(outgoingLight,vec3(.51,.76,.88),clamp(.15+rim+.36*(wave-.5),0.,.91));
  outgoingLight+=vec3(1.,.88,.59)*smoothstep(.65,.78,wave)*1.6;
  outgoingLight+=vec3(.27,.44,.39)*smoothstep(.945,.99,length(p)*2.+.042*(b.g-.5));
 `);
 if(grass)surface(grass.material,'grass',uniforms,'',`
  vec3 root=instanceMatrix[3].xyz;
  float breeze=sin(dot(root,vec3(.51,.14,.24))+clockTime*1.72);
  transformed.x+=position.y*position.y*(.18*breeze+.09*sin(clockTime*3.1+root.z));
 `);
}

export function lightHero(root){
 const materials=new Set();
 root.traverse(node=>{
  if(node.isMesh)for(const m of [node.material].flat())
   if(m?.isMeshStandardMaterial&&!m.transparent)materials.add(m);
 });
 for(const m of materials){
  const before=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-hero-rim';
  m.onBeforeCompile=function(shader,renderer){
   before.call(this,shader,renderer);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float velvet=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    outgoingLight+=.55*velvet*mix(vec3(.045,.09,.13),vec3(.47,.27,.09),smoothstep(-.4,.7,normal.y-.45*normal.x));
    #include <opaque_fragment>`);
  };
  m.needsUpdate=true;
 }
}

// Shared instanced batches keep their original count, transforms and collision hulls.
export function canopyWind(scene,uniforms){
 const touched=new Set();
 scene.traverse(mesh=>{
  if(!mesh.isInstancedMesh||!/^forest-(pine-|oak-|crown-|ferns|hanging-moss)/.test(mesh.name))return;
  if(touched.has(mesh.material)||!mesh.material.isMeshStandardMaterial)return;
  touched.add(mesh.material);
  surface(mesh.material,'canopy',uniforms,`
   float foliage=texture2D(weather,fieldUV).r;
   float scatter=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
   outgoingLight*=mix(vec3(.58,.73,.85),vec3(1.33,1.22,.84),smoothstep(.26,.72,foliage));
   outgoingLight+=diffuseColor.rgb*vec3(.75,.59,.19)*scatter*max(normal.y+.25,0.);
  `,`
   vec3 basePoint=instanceMatrix[3].xyz;
   vec3 branch=(instanceMatrix*vec4(position,1.)).xyz;
   fieldUV=vec2(branch.x+.39*branch.z,branch.y-.67*branch.z)*.125;
   float gust=dot(basePoint,vec3(.13,.04,.18))+clockTime*1.27;
   transformed.x+=.018*sin(gust+position.y)*clamp(position.y+.44,0.,1.);
   transformed.z+=.009*cos(gust*1.42+position.x);
  `);
 });
}

// One low-poly batch of grass and seed heads for the open ground by the trails.
export function meadowFringe(T,scene,{getRadius,toNormal,heightAt,accept,uniforms}){
 let seed=444;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const points=[],positions=[],colors=[];
 const face=(a,b,c,base,tip)=>{
  positions.push(...a,...b,...c);
  colors.push(...base,...base,...tip);
 };
 for(let i=0;i<10;i++){
  const angle=i*2.4,x=Math.cos(angle),z=Math.sin(angle),r=random()*.32;
  const h=.19+.28*random(),w=.022+random()*.026;
  const left=[x*r-w*z,0,z*r+w*x],right=[x*r+w*z,0,z*r-w*x];
  const end=[x*(r+.18),h,z*(r+.18)];
  face(left,right,end,[.023,.059,.013],[.43,.57,.102]);
  if(i<2){
   const [u,v,t]=end;
   face([u-.031,v-.04,t],[u+.031,v-.04,t],[u+.07*x,v+.07,t+.07*z],
    [.65,.44,.092],[1.,.88,.43]);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 for(let i=0;i<9000&&points.length<3450;i++){
  const x=random()*66-33,z=random()*66-33;
  const patch=Math.sin(.77*x+.2*z)*Math.cos(.54*z)+Math.sin(1.7*z-.63*x)*.4;
  if(patch<-.47||!accept(x,z))continue;
  points.push({x,z,scale:.56+random()*.53+patch*.22,yaw:random()*6.28,tint:random()});
 }
 const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),points.length);
 mesh.name='Narache seed heads';
 scene.add(mesh);
 const dummy=new T.Object3D(),up=new T.Vector3(0,1,0),color=new T.Color();
 function rebuild(){
  const radius=getRadius();
  points.forEach(({x,z,scale,yaw,tint},i)=>{
   const n=toNormal(x,z,radius);
   dummy.position.copy(n).multiplyScalar(radius+heightAt(n)+.078);
   dummy.quaternion.setFromUnitVectors(up,n);
   dummy.rotateY(yaw);
   dummy.scale.setScalar(scale);
   dummy.updateMatrix();
   mesh.setMatrixAt(i,dummy.matrix);
   mesh.setColorAt(i,color.setRGB(.52+.43*tint,.68+.23*tint,.65));
  });
  mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingSphere();
 }
 rebuild();
 surface(mesh.material,'seedheads',uniforms,'',`
  vec3 tuft=instanceMatrix[3].xyz;
  transformed.x+=position.y*position.y*.29*sin(clockTime*1.72+dot(tuft,vec3(.51,.14,.24)));
 `);
 return {rebuild,setDetail(detail){
  mesh.visible=detail>.3;
  mesh.count=Math.floor(points.length*(detail>.9?1:.72));
 }};
}
