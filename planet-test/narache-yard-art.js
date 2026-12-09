// One original ground-colour pass for the start village, not a second map.
// The paths are worn by use between buildings; none affect navigation.
const saturate=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=saturate(t);return t*t*(3-2*t)};
const smooth=(a,b,t)=>ease((t-a)/(b-a));
const mix=(a,b,t)=>a+(b-a)*t;
function hash(x,z){
 let h=Math.imul(x,0x1f123bb5)^Math.imul(z,0x5f356495);
 h=Math.imul(h^(h>>>16),0x45d9f3b);
 return ((h^(h>>>16))>>>0)/4294967295;
}
function noise(x,z){
 const ix=Math.floor(x),iz=Math.floor(z),u=ease(x-ix),v=ease(z-iz);
 return mix(mix(hash(ix,iz),hash(ix+1,iz),u),mix(hash(ix,iz+1),hash(ix+1,iz+1),u),v);
}
// Local arcs end just outside the tent openings. The old through-roads
// remain the dominant, wider and slightly lighter network.
const walks=[
 [[-15,-2],[-12.6,.1],[-9.5,2.1],[-6.3,4.8],[-1.3,6.6]],
 [[2.3,3.8],[5,.4],[7.3,-4.2],[8.8,-10.9]],
 [[-1.6,8.2],[-5.7,10.2],[-9.5,12.6],[-11.3,14.4]],
 [[.1,10.5],[3.5,12.6],[7,14],[9.2,15.2]],
 [[-15.5,-4.4],[-16.9,-8.7],[-18.6,-14],[-20.8,-17.5]]
].flatMap(points=>points.slice(1).map(([bx,bz],i)=>{
 const [x,z]=points[i],dx=bx-x,dz=bz-z;
 return {x,z,dx,dz, inv:1/(dx*dx+dz*dz),left:Math.min(x,bx)-2.15,right:Math.max(x,bx)+2.15,
  back:Math.min(z,bz)-2.15,front:Math.max(z,bz)+2.15};
}));
const pads=[[-5.8,6.7,4.9,3.3,.80],[-14,-1.7,4.9,5.9,.76],
 [8.6,-11.2,2.6,2.65,.71],[-11.15,14.4,2.65,2.73,.72],[9.0,15.3,2.55,2.7,.74],[-20.9,-17.7,2.65,2.55,.70]];
const tents=[[11,-7,4.2],[-15,12,3.8],[13,16,3.4],[-23,-15,3]];
function influence(x,z){
 if(x<=-40||x>=21||z<=-27||z>=25)return 0;
 const boundary=(1-smooth(.74,1,((x+8)/32)**2+(z/25)**2));
 // Exclude the lake, its verge, and the separate east-road treatment.
 return boundary*(1-smooth(13,20,x));
}
function wornGround(x,z,clod,edge){
 let wear=0;
 for(const s of walks){
  if(x<s.left||x>s.right||z<s.back||z>s.front)continue;
  const t=saturate(((x-s.x)*s.dx+(z-s.z)*s.dz)*s.inv);
  const a=x-s.x-t*s.dx,b=z-s.z-t*s.dz;
  wear=Math.max(wear,.78*(1-smooth(.13,.74+edge*.99,a*a+b*b)));
 }
 for(const [px,pz,rx,rz,f] of pads){
  const u=(x-px)/rx,v=(z-pz)/rz;
  wear=Math.max(wear,f*(1-smooth(.19,.77+clod*.74,u*u+v*v)));
 }
 return wear;
}
export function paintNaracheYardPixel(x,z,pixel,land=1){
 const zone=influence(x,z)*land;
 if(zone<=0)return pixel;
 const clod=noise(x*.39+12,z*.38-50),edge=noise(x*.89-9,z*.78+15);
 const nap=noise(x*1.9+z*.8+2,z*1.25-64);
 const worn=wornGround(x,z,clod,edge);
 const grass=smooth(.28,.76,clod*.68+nap*.32);
 const road=smooth(7,39,pixel[0]-pixel[1]);
 const soil=worn*(.77+.22*edge)*(1-.83*road),greenMix=.44*(1-.83*road);
 let shade=0;
 for(const [cx,cz,r] of tents){
  const d=((x-cx)*(x-cx)+(z-cz)*(z-cz))/(r*r);
  const skirt=smooth(.55,.85,d)*(1-smooth(.95,1.84,d));
  shade=Math.max(shade,skirt*(.66+.34*edge));
 }
 const grain=(nap-.5)*12+(edge-.5)*9;
 // Tiny broken fragments with one lit lip and a darker face. These are
 // marks in the old canvas, not extra props and not a repeating texture.
 const u=x*2.35,v=z*2.75,ix=Math.floor(u),iz=Math.floor(v);
 const pebble=hash(ix+7,iz-43);
 let stone=0;
 if(pebble>.70){
  const px=u-ix-(.31+(pebble-.70)*1.25),pz=v-iz-.52;
  const d=px*px*1.65+pz*pz;
  const footprint=1-smooth(.012,.19,d);
  stone=footprint*(13-46*pz)*(.57+.43*clod)*Math.max(soil,road*.48);
 }
 const straw=smooth(.70,.90,nap)*smooth(.38,.62,edge)*8*(1-soil)*grass;
 stone+=straw;
 const r=mix(mix(pixel[0],102+13*clod,greenMix),132+12*edge,soil)+grain+stone-14*shade;
 const g=mix(mix(pixel[1],111+19*grass,greenMix),105+8*edge,soil)+.93*grain+.96*stone-12*shade;
 const b=mix(mix(pixel[2],62+10*clod,greenMix),74+8*edge,soil)+.75*grain+.78*stone-7*shade;
 return [Math.round(mix(pixel[0],r,zone)),Math.round(mix(pixel[1],g,zone)),
  Math.round(mix(pixel[2],b,zone)),pixel[3]];
}
// Sample only from the baked footprint during meadow construction/rebuild.
// Keep grass point order, seed and counts identical for all density presets.
export function naracheYardGrassWear(x,z){
 const zone=influence(x,z);if(zone<=0)return 0;
 const clod=noise(x*.39+12,z*.38-50),edge=noise(x*.89-9,z*.78+15);
 return zone*(.28+wornGround(x,z,clod,edge)*.72);
}
