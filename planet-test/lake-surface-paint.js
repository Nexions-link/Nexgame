// Original, baked lake pigments. Only the existing vertex colours and 256px
// glint canvas use these helpers; there is no work in the animation loop.
const clamp01=value=>Math.max(0,Math.min(1,value));
const smooth=(lo,hi,value)=>{
 const t=clamp01((value-lo)/(hi-lo));return t*t*(3-2*t);
};
// Three's colour attributes contain linear light, unlike a painted sRGB hex.
const pigment=hex=>[0,2,4].map(offset=>{
 const value=parseInt(hex.slice(offset,offset+2),16)/255;
 return value<=.04045?value/12.92:((value+.055)/1.055)**2.4;
});
const blend=(a,b,amount)=>a.map((value,i)=>value+(b[i]-value)*clamp01(amount));
// Texture-only scatter; never consume the world's seeded prop generator.
const scatter=index=>{
 let value=Math.imul(index^0x68bc21eb,0x45d9f3b);
 value=Math.imul(value^(value>>>16),0x45d9f3b);
 return ((value^(value>>>16))>>>0)/4294967296;
};
const DRY=Object.freeze(pigment('b4a179'));
const WET=Object.freeze(pigment('6c7b67'));
const SILT=Object.freeze(pigment('958c69'));
const DEEP=Object.freeze(pigment('4c8193'));
const MID=Object.freeze(pigment('83b6b4'));
const SHALLOW=Object.freeze(pigment('d4ebce'));
const SUNLIT=Object.freeze(pigment('e4dfba'));

const INK=Object.freeze(pigment('305c70'));
const JADE=Object.freeze(pigment('66aaa6'));
const GLASS=Object.freeze(pigment('a6d3be'));

export function lakeSurfaceColor(kind,radius,angle=0,{art=false}={}){
 // Integer angular frequencies meet at the existing duplicated seam. The
 // centre is entirely radial so its 91 coincident vertices have one colour.
 const broad=.58*Math.sin(angle*3+.7)+.27*Math.cos(angle*5-1.1)+
  .15*Math.sin(angle*9+.3);
 if(kind==='shore'){
  // Preserve the old outer sand tint exactly: this layer has no alpha fade,
  // and its last two rings must still meet the untouched meadow naturally.
  if(radius>=1.17)return [...DRY];
  const wetEdge=1-smooth(.985,1.145,radius);
  const mottled=clamp01(.46+broad*.26+.14*Math.sin(angle*11-radius*23));
  const damp=blend(WET,SILT,mottled);
  return blend(DRY,damp,wetEdge*(.90+broad*.10));
 }
 if(kind!=='water')throw new TypeError('Unknown lake surface: '+kind);
 const r=clamp01(radius);
 const variation=smooth(.16,.72,r)*broad;
 const depth=clamp01(r+variation*.045);
 if(art){
  const basin=blend(INK,JADE,smooth(.06,.79,depth));
  const sandShelf=blend(basin,GLASS,smooth(.65,1,depth));
  return blend(sandShelf,SUNLIT,smooth(.83,1,r)*(.18+.11*broad));
 }
 const body=blend(DEEP,MID,smooth(.18,.78,depth));
 const shallows=blend(body,SHALLOW,smooth(.67,.992,depth));
 // A little ochre reflects the silt beneath walkable shallows. It is broad
 // pigment, rather than a new glint/foam layer or transparent vertex alpha.
 return blend(shallows,SUNLIT,smooth(.79,.992,r)*(.10+.09*broad));
}

export function paintLakeRipples(context,size=256,{art=false}={}){
 context.clearRect(0,0,size,size);
 // Keep the original 65 strokes. Copies crossing a tile edge are subpaths
 // of the same stroke, so RepeatWrapping has no clipped bright/dark seams.
 for(let i=0;i<65;i++){
  const x=scatter(i*2+1)*size,y=scatter(i*2+2)*size;
  // Group broad, broken strokes into wind lanes; keep the fine distant glints.
  const wind=art&&i%5<2;
  const halfWidth=wind?14+(i%7)*2.25:5+(i%7)*1.8,height=wind?2.1+(i%4)*.48:1.05+(i%4)*.35;
  const tilt=-.11+Math.sin(i*2.3)*.035;
  const width=.75+(i%3)*.28;
  const reach=halfWidth+height+width*2;
  const shiftsX=[0],shiftsY=[0];
  if(x-reach<0)shiftsX.push(size);
  if(x+reach>size)shiftsX.push(-size);
  if(y-reach<0)shiftsY.push(size);
  if(y+reach>size)shiftsY.push(-size);
  context.beginPath();
  for(const dx of shiftsX)for(const dy of shiftsY){
   const cx=x+dx,cy=y+dy;
   context.moveTo(cx-halfWidth,cy-halfWidth*tilt);
   context.bezierCurveTo(cx-halfWidth*.65,cy-height-halfWidth*tilt*.5,
    cx-halfWidth*.28,cy-height*.72,cx,cy-height*.55);
   context.bezierCurveTo(cx+halfWidth*.25,cy-height*.52,
    cx+halfWidth*.68,cy+height*.25+halfWidth*tilt*.5,
    cx+halfWidth,cy+halfWidth*tilt);
  }
  context.strokeStyle=art?
   (wind?'rgba(181,231,211,.44)':i%3===0?'rgba(255,230,174,.60)':'rgba(220,249,241,.43)'):
   i%4===0?'rgba(255,247,213,.27)':
   i%3===0?'rgba(222,247,238,.19)':'rgba(239,255,247,.14)';
  context.lineWidth=wind?width*1.35:width;context.stroke();
 }
}

