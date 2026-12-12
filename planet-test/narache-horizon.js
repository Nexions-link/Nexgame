// Bluffs framing the shore and the western road out of Narache. Colour and shape are part
// of the existing opaque valley batch; no textures or foreground shadows.
export const NARACHE_HORIZON_CLIFFS=Object.freeze([12,13,14,15,20,21,22]);
const TAU=Math.PI*2,SIDES=16;
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const styles=[
 {heading:2.55,seed:1.9,peak:[.09,.24],crest:.55,skew:.28,rib:.09,stone:'#aa9375',shade:'#625850',moss:'#727c55'},
 {heading:4.7,seed:1.08,peak:[-.30,-.18],crest:.54,skew:.26,rib:.10,stone:'#b5a080',shade:'#716358',moss:'#74815a'},
 {heading:.39,seed:4.48,peak:[.22,-.13],crest:.56,skew:.37,rib:.12,stone:'#a18e78',shade:'#665756',moss:'#707b54'},
 {heading:3.85,seed:2.66,peak:[-.15,-.22],crest:.53,skew:.30,rib:.11,stone:'#a68e75',shade:'#645751',moss:'#727d51'},
 {heading:2.05,seed:.43,peak:[.21,.06],crest:.55,skew:.25,rib:.09,stone:'#8c8d82',shade:'#555d60',moss:'#6a7653'},
 {heading:2.9,seed:3.2,peak:[-.30,.15],crest:.555,skew:.39,rib:.13,stone:'#8b8b85',shade:'#525861',moss:'#677456'},
 {heading:5.7,seed:4.7,peak:[.11,-.23],crest:.51,skew:.28,rib:.11,stone:'#969082',shade:'#65636b',moss:'#73805c'}
];
// Height, radial scale, colour value. Wide lower benches retain the toe
// that players see next to the unchanged spherical collision boundary.
const beds=[
 [-.5,.992,.74],[-.32,.972,.86],[-.15,.948,1],[-.08,.979,1.14],
 [-.055,.925,.78],[.07,.929,.96],[.18,.952,1.06],[.21,.914,.81],
 [.31,.926,.98],[.4,.907,1.10],[.48,.70,.97]
];
export function createNaracheHorizonCliff(THREE,id){
 const style=styles[NARACHE_HORIZON_CLIFFS.indexOf(id)];
 if(!style)throw new RangeError('Not a Narache horizon cliff');
 const western=id<20;
 const positions=[],colors=[],indices=[];
 const stone=new THREE.Color(style.stone),shade=new THREE.Color(style.shade);
 const moss=new THREE.Color(style.moss),paint=new THREE.Color();
 const vertex=(x,y,z)=>{positions.push(x,y,z);colors.push(paint.r,paint.g,paint.b)};
 for(const [j,[height,width,value]] of beds.entries()){
  const lift=clamp((height-.08)/.40,0,1);
  for(let i=0;i<SIDES;i++){
   const a=TAU*i/SIDES,face=Math.cos(a-style.heading),second=Math.sin(a*2+style.seed);
   const chipped=Math.cos(a*5+style.seed+height*.9);
   const groove=((1+Math.cos(a*4+style.seed+height*.8))*.5)**4;
   const bedTilt=Math.sin((height+.5)*Math.PI*1.1)*(.034*face+.019*second);
   const undercut=clamp((height-.2)/.28,0,1)**2*(style.skew*(.35+.5*face)-.035*second-.018*chipped);
   // Short western ledges dip at different angles and lose relief where
   // runoff has cut through them. Keep paired rows ordered and fade to the toe.
   const tilt=western?Math.sin((height+.5)*Math.PI)*(
    .052*Math.cos(a-style.seed*1.41)+.018*Math.sin(a*3+style.seed+height*1.8)):0;
   const y=clamp(height+bedTilt+tilt-undercut,height>=.4?.315+(height-.4)*.50:-.51,style.crest-.04);
   const crownOffset=clamp((height-.25)/.23,0,1)*.48;
   const dx=style.peak[0]*crownOffset,dz=style.peak[1]*crownOffset;
   const seam=Math.sin(a*2+style.seed+height*2.7);
   const chippedBed=western?(.28+.62*((1+seam)*.5)**1.5)*(1-.74*groove):1;
   const reach=western&&height>-.25&&height<.33?.938+(width-.938)*chippedBed:width;
   const joint=western?((1+Math.cos(a*3-style.seed+height*1.25))*.5)**6:0;
   const detail=western?
    Math.sin((height+.5)*Math.PI)*(.023*Math.cos(a*2-style.seed+height*2)-.045*joint):0;
   const r=clamp(reach+.03*second+.013*chipped-.027*groove+.08*lift*face+detail,height<=.31?.882:.56,.996-Math.hypot(dx,dz));
   const x=r*Math.sin(a)+dx,z=r*Math.cos(a)+dz;
   const stain=.5+.5*Math.cos(a*3+style.seed-height*4.2);
   const mineral=western?1+(value-1)*(.19+.48*chippedBed)-.12*joint:value;
   paint.copy(stone).lerp(shade,.15+(western?.51:.46)*groove+.14*second)
    .lerp(moss,clamp((-.15-height)*2,0,.7)*stain)
    .multiplyScalar(mineral*(.91+.13*stain+.06*face));
   vertex(x,y,z);
  }
  if(j)for(let i=0;i<SIDES;i++){
   const a=(j-1)*SIDES+i,b=(j-1)*SIDES+(i+1)%SIDES;
   indices.push(a,b,a+SIDES,b,b+SIDES,a+SIDES);
  }
 }
 // Offset crown: one broken shoulder and one higher spine. The two
 // rings avoid the old flat polygon cap and a perfectly conical peak.
 const outer=(beds.length-1)*SIDES,upper=positions.length/3;
 for(let i=0;i<SIDES;i++){
  const a=TAU*i/SIDES,p=(outer+i)*3,crest=Math.cos(a-style.heading);
  const reach=.62+.14*crest;
  const y=clamp(positions[p+1]+.067+style.rib*Math.cos(a+style.seed),Math.max(.34,positions[p+1]+.015),style.crest-.023);
  paint.copy(stone).lerp(shade,.14+.24*(1+crest)*.5)
   .lerp(moss,.13+.20*(1+Math.sin(a*3+style.seed))*.5);
  vertex(positions[p]*reach+style.peak[0]*(1-reach),y,positions[p+2]*reach+style.peak[1]*(1-reach));
 }
 const peak=positions.length/3;paint.copy(stone).lerp(moss,.21);
 vertex(style.peak[0],style.crest,style.peak[1]);
 const bottom=positions.length/3;paint.copy(shade);vertex(0,-.5,0);
 for(let i=0;i<SIDES;i++){
  const next=(i+1)%SIDES;
  indices.push(outer+i,outer+next,upper+i,outer+next,upper+next,upper+i,peak,upper+i,upper+next);
  indices.push(bottom,next,i);
 }
 const mesh=new THREE.BufferGeometry();
 mesh.setIndex(indices);
 mesh.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 mesh.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 mesh.computeVertexNormals();
 return mesh;
}
