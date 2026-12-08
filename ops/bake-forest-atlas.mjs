// Reproducible original asset. No third-party art or runtime canvas bake.
import {createCanvas} from '@napi-rs/canvas';
import {writeFileSync} from 'node:fs';
import {FOREST_ATLAS as b} from '../planet-test/forest-terrain-atlas.js';
import {forestGroundPixel,buildForestGroundPixels,forestRoadProfile} from '../planet-test/forest-ground-texture.js';
import {createForestPropContactField} from './forest-prop-contact.mjs';
const propContact=createForestPropContactField();
const W=2048,H=1024,global=buildForestGroundPixels(W,H,{art:true,r2:true});
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,z,x)=>{const t=clamp((x-a)/(z-a));return t*t*(3-2*t)};
function oldPixel(lon,lat,c){
 const x=(lon+Math.PI/2)/(Math.PI*2)*W-.5,y=(.5-lat/Math.PI)*H-.5;
 const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy;
 const at=(dx,dy)=>global[((iy+dy)*W+ix+dx)*4+c];
 return (at(0,0)*(1-u)+at(1,0)*u)*(1-v)+(at(0,1)*(1-u)+at(1,1)*u)*v;
}
function hash(x,y){let h=Math.imul(x,374761393)^Math.imul(y,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
function detailedSoil(rgb,lon,lat){
 const x=261*lon*Math.cos(lat),z=261*lat,road=forestRoadProfile(lon,lat);
 // Layer metre-sized material forms over the shared base. Stable sizes mean
 // marks remain readable in portrait view, not a screen-full of small noise.
 const step=.84,cx=Math.floor(x/step),cy=Math.floor(z/step),seed=hash(cx,cy);
 const dx=x/step-cx-(.24+.52*hash(cx+7,cy)),dy=z/step-cy-(.24+.52*hash(cx,cy+9));
 const angle=hash(cx+2,cy+3)*Math.PI*2;
 const a=dx*Math.cos(angle)+dy*Math.sin(angle),c=dy*Math.cos(angle)-dx*Math.sin(angle);
 const embedded=seed>.70?1:0,slateSize=.19+.12*hash(cx+16,cy-7);
 const slate=(1-smooth(slateSize*.55,slateSize,Math.hypot(a,c*1.72)))*embedded;
 const slateEdge=(1-smooth(slateSize*.52,slateSize*.96,Math.hypot(a-.06,(c+.08)*1.61)))*embedded;
 const crumb=(1-smooth(.11,.24,Math.hypot(a+.09,c-.06)))*(seed<.18?1:0);
 const verge=smooth(2.2,6.8,road.dist);
 const woodland=smooth(.47,.80,lon);
 // Two skewed oak/beech leaf silhouettes, with a folded central vein.
 const bend=c+.61*a*a+.03*a;
 const leafMask=1-smooth(.085,.18,Math.abs(bend)*1.18+Math.abs(a)*.37);
 const leafTip=1-smooth(.28,.39,Math.abs(a));
 const leaf=leafMask*leafTip*(seed>.26&&seed<.70?1:0)*verge;
 const vein=1-smooth(.025,.069,Math.abs(bend));
 const turn=hash(cx+17,cy+6),leafTint=turn<.43?[55,24,1]:[42,35,13];
 const flattened=(1-smooth(.11,.24,Math.hypot(a*1.8,bend+.04)))*verge;
 const lace=woodland*(.5+.5*hash(Math.floor(x*.2),Math.floor(z*.2)));
 const strength=smooth(.34,.48,lon)*(1-smooth(1.38,1.50,lon));
 return rgb.map((v,i)=>i===3?255:Math.max(0,Math.min(255,v+strength*(
  slate*[33,32,28][i]*(.35+.65*road.wear)-slateEdge*16-crumb*14+
  leafTint[i]*leaf*(.50+.32*vein+.30*lace)-flattened*leaf*11))));
}
const canvas=createCanvas(b.width,b.height),ctx=canvas.getContext('2d');
const image=ctx.createImageData(b.width,b.height);
for(let y=0;y<b.height;y++)for(let x=0;x<b.width;x++){
 const lon=b.west+(x+.5)/b.width*(b.east-b.west);
 const lat=b.north-(y+.5)/b.height*(b.north-b.south);
 const soil=detailedSoil(forestGroundPixel(lon,lat,{art:true,r2:true}),lon,lat);
 // G-29 stays entirely offline: the existing local atlas receives contact
 // depth beneath the props visible in both balanced and high quality.
 // Apply after soil detail so bright gravel cannot erase a grounded edge,
 // and before the original edge blend so the atlas seam stays unchanged.
 const depth=propContact.sample(lon,lat,{roadWear:forestRoadProfile(lon,lat).wear});
 const rgb=soil.map((v,c)=>c===3?255:v*(1-depth));
 // Two complete globe cells at the perimeter match the old filtered atlas.
 const edge=Math.min(lon-b.west,b.east-lon,lat-b.south,b.north-lat);
 const blend=smooth(.035,.075,edge);
 const i=(y*b.width+x)*4;
 for(let c=0;c<3;c++)image.data[i+c]=Math.round(oldPixel(lon,lat,c)*(1-blend)+rgb[c]*blend);
 image.data[i+3]=255;
}
ctx.putImageData(image,0,0);
const out=new URL('../planet-test/assets/terrain/forest-ground-v64670.webp',import.meta.url);
writeFileSync(out,canvas.toBuffer('image/webp',85));
console.log('Baked local forest atlas',b.width,b.height,
 'rocks',propContact.anchors.filter(p=>p.kind==='rock').length,
 'shrubs',propContact.anchors.filter(p=>p.kind==='shrub').length);
