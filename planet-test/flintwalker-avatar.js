// Original Flintwalker model reconstructed from front/profile concept art.
// The meshes have real depth and move on NGW joints. Projection weights and
// UVs are attached to the vertices, so the appearance follows animation.
const SCALE=.0032, ORIGIN_X=482, ORIGIN_Y=927, PROFILE_X=1055;
const Y=y=>(ORIGIN_Y-y)*SCALE;
const X=x=>(x-ORIGIN_X)*SCALE;
const Z=x=>(PROFILE_X-x)*SCALE;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const modelCache=new WeakMap();
export function createFlintwalker(THREE,scene,{player=false,remotePlayer=false,npcStyle='scout',costume}={}){
 let cache=modelCache.get(THREE);
 if(!cache){
  const source=typeof document==='undefined'||!document.createElementNS?new THREE.Texture():new THREE.TextureLoader().load(
   new URL('./assets/characters/flintwalker-views.webp',import.meta.url).href);
  source.colorSpace=THREE.SRGBColorSpace;source.anisotropy=4;
  source.name='Flintwalker color atlas';source.userData.actorShared=true;
  cache={source,geometry:new Map()};modelCache.set(THREE,cache);
 }
 const {source}=cache,detail=player&&!remotePlayer;
 const palette=({
  mentor:{cloth:0xf0baa0,hair:0xe5ddd7},
  vendor:{cloth:0xd9c38b,hair:0xcfb099},
  herbalist:{cloth:0xb9dda0,hair:0xc2b599},
  fisher:{cloth:0xaad7c0,hair:0xcbccc0}
 })[costume==='quiet-reed'?'fisher':npcStyle];

 const root=new THREE.Group();root.name='flintwalker';scene.add(root);
 const joint=(p,n,x=0,y=0,z=0)=>{const j=new THREE.Group();j.name='flint-'+n;j.position.set(x,y,z);p.add(j);return j;};
 const photoMaterials=new Map();
 function material(fallback,sideStrength,tint){
  const key=fallback+':'+sideStrength+':'+tint;
  if(photoMaterials.has(key))return photoMaterials.get(key);
  const c=new THREE.Color(fallback);
  const m=new THREE.MeshStandardMaterial({map:source,color:tint,roughness:.92,emissive:tint,emissiveIntensity:.13});
  m.onBeforeCompile=shader=>{
   shader.uniforms.flintBack={value:c};shader.uniforms.flintSideAmount={value:sideStrength};
   shader.vertexShader='attribute vec2 sideProjection; attribute vec2 projectionWeights; varying vec2 vFlintSide; varying vec2 vFlintWeights;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvFlintSide=sideProjection;vFlintWeights=projectionWeights;');
   shader.fragmentShader='varying vec2 vFlintSide; varying vec2 vFlintWeights; uniform vec3 flintBack; uniform float flintSideAmount;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 fwFront=texture2D(map,vMapUv).rgb;
    vec3 fwSide=texture2D(map,vFlintSide).rgb;
    vec3 fwBase=mix(flintBack,fwSide,flintSideAmount*vFlintWeights.y);
    vec3 fwColor=mix(fwBase,fwFront,vFlintWeights.x);
    diffuseColor.rgb*=fwColor;
   `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=fwColor;');
  };
  m.customProgramCacheKey=()=> 'flint-concept-projection-v1';
  photoMaterials.set(key,m);return m;
 }
 // Rows: source image y, left/right in the front image, front/rear in the
 // profile image. Closed cross-sections reconstruct actual depth for the head
 // and each limb. The front and side views are sampled separately.
 root.updateMatrixWorld(true);
 function volume(p,name,rows,fallback,sideStrength,{sides=32,h=3,power=.84}={}){
  const tint=palette?.[name==='head'?'hair':'cloth'];
  const mat=material(fallback,sideStrength,
   /jacket|sash|trouser|hips/.test(name)||name==='head'?tint??0xffffff:0xffffff);
  const draw=geo=>{
   const mesh=new THREE.Mesh(geo,mat);mesh.name='flint-'+name;mesh.castShadow=mesh.receiveShadow=true;p.add(mesh);
   return mesh;
  };
  if(!detail){sides=Math.max(8,Math.round(sides*.48));h=Math.max(1,Math.floor(h*.55));}
  const cacheKey=name+':'+detail;
  if(cache.geometry.has(cacheKey))return draw(cache.geometry.get(cacheKey));
  p.updateWorldMatrix(true,false);
  const jointWorld=p.getWorldPosition(new THREE.Vector3());
  const ring=[];
  for(let i=0;i<rows.length-1;i++)for(let k=0;k<h;k++){
   const t=k/h;
   ring.push(rows[i].map((v,j)=>{
    const next=rows[i+1][j],a=rows[Math.max(0,i-1)][j],b=rows[Math.min(rows.length-1,i+2)][j];
    if(j===0)return v+(next-v)*t;
    const m=(next-a)*.40,n=(b-v)*.40,t2=t*t,t3=t2*t;
    const smoothed=(2*t3-3*t2+1)*v+(t3-2*t2+t)*m+(-2*t3+3*t2)*next+(t3-t2)*n;
    return clamp(smoothed,Math.min(v,next)-4,Math.max(v,next)+4);
   }));
  }
  ring.push(rows.at(-1));
  const pos=[],uv=[],sideUV=[],weights=[],indices=[];
  for(let q=0;q<ring.length;q++){
   const [y,l,r,f,b]=ring[q];
   for(let j=0;j<=sides;j++){
    const a=2*Math.PI*j/sides,s=Math.sin(a),c=Math.cos(a);
    const sx=(l+r)/2+(r-l)/2*Math.sign(s)*Math.abs(s)**power;
    const px=(f+b)/2-(b-f)/2*Math.sign(c)*Math.abs(c)**power;
    pos.push(X(sx)-jointWorld.x,Y(y)-jointWorld.y,Z(px)-jointWorld.z);
    const lo=l+(r-l)*.11,hi=r-(r-l)*.11,fl=f+(b-f)*.12,bh=b-(b-f)*.12;
    uv.push(clamp(sx,lo,hi)/1536,1-clamp(y,14,980)/1024);
    sideUV.push(clamp(px,fl,bh)/1536,1-clamp(y,14,980)/1024);
    const soft=(n)=>{n=clamp(n,0,1);return n*n*(3-2*n);};
    weights.push(soft((c+.12)/.77),soft((Math.abs(s)-.12)/.68)*(c<0?soft((c+.94)/.52):1));
    if(q<ring.length-1&&j<sides){
     const u=q*(sides+1)+j,v=u+sides+1;indices.push(u,v,u+1,u+1,v,v+1);
    }
   }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('sideProjection',new THREE.Float32BufferAttribute(sideUV,2));
  geo.setAttribute('projectionWeights',new THREE.Float32BufferAttribute(weights,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const normals=geo.attributes.normal,n=new THREE.Vector3(),v=new THREE.Vector3();
  for(let q=0;q<ring.length;q++){
   const a=q*(sides+1),b=a+sides;n.fromBufferAttribute(normals,a).add(v.fromBufferAttribute(normals,b)).normalize();
   normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
  }
  geo.userData.actorShared=true;cache.geometry.set(cacheKey,geo);
  return draw(geo);
 }
 const body=joint(root,'body',0,1.4),chest=joint(body,'chest'),neck=joint(chest,'neck',0,.89,.01);
 const head=joint(neck,'head',0,.19,.015),tail=joint(body,'rig-placeholder');
 volume(head,'head',[
  [16,474,487,1065,1076],[26,432,521,1033,1101],[41,417,530,1025,1129],
  [58,414,537,1017,1148],[73,415,539,1012,1141],[83,430,538,1005,1151],
  [96,422,542,999,1143],[110,433,530,998,1122],[126,442,518,1010,1106],
  [143,458,505,1018,1091],[151,463,502,1024,1087]
 ],0x523c2d,.98,{sides:44,h:4,power:.76});
 // Ears remain real volumes rather than facial paint at the silhouette.
 volume(head,'left-ear',[[79,403,444,1072,1092],[86,405,451,1068,1101],[96,411,449,1070,1094],[102,424,439,1077,1087]],0xa36b4d,.5,{sides:14,h:2});
 volume(head,'right-ear',[[79,532,554,1074,1103],[86,521,552,1072,1098],[96,519,547,1077,1094],[102,524,538,1079,1091]],0xa36b4d,.5,{sides:14,h:2});
 volume(neck,'neck',[[131,459,504,1025,1098],[151,449,508,1035,1094],[176,423,544,1030,1108],[196,406,552,1015,1118]],0xa47c59,.65,{sides:25,h:3});
 volume(chest,'jacket-and-cross-body-sash',[
  [168,443,521,1035,1096],[183,412,551,1018,1135],
  [209,355,608,1000,1153],[233,350,611,990,1158],[267,353,611,980,1156],
  [298,357,611,975,1146],[331,367,603,973,1137],[367,377,584,970,1125],
  [402,383,573,968,1134],[430,379,574,966,1140],[450,367,592,970,1148],
  [475,363,597,981,1146]
 ],0x654534,.37,{sides:44,h:4,power:.79});
 volume(body,'belt-and-trouser-hips',[[421,382,577,976,1130],[454,363,596,971,1146],[480,365,605,980,1144],[505,367,604,995,1135],[536,378,594,1000,1129],[563,401,580,1010,1126]],0x4a4031,.59,{sides:34,h:3});
 volume(body,'sash-tail',[[458,449,506,962,983],[493,439,504,960,981],[534,423,495,959,982],[575,412,486,963,983],[615,398,478,969,986]],0x405e56,.15,{sides:16,h:3,power:.63});
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const shoulder=joint(chest,'shoulder-'+s,s*.439,.835,-.03),elbow=joint(shoulder,'elbow-'+s,s*.150,-.478,.012),hand=joint(elbow,'hand-'+s,s*.020,-.467,.013);
  const mirror=rows=>s<0?rows:rows.map(([y,l,r,f,b])=>[y,965-r,965-l,f,b]);
  volume(shoulder,'swept-shoulder-'+s,mirror([
   [211,354,378,1062,1118],[225,333,381,1053,1145],[245,323,386,1040,1155],
   [276,318,384,1039,1156],[309,310,378,1044,1149],[341,296,367,1048,1142],
   [369,282,353,1055,1137],[395,272,340,1056,1124]
  ]),0xa87e57,.54,{sides:30,h:3});
  volume(elbow,'forearm-stone-plate-'+s,mirror([
   [359,283,358,1058,1135],[386,263,338,1056,1140],[419,253,327,1054,1146],
   [450,248,319,1054,1143],[481,251,307,1054,1134],[510,248,304,1054,1120],[527,246,301,1051,1117]
  ]),0x89795e,.76,{sides:28,h:4});
  volume(hand,'hand-'+s,mirror([
   [504,250,302,1054,1121],[531,240,311,1050,1119],[552,241,319,1037,1118],
   [570,249,309,1035,1110],[588,261,288,1041,1091],[612,279,293,1046,1072]
  ]),0xa98361,.57,{sides:26,h:3});
  const hip=joint(root,'hip-'+s,s*.326,1.4),knee=joint(hip,'knee-'+s,0,-.72),foot=joint(knee,'foot-'+s,0,-.68);
  const legsLeft=[
   [495,380,495,1006,1133],[537,369,493,1004,1137],[589,358,485,1012,1140],
   [632,348,476,1012,1138],[673,347,470,1015,1139],[711,355,470,1027,1141],[738,367,466,1035,1136]
  ];
  const legsRight=[
   [495,490,604,1006,1133],[537,493,612,1004,1137],[589,494,611,1012,1140],
   [632,495,618,1012,1138],[673,499,621,1015,1139],[711,508,619,1027,1141],[738,511,610,1035,1136]
  ];
  volume(hip,'trouser-thigh-'+s,s<0?legsLeft:legsRight,0x55503b,.75,{sides:30,h:3});
  volume(knee,'trouser-shin-'+s,s<0?[
   [682,350,470,1018,1139],[714,357,470,1027,1140],[751,364,458,1034,1132],[786,366,455,1032,1138],
   [827,357,446,1038,1133],[852,344,435,1045,1122],[868,341,425,1047,1112],[905,338,416,1047,1112],[930,330,414,1033,1118]
  ]:[
   [682,501,620,1018,1139],[714,507,618,1027,1140],[751,514,612,1034,1132],[786,516,614,1032,1138],
   [827,517,608,1038,1133],[852,524,596,1045,1122],[875,523,594,1047,1112],[905,521,596,1047,1112],[930,517,608,1033,1118]
  ],0x535039,.69,{sides:30,h:4});
  volume(foot,'bare-foot-'+s,s<0?[
   [884,343,419,1046,1110],[916,336,410,1040,1116],[943,332,416,1008,1121],[959,316,418,971,1127],[977,314,418,967,1123],[981,337,402,982,1111]
  ]:[
   [884,525,594,1046,1110],[916,523,600,1040,1116],[943,518,618,1008,1121],[959,519,650,971,1127],[977,525,650,967,1123],[981,546,631,982,1111]
  ],0x9d7751,.82,{sides:24,h:3});
  arms.push({shoulder,elbow,hand});legs.push({hip,knee,foot,sign:s});
 }
 root.userData.characterModel='ngw-flintwalker-v1';
 root.userData.raceId='hornfolk';
 return {root,body,chest,neck,head,tail,arms,legs,braids:[],visualDetails:null,anatomy:null};
}
