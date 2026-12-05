// NexGameWorld: deterministic baked meadow soil and organically feathered trails.
// All surface changes are visual only: no new geometry, height or collision.
import {r2MeadowGrade} from './planet-test/r2-materials.js?v=1';
import {paintVillageGround} from './planet-test/art-world-grade.js?v=1';
const clamp01=v=>Math.max(0,Math.min(1,v));
const smooth=(a,b,v)=>{const t=clamp01((v-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*clamp01(t);
function hash(x,z){let n=Math.imul(x,374761393)^Math.imul(z,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),u=smooth(0,1,x-ix),v=smooth(0,1,z-iz);return (hash(ix,iz)*(1-u)+hash(ix+1,iz)*u)*(1-v)+(hash(ix,iz+1)*(1-u)+hash(ix+1,iz+1)*u)*v}
export function prepareLandscapeRoutes(segments=[]){
 return segments.filter(s=>Number.isFinite(s.ax)&&Number.isFinite(s.az)&&
  Number.isFinite(s.bx)&&Number.isFinite(s.bz)).map(s=>({
  ...s,dx:s.bx-s.ax,dz:s.bz-s.az,length2:Math.max(.00001,
   (s.bx-s.ax)**2+(s.bz-s.az)**2),width:Math.max(.6,s.width||3.5),
  minX:Math.min(s.ax,s.bx)-6,maxX:Math.max(s.ax,s.bx)+6,
  minZ:Math.min(s.az,s.bz)-6,maxZ:Math.max(s.az,s.bz)+6
 }));
}
// Local tint for the village atlas. The radial fade ends before the
// 68m woodland feather; the shore retains its own sand and reed palette.
function naracheMeadowMask(x,z,shore){
 const radius2=x*x+z*z;
 if(radius2>=63*63)return 0;
 let mask=1-smooth(44*44,63*63,radius2);
 if(shore&&Math.abs(x-shore.x)<shore.radiusX*1.65&&Math.abs(z-shore.z)<shore.radiusZ*1.65){
  const u=(x-shore.x)/shore.radiusX,v=(z-shore.z)/shore.radiusZ;
  mask*=smooth(1.33**2,1.65**2,u*u+v*v);
 }
 return mask;
}
export function landscapeGroundPixel(x,z,preparedRoutes=[],{r2=false,art=false,naracheMeadow=null}={}){
 // World-space frequencies, so quality remains consistent when map resolution
 // changes and the old grass/earth colour bands never repeat like a tiled rug.
 const broad=noise(x*.057,z*.057),clump=noise(x*.18+31,z*.18-17);
 const mineral=noise(x*.38-19,z*.38+37),moisture=noise(x*.092+11,z*.092-27);
 const flecks=noise(x*1.45+17,z*1.45+7),grit=noise(x*4.15-12,z*4.15+35);
 const dry=smooth(.29,.77,broad*.58+clump*.42);
 const damp=smooth(.32,.74,moisture*.73+(1-mineral)*.27);
 const earth=smooth(.38,.69,clump*.47+mineral*.39+(1-broad)*.14);
 const moss=smooth(.38,.75,moisture*.45+broad*.32+(1-mineral)*.23);
 // Character-sized patches of living grass, decomposing leaf litter and
 // ochre mineral soil. Small colour variation is baked, never alpha-blended.
 let r=mix(93,127,dry),g=mix(112,123,dry),b=mix(61,66,dry);
 const soil=.16+.58*earth*(1-.22*moss);
 r=mix(r,132,soil);g=mix(g,94,soil);b=mix(b,65,soil);
 const wetMoss=.37*moss*(1-.42*earth);
 r=mix(r,74,wetMoss);g=mix(g,105,wetMoss);b=mix(b,61,wetMoss);
 const faded=(clump*.6+mineral*.4);
 const litter=smooth(.54,.8,faded)*(.16+.26*dry);
 r=mix(r,145,litter);g=mix(g,103,litter);b=mix(b,62,litter);
 // Tangled grass tips and rough soil micro-grain.
 const grain=(flecks-.5)*16+(grit-.5)*11;
 r+=grain;g+=grain*.83;b+=grain*.63;
 const paintApproach=art&&x>13&&x<67;
 let worn=0,roadEdge=0,approachDistance=Infinity;
 for(const seg of preparedRoutes){
  // Bounding-box rejection keeps startup cheap even with smoothed roads.
  if(x<seg.minX||x>seg.maxX||z<seg.minZ||z>seg.maxZ)continue;
  const t=clamp01(((x-seg.ax)*seg.dx+(z-seg.az)*seg.dz)/seg.length2);
  const d=Math.hypot(x-seg.ax-seg.dx*t,z-seg.az-seg.dz*t);
  if(paintApproach&&seg.forestApproach&&d<approachDistance)approachDistance=d;
  // Eroded, scalloped verges replace the old uniform strip width.
  const edge=(clump-.5)*.95+(mineral-.5)*.42+
   (flecks-.5)*.17;
  const path=1-smooth(seg.width*.32,seg.width*.99,d+edge);
  if(path>worn){worn=path;roadEdge=d;}
 }
 if(worn>.001){
  const dusty=smooth(.30,.8,mineral*.51+(1-moisture)*.49);
  const mud=smooth(.57,.82,moisture*.55+clump*.45);
  const gravel=(grit-.5)*14+(flecks-.5)*10;
  // A walked-down middle, a pair of faint wheel/rain ruts, dry shoulders.
  const pairedRuts=Math.exp(-Math.pow((roadEdge-1.14)/.24,2))*.11;
  const midWear=(1-smooth(0,1.1,roadEdge))*.085;
  const roadDry=mix(129,159,dusty)+gravel-midWear*28-pairedRuts*32;
  const roadGreen=mix(106,132,dusty)+gravel*.76-midWear*19-pairedRuts*21;
  const roadBlue=mix(73,92,dusty)+gravel*.54-midWear*12-pairedRuts*14;
  const darkMud=worn*mud*.21;
  r=mix(r,roadDry,worn);g=mix(g,roadGreen,worn);b=mix(b,roadBlue,worn);
  r=mix(r,78,darkMud);g=mix(g,76,darkMud);b=mix(b,62,darkMud);
  const pebble=worn*smooth(.915,.992,hash(Math.floor(x*3.8),Math.floor(z*3.8)));
  r+=pebble*23;g+=pebble*23;b+=pebble*19;
 }
 const base=r2?r2MeadowGrade([r,g,b],{worn,earth,moss,dry,moisture,clump}):[r,g,b];
 const painted=art?paintVillageGround(base,{worn,earth,moss,dry,moisture,clump,
  mineral,flecks,grit,roadEdge}):null;
 const rgb=art?painted.map((v,i)=>v*.88+base[i]*.12):base;
 // A lived-in meadow: spring-green mats in the hollows, worn straw-coloured
 // breaks and small directional grass streaks. Reuse the soil noise signals,
 // so only one extra low-frequency sample is needed in the painted interior.
 if(art&&naracheMeadow&&worn<.96&&approachDistance>5.2){
  const land=naracheMeadowMask(x,z,naracheMeadow.shore)*(1-smooth(.02,.96,worn));
  if(land>.001){
   const weave=noise(x*1.58+z*.44+17,z*.72-13);
   const lush=smooth(.34,.72,moisture*.45+broad*.34+clump*.21);
   const fresh=land*lush*(.32+.24*weave)*(1-.69*earth);
   const bare=land*smooth(.37,.79,(1-moisture)*.39+clump*.34+mineral*.27)*
    (.34+.21*dry)*(1-.65*lush);
   const seed=land*Math.max(0,1-bare*1.3)*smooth(.58,.88,weave*.63+flecks*.37);
   const scale=(weave-.5)*8+seed*9;
   rgb[0]=mix(mix(rgb[0],153+9*weave,bare),69+12*weave,fresh)+scale*.86*land;
   rgb[1]=mix(mix(rgb[1],113+12*weave,bare),135+17*weave,fresh)+scale*land;
   rgb[2]=mix(mix(rgb[2],65+8*weave,bare),55+8*weave,fresh)+scale*.55*land;
  }
 }

 // Only the eastern road to the forest. Fade back to the untouched surface
 // before the spherical entrance blend starts; keep the track width and UVs.
 if(approachDistance<5.2){
  const reach=smooth(13,23,x)*(1-smooth(56,67,x));
  const edgeBreak=(clump-.5)*.8+(mineral-.5)*.55+(flecks-.5)*.28;
  const d=approachDistance+edgeBreak;
  const edge=smooth(1.02,1.95,d)*(1-smooth(3.0,5.05,d));
  const compact=(1-smooth(.25,1.76,d))*worn;
  const rain=smooth(.3,.72,moisture*.62+.38*mineral);
  const clay=smooth(.27,.72,clump*.44+mineral*.56);
  // Worn mineral centre, irregular grass fingers and ochre crumbs along
  // the shoulders. Flecks are bakes of the existing world-space signals.
  const aggregate=(flecks-.5)*13+(grit-.5)*7;
  const chips=smooth(.69,.93,flecks*.73+grit*.27);
  const packed=compact*(.72+.28*clay),verge=edge*(.38+.62*clay);
  const mottling=(mineral-.5)*13+(clump-.5)*10;
  // Sparse gravel in uneven drifts at the shoulder. One low-frequency
  // grain sample per painted texel, not an extra overlay or fine screen noise.
  const shingle=noise(x*1.72-3,z*2.35+9);
  const stones=(smooth(.67,.89,shingle)*22-smooth(.61,.86,1-shingle)*10)
   *edge*(.5+.5*clay);
  const n=reach*(aggregate*(.4*compact+.32*edge)+chips*9*edge+stones+mottling*packed);
  rgb[0]+=reach*(packed*(10+15*clay-9*rain)+verge*(8*clay-8*(1-clay)))+n;
  rgb[1]+=reach*(packed*(1+6*clay-10*rain)+verge*(10-6*rain))+n*.83;
  rgb[2]+=reach*(packed*(-7+10*rain)+verge*(-3+8*moisture))+n*.60;
 }
 return [Math.round(Math.max(0,Math.min(255,rgb[0]))),
  Math.round(Math.max(0,Math.min(255,rgb[1]))),
  Math.round(Math.max(0,Math.min(255,rgb[2]))),255];
}
export function createLandscapeMap(THREE,segments,size=1024,{r2=false,art=false,edgePaint=null,surfacePaint=null,naracheMeadow=null}={}){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const context=canvas.getContext('2d'),image=context.createImageData(size,size),pixels=image.data;
 const prepared=prepareLandscapeRoutes(segments),style={r2,art,naracheMeadow};
 for(let py=0;py<size;py++)for(let px=0;px<size;px++){
  const x=(px+.5)/size*190-95,z=(py+.5)/size*190-95;
  const original=landscapeGroundPixel(x,z,prepared,style);
  // Only the narrow eastern edge of the existing starting terrain needs
  // cross-biome painting; 99% of the baked map follows the original path.
  const pixel=edgePaint&&x>49&&x*x+z*z>68*68
   ?edgePaint(x,z,original):original;
  pixels.set(surfacePaint?surfacePaint(x,z,pixel):pixel,(py*size+px)*4);
 }
 context.putImageData(image,0,0);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 map.name='NexGameWorld natural mineral meadow and continuous trails';
 map.generateMipmaps=true;return map;
}

export function createSkyMap(THREE){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
 const c=canvas.getContext('2d'),gradient=c.createLinearGradient(0,0,0,256);
 gradient.addColorStop(0,'#527eb0');gradient.addColorStop(.28,'#9ac0d0');
 gradient.addColorStop(.48,'#d2d9ce');gradient.addColorStop(.53,'#d2d9ce');gradient.addColorStop(1,'#9fa986');
 c.fillStyle=gradient;c.fillRect(0,0,512,256);
 // Small, soft cloud banks, baked into the sky rather than transparent meshes.
 for(let i=0;i<14;i++){
  const x=25+hash(i,7)*460,y=58+hash(i,13)*39,rx=15+hash(i,19)*26,ry=2+hash(i,23)*4;
  c.save();c.translate(x,y);c.scale(rx,ry);
  const cloud=c.createRadialGradient(0,0,0,0,0,1);cloud.addColorStop(0,'rgba(255,249,225,.24)');cloud.addColorStop(1,'rgba(255,249,225,0)');
  c.fillStyle=cloud;c.fillRect(-1,-1,2,2);c.restore();
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.mapping=THREE.EquirectangularReflectionMapping;
 map.name='Painted daylight sky';return map;
}
