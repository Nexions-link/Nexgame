// Art direction for a single walk: the sandstone gate keeps warm dust,
// the low grove has dark root banks, and dry ground leads out to the scout
// camp. No new geometry, texture samples, scene objects or gameplay state.
const unit=v=>Math.max(0,Math.min(1,v));
const ease=(a,b,v)=>{const t=unit((v-a)/(b-a));return t*t*(3-2*t);};
export const routeArtExtent=(lon,dist)=>ease(.429,.505,lon)*
 (1-ease(.874,.955,lon))*(1-ease(13,24,Math.abs(dist)));
export const routeShadeBend=lon=>ease(.482,.574,lon)*(1-ease(.700,.792,lon));
export const routeClearingBend=lon=>ease(.715,.804,lon)*(1-ease(.871,.945,lon));

export function composeForestRouteGround(rgb,{lon,lat,center,wear,medium,patch,wet,grit,cross}){
 const flank=(lat-center)*261,dist=Math.abs(flank);
 const region=routeArtExtent(lon,dist);
 if(region<=.001)return rgb;
 const grove=routeShadeBend(lon),camp=routeClearingBend(lon);
 // Winding, broken 2–5 m shapes remain readable with the economy atlas:
 // the centre is a walked track with two irregular shallow gutters.
 const broken=.55*medium+.31*patch+.14*cross;
 const edge=ease(1.35,3.35,dist+(patch-.5)*1.27)*(1-ease(5.0,8.4,dist));
 const grooveCenter=(flank<0?1.20:1.55)+(medium-.5)*.96;
 const groove=(1-ease(.25,1.04,Math.abs(dist-grooveCenter)))*
  (.2+.8*ease(.33,.70,broken));
 const dampSoil=grove*wear*(.20+.72*groove)*(.67+.33*wet);
 const gravel=camp*wear*ease(.40,.74,.65*medium+.23*grit+.12*cross)*.61;
 const bank=edge*ease(.29,.67,.56*patch+.44*medium)*(.34+.32*grove);
 const washed=[93+25*grit,78+24*grit,61+19*grit];
 const gravelTone=[166+26*grit,143+26*grit,107+25*grit];
 const bankTone=[75+23*cross+13*camp,91+16*cross+5*camp,53+15*medium];
 return rgb.map((c,i)=>{
  let v=c+(washed[i]-c)*dampSoil;
  v+=(gravelTone[i]-v)*gravel;
  v+=(bankTone[i]-v)*bank;
  return c+(v-c)*region;
 });
}
// Atmosphere follows the traveller through the same beats, not a switch
// applied to the entire forest. Near clarity leaves scouting silhouettes
// readable. The player and the strength of their light aren't modified.
export function forestRouteAir(lon,flankMetres){
 const w=routeArtExtent(lon,flankMetres);
 return w*(.58*routeShadeBend(lon)+.84*routeClearingBend(lon));
}
