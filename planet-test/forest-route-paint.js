// Route-wide painterly material pass. Called only while creating ground
// pixels, never by the render loop. The existing sphere, trail and contacts
// remain the authority for positions. RGB values here are sRGB [0,255].
const sat=t=>Math.max(0,Math.min(1,t));
const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
export function paintForestRoute(rgb,{lon,road,patch,medium,dry,wet,broad,fine,cross,canopy}){
 // Fade in beyond the existing high-resolution village seam and go back to
 // the old colour at the ends. Stay within the same realm of the old mask.
 const envelope=smooth(.316,.43,lon)*(1-smooth(1.37,1.51,lon));
 if(envelope<.001)return rgb;
 const scuffed=road.wear*smooth(.25,.78,.46*medium+.38*patch+.16*fine);
 const damp=road.wear*smooth(.22,.80,.55*wet+.25*broad+.20*medium);
 // Warm, compacted sandstone; the darker crushed soil runs in broken ruts.
 // Baked brightness is kept separate from dynamic fog, sun and actor light.
 const packed=[130+31*dry+11*medium,98+26*dry+9*medium,68+21*dry+9*medium];
 const groove=[87+17*cross,73+14*cross,61+12*cross];
 const rut=damp*(.26+.54*road.ruts);
 const silt=road.edge*smooth(.37,.72,.63*patch+.37*fine)*.49;
 const ochre=[151+18*medium,113+12*medium,74+9*fine];
 // Turn the road shoulder into an uneven transition: pale scuffed edges
 // give way to oil-green moss islands and copper leaf beds, not green paint.
 const grass=(1-road.wear)*smooth(.33,.75,.53*wet+.29*cross+.18*medium);
 const rust=(1-road.wear)*smooth(.36,.79,.63*patch+.23*fine+.14*dry);
 const moss=[61+22*fine,98+24*medium,67+15*cross];
 const leaf=[123+37*fine,82+22*medium,52+19*cross];
 const brokenShade=smooth(.09,.18,canopy)*.18*(1-road.wear*.63);
 return rgb.map((value,i)=>{
  let v=mix(value,packed[i],scuffed*.71);
  v=mix(v,groove[i],rut);
  v=mix(v,ochre[i],silt);
  v=mix(v,moss[i],grass*.68);
  v=mix(v,leaf[i],rust*(1-.64*grass)*.52);
  // Preserve cool soil undertones in deeper shade without hard splotches.
  v*=1-brokenShade*[1,.80,.60][i];
  return mix(value,v,envelope);
 });
}
