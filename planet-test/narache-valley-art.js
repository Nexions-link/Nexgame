// Three distant valley walls visible behind Narache's southward road.
// Indices come from the normal game's raycast, not a second set of landmarks.
export const NARACHE_VALLEY_WALLS=Object.freeze([9,10,11]);
const TAU=Math.PI*2,SIDES=16;
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
// Y, envelope, mineral value. Pairs at a ledge are deliberately narrow;
// colour bands taper on each wall rather than tracing identical stripes.
const BEDS=[
 [-.5,.995,.86],[-.39,.979,.92],[-.30,.939,.99],[-.21,.928,1.04],
 [-.161,.971,1.16],[-.141,.968,.82],[-.123,.915,.93],[-.021,.916,1.04],
 [.076,.943,1.07],[.15,.975,1.12],[.168,.967,.83],[.192,.912,.95],
 [.296,.919,1.02],[.395,.966,1.10],[.5,.934,1.05]
];
export function createNaracheValleyWall(THREE,id){
 const rank=NARACHE_VALLEY_WALLS.indexOf(id);
 if(rank<0)throw new RangeError('Not a Narache valley wall');
 const seed=[.46,2.52,4.14][rank],positions=[],colors=[],indices=[];
 const sandstone=new THREE.Color(['#b2a08a','#af977d','#b0a092'][rank]);
 const shale=new THREE.Color(['#9b9091','#928586','#938890'][rank]);
 const weathering=new THREE.Color('#7b8062'),c=new THREE.Color();
 for(const [j,[height,width,value]] of BEDS.entries()){
  for(let i=0;i<SIDES;i++){
   const a=TAU*i/SIDES;
   const folds=.58*Math.sin(a*3+seed)+.42*Math.cos(a*2-seed*.87);
   const broken=Math.cos(a*5+seed+j*.13);
   // Uneven bedding, with distinct deeper cuts carried vertically between
   // the ledges. The toe and roof stay at their original levels.
   const cut=Math.pow(.5+.5*Math.cos(a*5+seed+height*.87),5);
   const fade=1-2*Math.abs(height);
   const lift=fade*(.065*Math.cos(a+seed)+.038*folds+.012*broken);
   const turn=a+.016*fade*Math.sin(a*3+height*4+seed);
   const r=clamp(width+.034*folds+.013*broken-.029*cut,.884,.999);
   positions.push(r*Math.sin(turn),height+lift,r*Math.cos(turn));
   const streak=.5+.5*Math.sin(a*4+seed+height*2.7);
   const damp=.5+.5*Math.cos(a*3+seed-height*5.2);
   const distinction=.46+.42*Math.cos(a+seed-height*3);
   const tone=1+(value-1)*distinction;
   const moss=clamp((-.22-height)*1.58)*(.23+.52*damp)
    +clamp((height-.33)*2.1)*.35*streak;
   c.copy(sandstone).lerp(shale,.21+.27*streak+.17*cut)
    .lerp(weathering,moss).multiplyScalar(tone*(.89+.10*folds+.07*damp-.18*cut));
   colors.push(c.r,c.g,c.b);
  }
 }
 for(let j=0;j<BEDS.length-1;j++){
  for(let i=0;i<SIDES;i++){
   const a=j*SIDES+i,b=j*SIDES+(i+1)%SIDES;
   indices.push(a,b,a+SIDES,b,b+SIDES,a+SIDES);
  }
 }
 for(const top of [false,true]){
  const offset=positions.length/3,ring=(top?BEDS.length-1:0)*SIDES;
  for(let i=0;i<SIDES;i++){
   const k=(ring+i)*3;positions.push(...positions.slice(k,k+3));colors.push(...colors.slice(k,k+3));
  }
  positions.push(0,top?.5:-.5,0);
  c.copy(top?sandstone:weathering).multiplyScalar(top?.96:.7);
  colors.push(c.r,c.g,c.b);
  for(let i=0;i<SIDES;i++){
   const a=offset+i,b=offset+(i+1)%SIDES,c=offset+SIDES;
   indices.push(...(top?[c,a,b]:[c,b,a]));
  }
 }
 const g=new THREE.BufferGeometry();
 g.setIndex(indices);
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();
 return g;
}
