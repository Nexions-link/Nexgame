// Three original quest silhouettes. Each replaces five meshes with one
// vertex-painted solid. Local Y is radial up; the placement is still the quest's.
const stone=[[.20,.26,.23],[.28,.34,.30],[.38,.43,.37]];
const wood=[[.18,.099,.056],[.28,.16,.085],[.35,.21,.115]];
const green=[[.20,.30,.13],[.28,.39,.18],[.38,.49,.24]];
const cut=[[.38,.245,.14],[.48,.33,.18],[.33,.205,.117]];
const jade=[.39,.69,.55], linen=[.18,.38,.34],gold=[.62,.45,.21];
const TAU=Math.PI*2;
export function expeditionLandmarkData(index){
 if(!Number.isInteger(index)||index<0||index>2)throw RangeError('Unknown expedition landmark');
 const positions=[],colors=[];
 function tri(a,b,c,tone){
  positions.push(...a,...b,...c);colors.push(...tone,...tone,...tone);
 }
 function quad(a,b,c,d,tone){
  tri(a,b,c,tone);tri(a,c,d,tone);
 }
 function stoneProfile(sides,rings,palette,phase=.38,cap=palette[2]){
  const rows=rings.map(([x,y,z,rx,rz,ripple,lean])=>Array.from({length:sides},(_,i)=>{
   const a=phase+i*TAU/sides,w=1+ripple*Math.sin(i*2.6+phase*2);
   return [x+Math.sin(a)*rx*w,y+lean*Math.cos(a+.5),z+Math.cos(a)*rz*w];
  }));
  for(let k=0;k<rows.length-1;k++)for(let i=0;i<sides;i++){
   const j=(i+1)%sides,r=rows[k],t=rows[k+1];
   const tone=palette[(i*2+k+index)%palette.length];
   quad(r[i],r[j],t[j],t[i],tone);
  }
  const last=rows.at(-1),first=rows[0];
  for(let i=1;i<sides-1;i++){tri(last[0],last[i],last[i+1],cap);tri(first[0],first[i+1],first[i],palette[0]);}
 }
 // Wedge carved across the soil; repeated layers make an exposed root with
 // a thin top highlight, while the buried underside costs no triangles.
 function root(direction,bend,width,length){
  const origin=[.0,-.12,.0],points=[origin,[Math.sin(direction)*.64,.81,Math.cos(direction)*.64],
   [Math.sin(direction+bend)*length*.57,.28,Math.cos(direction+bend)*length*.57],
   [Math.sin(direction+bend*1.7)*length,-.08,Math.cos(direction+bend*1.7)*length]];
  const sections=points.map(([x,y,z],i)=>{
   const a=direction+bend*i*.55,nx=Math.cos(a),nz=-Math.sin(a),w=width*[.74,.81,.50,.045][i];
   return [[x-nx*w,-.19,z-nz*w],[x-nx*w*.68,y-.05,z-nz*w*.68],[x+nx*w*.28,y+.06,z+nz*w*.28],
    [x+nx*w,-.19,z+nz*w]];
  });
  for(let i=0;i<sections.length-1;i++)for(let j=0;j<3;j++)
   quad(sections[i][j],sections[i+1][j],sections[i+1][j+1],sections[i][j+1],wood[(j+i)%3]);
 }
 if(index===0){
  // A tilted split menhir, moss at its foot and a small jade seam. Geometry
  // is deliberately asymmetrical so it reads without a label from the path.
  stoneProfile(6,[[0,-.30,0,1.04,.73,.11,0],[-.17,1.42,.01,1.06,.64,.14,.12],
   [.19,3.54,-.06,.63,.40,.20,.43]],stone,.50);
  stoneProfile(5,[[-1.02,-.25,.25,.59,.56,.11,0],[-.98,.61,.27,.39,.36,.15,.15]],stone,1.2,green[2]);
  stoneProfile(5,[[.80,-.22,.55,.49,.44,.12,0],[.91,.37,.52,.33,.29,.12,.08]],green,-.5);
  // Shallow vein on the north-facing sloped surface.
  const path=[[-.46,1.35,.715],[-.22,1.86,.668],[-.39,2.21,.601],
   [-.12,2.54,.542],[.17,2.97,.467],[.33,3.25,.427]];
  for(let k=0;k<path.length-1;k++){
   const [x,y,z]=path[k],[xx,yy,zz]=path[k+1],w=.056+(k%2)*.027;
   quad([x-w,y,z],[x+w,y,z],[xx+w,yy,zz],[xx-w,yy,zz],k%2?jade:[.30,.53,.42]);
  }
 }else if(index===1){
  // Remnant of a fallen giant, with three sweeping roots and visible
  // cut grain. Nothing here changes the old quest's hit/interaction radius.
  stoneProfile(8,[[0,-.32,0,.91,.80,.14,0],[-.08,.82,.05,.79,.69,.15,.12],
   [-.32,2.02,.08,.56,.55,.27,.30]],wood,.43,cut[1]);
  root(-.22,.20,.43,2.11);root(2.16,-.16,.41,1.75);root(4.25,.17,.45,1.94);
  for(const [a,b,c,tone] of [
   [[-.64,2.117,.43],[-.31,2.19,.44],[-.47,2.21,.32],cut[0]],
   [[-.40,2.22,.31],[-.19,2.25,.20],[-.35,2.25,.21],cut[2]]
  ])tri(a,b,c,tone);
 }else{
  // Broken lookout portal: one tall corner, its fallen neighbour, an old
  // torn pennant. It is not a new walkable structure or invisible collision.
  stoneProfile(5,[[-.72,-.30,.08,.67,.59,.12,0],[-.76,1.39,.05,.61,.52,.15,.10],
   [-.52,3.43,.04,.48,.41,.13,.33]],stone,.48);
  stoneProfile(5,[[.67,-.29,.03,.69,.57,.10,0],[.75,1.11,.03,.55,.45,.13,.09],
   [.85,2.15,.06,.36,.34,.14,.23]],stone,.38);
  stoneProfile(4,[[.16,-.24,.42,1.28,.74,.08,0],[.09,.22,.52,.92,.57,.08,.04]],stone,.77,green[1]);
  // One short wooden crosspiece, with opaque cloth on both sides.
  const a=[-.78,2.91,.22],b=[.56,2.66,.22],c=[.56,2.49,.22],d=[-.78,2.74,.22];
  quad(a,b,c,d,wood[1]);quad(d,c,b,a,wood[0]);
  const l=[-.40,2.72,.25],r=[.37,2.58,.26],ll=[-.38,1.46,.17],m=[-.11,1.61,.21],rr=[.37,1.36,.25];
  for(const [a,b,c] of [[l,r,m],[l,m,ll],[m,r,rr]]){
   tri(a,b,c,linen);tri(c,b,a,linen);
  }
  quad([-.35,2.52,.265],[-.35,2.44,.265],[.33,2.32,.27],[.33,2.40,.27],gold);
 }
 return {positions,colors};
}

export function createExpeditionLandmarkArt(THREE,index){
 const {positions,colors}=expeditionLandmarkData(index);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98}));
 mesh.name=['whispering-stone-art','giants-roots-art','forgotten-watch-art'][index];
 return mesh;
}
