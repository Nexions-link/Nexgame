// The three original mesas seen across Narache's lake. Body, pale rim and
// patchy summit are baked into the existing wall batch, not extra meshes.
export const NARACHE_LAKE_BLUFFS=Object.freeze([0,1,2]);
const TAU=Math.PI*2,SIDES=16;
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const layouts=[
 {seed:.76,ledge:.27,tilt:.62,step:.088,fold:.047,stone:'#b69f88',dark:'#68605e',lichen:'#858661',top:'#63794e'},
 {seed:2.41,ledge:.47,tilt:1.55,step:-.045,fold:.026,stone:'#baa58c',dark:'#776560',lichen:'#96946a',top:'#6c8152'},
 {seed:5.25,ledge:.37,tilt:-.89,step:-.085,fold:.062,stone:'#ae9b8a',dark:'#685965',lichen:'#898463',top:'#687951'}
];
// Fraction of local crest height, radial fraction, mineral brightness.
// The two close pairs form thick ledges with a shadow-coloured underside.
const rows=[
 [0,.99,.69],[.105,.99,.76],[.19,.983,.91],[.27,.938,1],
 [.29,.951,.76],[.32,.981,1.08],[.393,.942,1.02],
 [.553,.937,.89],[.58,.963,.76],[.61,.969,1.13],
 [.755,.94,.96],[.864,.946,.83],[.938,.96,1.03],[1,.93,.95]
];
export function createNaracheLakeBluff(THREE,id,height){
 const style=layouts[id];
 if(!style||!Number.isFinite(height)||height<=2)throw new RangeError('Not a Narache lake bluff');
 // The old highest grass plane stands at height - .35 m above the datum.
 const summit=.5+1.65/height;
 const pos=[],rgb=[],idx=[];
 const stone=new THREE.Color(style.stone),dark=new THREE.Color(style.dark);
 const lichen=new THREE.Color(style.lichen),top=new THREE.Color(style.top),paint=new THREE.Color();
 for(const [j,[t,reach,value]] of rows.entries()){
  for(let i=0;i<SIDES;i++){
   const a=TAU*i/SIDES,seed=style.seed;
   const thin=Math.pow(.5+.5*Math.cos(a*5+seed+t*.6),6);
   const buttress=.62*Math.sin(a*3+seed)+.38*Math.cos(a*2-seed*.6);
   const jag=Math.cos(a*7-seed+t*.75);
   const grade=Math.cos(a-style.tilt);
   const terrace=Math.exp(-((t-style.ledge)**2)/.021);
   const band=Math.sin(Math.PI*t)*style.step;
   const layers=.04*buttress+.036*grade+.01*jag;
   // Vertical seams are broad enough to read from the opposite bank. The
   // outline leans unevenly but the bottom still covers the old collision rim.
   const crest=(.095+.085*grade+.035*jag-style.fold*buttress)*t**3;
   const y=Math.min(summit,-.5+(summit+.5)*t-crest*t+band+t*(1-t)*layers*2.7);
   const r=clamp(reach+.033*buttress+.014*jag+.033*terrace*grade-.044*thin,.883,.998);
   const theta=a+.025*t*Math.sin(a*3+seed);
   pos.push(Math.sin(theta)*r,y,Math.cos(theta)*r);
   const leaf=.5+.5*Math.cos(a*4+seed+t*5);
   const colorBreak=.5+.5*Math.sin(a*2-seed+t*4);
   const warm=1+(value-1)*(.21+.60*colorBreak)+.026*jag;
   const darkAmount=.09+.46*thin+.18*(1-colorBreak);
   const moss=clamp((.49-t)*2.4)*(.16+.78*leaf);
   const crestGreen=clamp((t-.86)*8)*(.27+.67*leaf);
   paint.copy(stone).lerp(dark,darkAmount).multiplyScalar(warm*(.90+.11*buttress+.04*jag))
    .lerp(lichen,moss*.77).lerp(top,crestGreen);
   rgb.push(paint.r,paint.g,paint.b);
  }
  if(j===0)continue;
  for(let i=0;i<SIDES;i++){
   const a=(j-1)*SIDES+i,b=(j-1)*SIDES+(i+1)%SIDES;
   idx.push(a,b,a+SIDES,b,b+SIDES,a+SIDES);
  }
 }
 // Two summit contours, gently tilted toward the lake. Duplicate the bottom
 // perimeter for a flat bottom normal, while crest normals stay continuous.
 const outer=(rows.length-1)*SIDES,inner=pos.length/3;
 for(let i=0;i<SIDES;i++){
  const a=TAU*i/SIDES,p=(outer+i)*3,f=.66+.08*Math.cos(a*3+style.seed);
  pos.push(pos[p]*f,Math.min(summit,pos[p+1]*.6+summit*.4+.014*Math.sin(a*5+style.seed)),pos[p+2]*f);
  paint.copy(top).lerp(lichen,.1+.26*(.5+.5*Math.cos(a*4+style.seed)));
  rgb.push(paint.r,paint.g,paint.b);
 }
 const peak=pos.length/3;
 pos.push(.14*Math.sin(style.tilt),summit,.14*Math.cos(style.tilt));
 rgb.push(top.r,top.g,top.b);
 const toe=pos.length/3;
 for(let i=0;i<SIDES;i++){
  const p=i*3;
  pos.push(pos[p],pos[p+1],pos[p+2]);rgb.push(rgb[p],rgb[p+1],rgb[p+2]);
 }
 const bottom=pos.length/3;pos.push(0,-.5,0);rgb.push(dark.r,dark.g,dark.b);
 for(let i=0;i<SIDES;i++){
  const next=(i+1)%SIDES;
  idx.push(outer+i,outer+next,inner+i,outer+next,inner+next,inner+i,peak,inner+i,inner+next);
  idx.push(bottom,toe+next,toe+i);
 }
 const g=new THREE.BufferGeometry();
 g.setIndex(idx);
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
 g.computeVertexNormals();
 return g;
}
