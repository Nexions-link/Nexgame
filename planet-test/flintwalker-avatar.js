// Original Flintwalker model reconstructed from front/profile concept art.
// The meshes have real depth and move on NGW joints. Projection weights and
// UVs are attached to the vertices, so the appearance follows animation.
import {flintExtremity} from './flintwalker-extremities.js?v=64658';

const SCALE=.0032, ORIGIN_X=482, ORIGIN_Y=927, PROFILE_X=1055;
const Y=y=>(ORIGIN_Y-y)*SCALE;
const X=x=>(x-ORIGIN_X)*SCALE;
const Z=x=>(PROFILE_X-x)*SCALE;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{
 const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);
};
// The sculpt and the colour grooves follow the same swept-lock coordinates.
// Wrap around the skull smoothly at the forehead seam; keep detail above the
// existing face and archery-contact region.
const CROWN_BACK=[1072,1091,1108,1122,1130,1131,1128,1119,1106,1091,1087];
function crownShape(y,a,s,c){
 const crown=smooth(16,34,y)*(1-smooth(88,117,y));
 const fan=a*9+1.30*s+(y-34)*(.049-.019*c+.029*s*s)+.24*Math.sin(2*a+.032*y);
 const ridge=(.5+.5*Math.cos(fan))**2.8;
 const cut=(.5+.5*Math.cos(3*a-.047*y))**2;
 const line=60+45*(1-smooth(-.76,.42,c))+5*s+7*cut;
 const coverage=1-smooth(line-7,line+4,y);
 const offset=crown*coverage*(.001+ridge*(.010+.014*(1-smooth(43,83,y))));
 const tuft=.028*(1-smooth(16,41,y))+
  smooth(16,25,y)*(1-smooth(25,56,y))*(.008+.024*ridge)
   *(.65+.35*Math.cos(a+.48));
 return {offset,tuft};
}
const modelCache=new WeakMap();
export function createFlintwalker(THREE,scene,{player=false,remotePlayer=false,npcStyle='scout',costume}={}){
 let cache=modelCache.get(THREE);
 if(!cache){
  const source=typeof document==='undefined'||!document.createElementNS?new THREE.Texture():new THREE.TextureLoader().load(
   new URL('./assets/characters/flintwalker-views.webp',import.meta.url).href);
  source.colorSpace=THREE.SRGBColorSpace;source.anisotropy=4;
  source.name='Flintwalker color atlas';source.userData.actorShared=true;
  const skin=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92});
  skin.userData.actorShared=true;
  cache={source,skin,geometry:new Map()};modelCache.set(THREE,cache);
 }
 const {source,skin}=cache,detail=player&&!remotePlayer;
 const palette=({
  mentor:{cloth:0xf0baa0,hair:0xe5ddd7},
  vendor:{cloth:0xd9c38b,hair:0xcfb099},
  herbalist:{cloth:0xb9dda0,hair:0xc2b599},
  fisher:{cloth:0xaad7c0,hair:0xcbccc0}
 })[costume==='quiet-reed'?'fisher':npcStyle];

 const root=new THREE.Group();root.name='flintwalker';scene.add(root);
 const joint=(p,n,x=0,y=0,z=0)=>{const j=new THREE.Group();j.name='flint-'+n;j.position.set(x,y,z);p.add(j);return j;};
 const photoMaterials=new Map();
 function material(fallback,sideStrength,tint,jacket,tailored,sculptedHead){
  const key=fallback+':'+sideStrength+':'+tint+':'+jacket+':'+tailored+':'+sculptedHead;
  if(photoMaterials.has(key))return photoMaterials.get(key);
  const c=new THREE.Color(fallback);
  const m=new THREE.MeshStandardMaterial({map:source,color:tint,roughness:.92,emissive:tint,emissiveIntensity:.13});
  m.onBeforeCompile=shader=>{
   if(tailored)shader.uniforms.flintTailored={value:tailored};
   shader.uniforms.flintBack={value:c};shader.uniforms.flintJacket={value:jacket?1:0};shader.uniforms.flintSideAmount={value:sideStrength};
   shader.vertexShader='attribute vec2 sideProjection; attribute vec2 projectionWeights; attribute vec2 clothCoord; varying vec2 vFlintCloth; varying vec2 vFlintSide; varying vec2 vFlintWeights;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvFlintSide=sideProjection;vFlintWeights=projectionWeights;vFlintCloth=clothCoord;');
   shader.fragmentShader=(sculptedHead?'#define NGW_SCULPTED_HEAD\n':'')+(tailored?'#define NGW_TAILORED_CLOTH\nuniform float flintTailored;\n':'')+'uniform float flintJacket; varying vec2 vFlintCloth; varying vec2 vFlintSide; varying vec2 vFlintWeights; uniform vec3 flintBack; uniform float flintSideAmount;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 fwFront=texture2D(map,vMapUv).rgb;
    vec3 fwSide=texture2D(map,vFlintSide).rgb;
    vec3 fwBase=mix(flintBack,fwSide,flintSideAmount*vFlintWeights.y);
    if (flintJacket > .5) {
     // Back of the same leather vest, with a continuous diagonal woven sash.
     // Grain and seams are analytic, so no additional texture or draw call.
     float around=cos(6.2831853*vFlintCloth.x);
     float diag=vFlintCloth.y-(.43+.28*sin(6.2831853*vFlintCloth.x));
     float sash=1.-smoothstep(.085,.108,abs(diag));
     float edge=smoothstep(.058,.071,abs(diag))*(1.-smoothstep(.078,.088,abs(diag)));
     float seam=1.-smoothstep(.002,.013,abs(abs(vFlintCloth.x-.5)-.085));
     float grain=.95+.045*sin(vFlintCloth.y*135.)*sin(vFlintCloth.x*173.);
     vec3 leather=flintBack*(grain+.17*seam-.13*max(0.,-around));
     fwBase=mix(leather,vec3(.066,.141,.115)*grain+edge*vec3(.055,.058,.021),sash);
    }
    #ifdef NGW_TAILORED_CLOTH
    // The local player's vest is built from fitted panels. The atlas still
    // supplies the full front and the original face, hands and equipment.
    if (flintTailored > .5 && vFlintWeights.x < .995) {
     float cy=vFlintCloth.y;
     float sinA=sin(6.2831853*vFlintCloth.x);
     float cosA=cos(6.2831853*vFlintCloth.x);
     float back=max(0.,-cosA);
     float rump=abs(vFlintCloth.x-.5);
     float clothGrain=.95+.04*sin(cy*212.)*sin(vFlintCloth.x*173.);
     if (flintTailored < 1.5) {
      // The sash meets the original painted sash at each side. Its upper
      // end stays on the same anatomical shoulder at front and back.
      float path=cy-(.43-.29*sinA+.024*sinA*sinA);
      float clothWidth=.106+.014*back;
      float mainSash=1.-smoothstep(clothWidth-.020,clothWidth,abs(path));
      float edging=1.-smoothstep(.004,.012,abs(abs(path)-(clothWidth-.016)));
      float vP=abs(fract(vFlintCloth.x*19.)-.5)*2.;
      float vQ=abs(fract((path+.12)*7.)-.5)*1.8;
      float brocade=1.-smoothstep(.055,.107,abs(vP+vQ-.88));
      float armhole=rump-(.149+.105*smoothstep(.22,.62,cy));
      float seam=1.-smoothstep(.004,.016,abs(armhole));
      float cuffs=1.-smoothstep(.006,.024,abs(cy-.845+.05*sinA));
      float topYoke=1.-smoothstep(.011,.026,abs(cy-.23+.11*sinA*sinA));
      float stitch=step(.49,fract(cy*67.+vFlintCloth.x*38.));
      vec3 leather=flintBack*(clothGrain*(1.07-.25*back+.13*cosA*cosA));
      leather+=vec3(.087,.043,.018)*(seam*.87+topYoke*.29+cuffs*.62)
          +vec3(.115,.069,.032)*stitch*(seam*.43+cuffs*.28);
      float waist=1.-smoothstep(.043,.061,abs(cy-(.88-.026*sinA)));
      vec3 canvas=vec3(.051,.125,.103)*clothGrain;
      canvas+=vec3(.105,.092,.032)*brocade*.57+vec3(.129,.106,.042)*edging*.76;
      fwBase=mix(leather,canvas,mainSash);
      fwBase=mix(fwBase,vec3(.040,.082,.061)*clothGrain,waist*.88);
     } else if (flintTailored < 2.5) {
      float cinch=abs(cy-(.971-.016*sinA));
      float belt=1.-smoothstep(.042,.056,cinch);
      float beltEdge=1.-smoothstep(.004,.011,abs(cinch-.039));
      float seatFold=abs(rump-(.09+.13*(cy-1.10)));
      float darts=1.-smoothstep(.004,.017,seatFold);
      vec3 trousers=flintBack*(clothGrain*(1.11+.18*sinA*sinA-.14*darts))
          +vec3(.034,.034,.019)*darts;
      fwBase=mix(trousers,vec3(.126,.062,.025)*clothGrain+vec3(.13,.072,.020)*beltEdge,belt);
     } else if (flintTailored < 3.5) {
      float seam=1.-smoothstep(.003,.019,abs(rump-.22-.024*sin(cy*13.)));
      float fold=.5+.5*sin(cy*22.+sinA*2.7+.35*sin(cy*19.));
      float fold2=.5+.5*sin(cy*11.+cosA*3.1);
      fwBase=flintBack*clothGrain*(.97+.16*fold+.15*fold2-.12*back)+
          vec3(.034,.034,.016)*seam;
     } else {
      float exterior=sinA*(flintTailored < 4.5 ? -1. : 1.);
      float slab=smoothstep(.15,.43,exterior)*
       smoothstep(.646,.713,cy)*(1.-smoothstep(1.035,1.128,cy));
      float layer=fract((cy-.074*cosA)*8.4);
      float vein=1.-smoothstep(.055,.175,abs(layer-.18));
      float facet=.76+.19*smoothstep(.11,.40,layer)+.09*back;
      vec3 stone=vec3(.220,.205,.168)*facet+vec3(.091,.077,.055)*vein;
      vec3 skinTone=vec3(.279,.178,.107)*clothGrain*(1.-.15*back);
      fwBase=mix(mix(skinTone,fwBase,.55),stone,slab*.98);
     }
    }
    #endif
    vec3 fwColor=mix(fwBase,fwFront,vFlintWeights.x);
    #ifdef NGW_SCULPTED_HEAD
    float a=6.2831853*vFlintCloth.x, y=vFlintCloth.y;
    float s=sin(a), c=cos(a);
    float wave=.5+.5*cos(3.*a-.047*y);
    float line=60.+45.*(1.-smoothstep(-.76,.42,c))+5.*s+7.*wave*wave;
    float locks=(.5+.5*cos(9.*a+1.30*s+(y-34.)*(.049-.019*c+.029*s*s)+.24*sin(2.*a+.032*y)));
    float fiber=.5+.5*cos(39.*a+y*.36+sin(8.*a+.09*y));
    float hair=1.-smoothstep(line-4.,line+2.,y);
    float part=smoothstep(.57,.98,locks);
    float warm=.87+.13*sin(3.*a+.04*y);
    vec3 nape=vec3(.217,.113,.057)*(1.+.19*s+.18*smoothstep(103.,142.,y));
    vec3 auburn=(vec3(.061,.026,.011)+vec3(.076,.040,.026)*locks*locks+
      vec3(.085,.044,.020)*part*(.72+.28*fiber))*warm;
    float forward=smoothstep(.23,.89,c);
    fwColor=mix(fwColor,nape,(1.-smoothstep(-.50,.52,c))*(1.-hair));
    fwColor=mix(fwColor,auburn,hair*(1.-forward*.77));
    // Short, broken layers on the sides of the cheek, not a full face band.
    float slab=smoothstep(.13,.46,c)*(1.-smoothstep(.83,.96,c));
    float height=y+(1.-abs(s))*18.+1.9*sin(a*9.);
    float edgeY=smoothstep(95.,99.,height)*(1.-smoothstep(122.,129.,height));
    float stratum=.5+.5*cos((height+2.*s)*.80+1.8*cos(5.*a));
    vec3 shale=mix(vec3(.100,.082,.062),vec3(.240,.208,.166),stratum);
    fwColor=mix(fwColor,shale,slab*edgeY*.68);
    #endif
    diffuseColor.rgb*=fwColor;
   `);
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=fwColor;');
  };
  m.customProgramCacheKey=()=> 'flint-concept-projection-v2'+(tailored?'-tailored':'')+(sculptedHead?'-sculpted-head':'');
  photoMaterials.set(key,m);return m;
 }
 // Rows: source image y, left/right in the front image, front/rear in the
 // profile image. Closed cross-sections reconstruct actual depth for the head
 // and each limb. The front and side views are sampled separately.
 root.updateMatrixWorld(true);
 function volume(p,name,rows,fallback,sideStrength,{sides=32,h=3,power=.84,frontTrim=.11,cleanSide=false}={}){
  const tint=palette?.[name==='head'?'hair':'cloth'],jacket=name==='jacket-and-cross-body-sash';
  const sculptedHead=detail&&name==='head';
  const hips=name==='belt-and-trouser-hips';
  const bracer=name.startsWith('forearm-stone-plate-');
  const tailored=detail?(jacket?1:hips?2:/^trouser-(thigh|shin)-/.test(name)?3:
   bracer?(name.endsWith('--1')?4:5):0):0;
  const mat=material(fallback,sideStrength,
   /jacket|sash|trouser|hips/.test(name)||name==='head'?tint??0xffffff:0xffffff,jacket,tailored,sculptedHead);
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
   const row=rows[i].map((v,j)=>{
    const next=rows[i+1][j],a=rows[Math.max(0,i-1)][j],b=rows[Math.min(rows.length-1,i+2)][j];
    if(j===0)return v+(next-v)*t;
    const m=(next-a)*.40,n=(b-v)*.40,t2=t*t,t3=t2*t;
    const smoothed=(2*t3-3*t2+1)*v+(t3-2*t2+t)*m+(-2*t3+3*t2)*next+(t3-t2)*n;
    return clamp(smoothed,Math.min(v,next)-4,Math.max(v,next)+4);
   });
   if(sculptedHead){
    // Use Hermite depth rebuilt from the flatter nape profile. It does not
    // inherit the old profile's alternating bulges along the vertical axis.
    const a=CROWN_BACK[Math.max(0,i-1)], b=CROWN_BACK[Math.min(i+2,CROWN_BACK.length-1)];
    const p0=CROWN_BACK[i],p1=CROWN_BACK[i+1],t2=t*t,t3=t2*t;
    const m=(p1-a)*.39,n=(b-p0)*.39;
    row.push((2*t3-3*t2+1)*p0+(t3-2*t2+t)*m+(-2*t3+3*t2)*p1+(t3-t2)*n);
   }
   ring.push(row);
  }
  ring.push(sculptedHead?[...rows.at(-1),CROWN_BACK.at(-1)]:rows.at(-1));
  const pos=[],uv=[],sideUV=[],weights=[],cloth=[],indices=[];
  for(let q=0;q<ring.length;q++){
   const [y,l,r,f,b,smoothDepth]=ring[q];
   for(let j=0;j<=sides;j++){
    const a=2*Math.PI*j/sides,s=Math.sin(a),c=Math.cos(a);
    const sx=(l+r)/2+(r-l)/2*Math.sign(s)*Math.abs(s)**power;
    const px=(f+b)/2-(b-f)/2*Math.sign(c)*Math.abs(c)**power;
    let fitX=0,fitY=0,fitZ=0;
    if(sculptedHead){
     const {offset,tuft}=crownShape(y,a,s,c);
     // Keep the temple, eye, nose and jaw geometry in place.
     const faceGuard=1-smooth(64,84,y)*smooth(.08,.51,c);
     const crownX=(1-smooth(20,65,y))*.022*Math.sin(a+.39);
     const temple=.026*smooth(38,59,y)*(1-smooth(63,84,y));
     const dome=.037*smooth(16,27,y)*(1-smooth(29,57,y));
     const peak=.017*(1-smooth(22,51,y))*(.4+.6*smooth(.0,.90,c));
     fitY=tuft+peak-s*s*dome*.36;
     fitX=s*(offset*faceGuard-temple-dome)+crownX;
     fitZ=c*offset*faceGuard*(1-.82*smooth(.14,.65,c)*smooth(39,68,y))
      +(b-smoothDepth)*SCALE*(1-smooth(-.75,.15,c));
    }else if(tailored===1){
     const back=Math.max(0,-c);
     const waist=Math.exp(-(((y-403)/45)**2)),shoulder=Math.exp(-(((y-218)/31)**2));
     fitX=s*(.017*shoulder-.025*waist)*(.37+.63*back);
     fitZ=back*(.052*shoulder+.021*waist);
    }else if(tailored===2){
     const back=Math.max(0,-c);
     fitZ=back*.054*Math.exp(-(((y-501)/53)**2));
    }else if(tailored>=4){
     const dir=tailored===4?-1:1,exterior=Math.max(0,s*dir);
     const layers=Math.max(0,Math.sin((y-374)*.151-c*.9));
     const taper=clamp((y-366)/24,0,1)*clamp((520-y)/35,0,1);
     fitX=dir*exterior*taper*(.012+.020*layers);
     fitZ=Math.min(0,c)*exterior*taper*(.005+.014*layers);
    }
    if(sculptedHead&&q===0){
     // The first ring meets at one point instead of leaving a hole at the
     // parting. Duplicate UV vertices retain the same fan topology.
     pos.push(X((l+r)*.5)-jointWorld.x+.011,Y(y)-jointWorld.y+.047,Z((f+b)*.5)-jointWorld.z);
    }else{
     pos.push(X(sx)-jointWorld.x+fitX,Y(y)-jointWorld.y+fitY,Z(px)-jointWorld.z+fitZ);
    }
    const lo=l+(r-l)*frontTrim,hi=r-(r-l)*frontTrim,fl=f+(b-f)*.12,bh=b-(b-f)*.12;
    uv.push(clamp(sx,lo,hi)/1536,1-clamp(y,14,980)/1024);
    sideUV.push(clamp(px,fl,bh)/1536,1-clamp(y,14,980)/1024);
    const soft=(n)=>{n=clamp(n,0,1);return n*n*(3-2*n);};
    cloth.push(j/sides,sculptedHead?y:(y-168)/307);
    weights.push(soft(jacket?(c-.10)/.68:(c+.12)/.77),(!cleanSide||y>=616?1:0)*soft((Math.abs(s)-.12)/.68)*(c<0?soft((c+.94)/.52):1));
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
  geo.setAttribute('clothCoord',new THREE.Float32BufferAttribute(cloth,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const normals=geo.attributes.normal,n=new THREE.Vector3(),v=new THREE.Vector3();
  for(let q=0;q<ring.length;q++){
   const a=q*(sides+1),b=a+sides;n.fromBufferAttribute(normals,a).add(v.fromBufferAttribute(normals,b)).normalize();
   normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
  }
  if(sculptedHead){
   n.set(0,0,0);
   for(let j=0;j<sides;j++)n.add(v.fromBufferAttribute(normals,j));
   n.normalize();
   for(let j=0;j<=sides;j++)normals.setXYZ(j,n.x,n.y,n.z);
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
  [168,443,521,1035,1096],[183,413,553,1021,1127],
  [209,369,596,1006,1140],[233,365,597,996,1147],[267,373,593,987,1145],
  [298,381,584,982,1137],[331,383,578,980,1129],[367,377,576,978,1123],
  [402,375,579,975,1132],[430,374,582,973,1137],[450,370,590,978,1144],
  [475,369,596,989,1140]
 ],0x654534,.37,{sides:36,h:3,power:.79,frontTrim:.13,cleanSide:true});
 volume(body,'belt-and-trouser-hips',[[421,382,577,976,1130],[454,363,596,971,1146],[480,365,605,980,1144],[505,367,604,995,1135],[536,378,594,1000,1129],[548,390,581,1009,1118],[563,409,562,1014,1092]],0x574737,.59,{sides:30,h:3,cleanSide:true});
 volume(body,'sash-tail',[[458,449,506,962,983],[493,439,504,960,981],[534,423,495,959,982],[575,412,486,963,983],[615,398,478,969,986]],0x405e56,.15,{sides:16,h:3,power:.63});
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const shoulder=joint(chest,'shoulder-'+s,s*.439,.835,-.03),elbow=joint(shoulder,'elbow-'+s,s*.150,-.478,.012),hand=joint(elbow,'hand-'+s,s*.020,-.467,.013);
  const mirror=rows=>s<0?rows:rows.map(([y,l,r,f,b])=>[y,965-r,965-l,f,b]);
  volume(shoulder,'swept-shoulder-'+s,mirror([
   [198,359,364,1070,1124],[209,344,383,1061,1139],[225,331,388,1053,1145],[245,323,386,1040,1155],
   [276,318,384,1039,1156],[309,310,378,1044,1149],[341,296,367,1048,1142],
   [369,282,353,1055,1137],[395,272,340,1056,1124]
  ]),0xa87e57,.54,{sides:30,h:3});
  volume(elbow,'forearm-stone-plate-'+s,mirror([
   [359,283,358,1058,1135],[386,263,338,1056,1140],[419,253,327,1054,1146],
   [450,248,319,1054,1143],[481,251,307,1054,1134],[510,248,304,1050,1118],[527,263,301,1041,1081]
  ]),0x89795e,.76,{sides:28,h:4});
  const gripShapes={
   rest:flintExtremity(THREE,'rest',s,detail),
   fist:flintExtremity(THREE,'fist',s,detail),
   bow:flintExtremity(THREE,'bow',s,detail),
   string:flintExtremity(THREE,'string',s,detail)
  };
  const palm=new THREE.Mesh(gripShapes.rest,skin);
  palm.name='flint-hand-skin';palm.flintGripShapes=gripShapes;palm.castShadow=palm.receiveShadow=true;hand.add(palm);
  const hip=joint(root,'hip-'+s,s*.326,1.4),knee=joint(hip,'knee-'+s,0,-.72),foot=joint(knee,'foot-'+s,0,-.68);
  const legsLeft=[
   [495,380,495,1006,1133],[537,369,493,1004,1137],[589,358,485,1012,1140],
   [632,348,476,1012,1138],[673,347,470,1015,1139],[703,356,468,1025,1138],[722,371,456,1045,1118],[736,387,442,1057,1106]
  ];
  const legsRight=[
   [495,490,604,1006,1133],[537,493,612,1004,1137],[589,494,611,1012,1140],
   [632,495,618,1012,1138],[673,499,621,1015,1139],[703,508,619,1025,1138],[722,520,607,1045,1118],[736,535,592,1057,1106]
  ];
  volume(hip,'trouser-thigh-'+s,s<0?legsLeft:legsRight,0x554435,.75,{sides:28,h:3,cleanSide:true});
  volume(knee,'trouser-shin-'+s,s<0?[
   [679,383,440,1042,1119],[700,363,462,1024,1136],[722,357,466,1029,1140],[751,364,458,1034,1132],[786,366,455,1032,1138],
   [827,357,446,1038,1133],[852,344,435,1045,1122],[865,344,424,1047,1112],[884,342,424,1047,1110],[900,349,419,1052,1107]
  ]:[
   [679,529,596,1042,1119],[700,511,617,1024,1136],[722,509,616,1029,1140],[751,514,612,1034,1132],[786,516,614,1032,1138],
   [827,517,608,1038,1133],[852,524,596,1045,1122],[865,523,597,1047,1112],[884,534,615,1047,1110],[900,543,612,1052,1107]
  ],0x514031,.62,{sides:28,h:3});
  const toe=new THREE.Mesh(flintExtremity(THREE,'foot',s,detail),skin);
  toe.name='flint-foot-skin';toe.castShadow=toe.receiveShadow=true;foot.add(toe);
  arms.push({shoulder,elbow,hand});legs.push({hip,knee,foot,sign:s});
 }
 root.userData.characterModel='ngw-flintwalker-v2';
 root.userData.raceId='hornfolk';
 return {root,body,chest,neck,head,tail,arms,legs,braids:[],visualDetails:null,anatomy:null};
}