// Paint into the existing 1280px terrain map, never onto the water or an
// extra overlay. These colours live in sRGB, the format of the ground canvas.
export const NARACHE_BANK_PAINT_OUTER_RADIUS=1.29;
const SHORE_WET=[67,79,67],SHORE_SAND=[174,150,106];
const SHORE_SILT=[128,115,81],SHORE_FLATS=[190,170,120];
const SHORE_STONE=[[94,97,89],[145,145,129],[198,181,144]];

export function paintLakeBankPixel(x,z,radius,base){
 if(radius>=NARACHE_BANK_PAINT_OUTER_RADIUS)return base;
 // Long headlands and shorter indentations vary the width of the bank.
 // Use world metres so pebble proportions stay the same as the sphere resizes.
 const reach=.62*Math.sin(x*.77+z*.51)+.38*Math.cos(x*.43-z*1.03);
 const tongues=.57*Math.cos(x*1.05-z*.73)+.43*Math.sin(x*1.67+z*.99);
 const radial=radius+reach*.053+tongues*.027;
 // Lock onto the base atlas before the last metre, even where an embayment
 // extends the sand. The ease has zero slope at the end of each tongue.
 const fringe=smooth(1.213,NARACHE_BANK_PAINT_OUTER_RADIUS,radius);
 const meadow=1-(1-smooth(1.055,1.245,radial))*(1-fringe);
 if(meadow===1)return base;

 const silt=smooth(.933,1.043,radius+reach*.025+tongues*.012);
 const dry=smooth(.99,1.125,radial);
 const fleck=scatter(Math.imul(Math.floor(x*19),131071)^Math.floor(z*19))-.5;
 const sediment=Math.sin((radius+reach*.021)*68+1.35*tongues);
 const bars=smooth(.12,.83,sediment)*silt*(1-dry)*(.38+.27*reach+.18*tongues);
 const deposits=smooth(.20,.72,.44+.38*reach+.22*tongues)*
  smooth(.962,1.012,radius)*(1-smooth(1.13,1.255,radius));

 // A stone gets a small contact shadow and a lighter, bevelled shoulder.
 // Sparse clustered cells with differing aspect and angle, not dots in rows.
 const gx=x*1.40,gz=z*1.40,ix=Math.floor(gx),iz=Math.floor(gz);
 const id=Math.imul(ix,715159)^Math.imul(iz,157483);
 const pebble=scatter(id);
 let stone=0,shadow=0,lit=0;
 if(deposits>.02&&pebble>.31){
  const u=gx-ix-(.39+.22*scatter(id^0x2993));
  const v=gz-iz-(.39+.22*scatter(id^0x2317));
  const turn=scatter(id^0x364c)*Math.PI*2;
  const along=u*Math.cos(turn)+v*Math.sin(turn);
  const across=-u*Math.sin(turn)+v*Math.cos(turn);
  const spread=.14+.25*pebble;
  const bevel=Math.max(Math.abs(along),Math.abs(across)*1.46)*.68+
   Math.hypot(along,across)*.32;
  stone=(1-smooth(spread*.68,spread,bevel))*(.60+.39*deposits);
  shadow=(1-smooth(spread*.75,spread*1.26,
   Math.hypot((u-.022)*.87,(v-.051)*1.14)))*(.23+.22*deposits);
  lit=clamp01(.60+(u+v)*1.85);
 }
 const slate=SHORE_STONE[Math.min(2,Math.floor(pebble*3))];
 return [0,1,2].map(i=>{
  let value=SHORE_WET[i]+(SHORE_SILT[i]-SHORE_WET[i])*silt;
  value+=(SHORE_SAND[i]-value)*dry;
  value+=(SHORE_FLATS[i]-value)*bars;
  value+=(fleck*7+tongues*3)*(1-i*.11);
  value*=1-shadow*.30;
  value+=(slate[i]+(lit-.45)*22-value)*stone;
  return Math.round(value+(base[i]-value)*meadow);
 }).concat(255);
}
