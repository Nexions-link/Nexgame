import {EXPEDITION_SCOUT,EXPEDITION_SITES} from './expedition-quest.js';
import {FOREST_CAMP,forestLocalPoint,forestTrailLatitude} from './whispering-forest.js';

const LAST=EXPEDITION_SITES.at(-1).lon+.06;
const pad=23,north=28,west=EXPEDITION_SCOUT.x-12,worldWidth=149;
const unit=294/worldWidth;
const point=({x,z})=>[(pad+(x-west)*unit).toFixed(1),((north-z)*unit+12).toFixed(1)];
const trace=Array.from({length:25},(_,i)=>{
 const lon=FOREST_CAMP.lon+(LAST-FOREST_CAMP.lon)*i/24;
 return point(forestLocalPoint(lon,forestTrailLatitude(lon))).join(',');
}).join(' ');
// The dashed references are straight bearings, not traversable paths.
const marks=EXPEDITION_SITES.map((s,i)=>({
 label:s.title,key:String(i+1),at:point(s),branch:point(forestLocalPoint(s.lon,forestTrailLatitude(s.lon)))
}));
export function drawDutyWatchMap(doc){
 const ns='http://www.w3.org/2000/svg';
 const node=(name,attrs={})=>{
  const n=doc.createElementNS(ns,name);
  for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value);
  return n;
 };
 const map=node('svg',{viewBox:'0 0 360 181',role:'img','aria-label':'Карта Шепчущего леса: стоянка, основная тропа и три ориентира'});
 map.append(node('rect',{x:1,y:1,width:358,height:179,rx:10,fill:'#d6c498',stroke:'#9a8358'}));
 // Stylized tree groups add a sense of the woodland; only the numbered marks
 // are geographic, and the background neither implies obstacles nor paths.
 const trees=node('g',{fill:'#647558',opacity:'.43'});
 const groves=[[64,51],[79,45],[104,113],[131,101],[146,118],[151,40],[173,47],[192,38],[215,104],[232,118],[253,108],[261,44],[286,59],[319,111],[328,119]];
 for(const [i,[x,y]] of groves.entries()){
  const w=i%3+4,h=11+i%4*3;
  trees.append(node('path',{d:`M${x},${y-h} L${x+w},${y-3} H${x+2} V${y} H${x-1} V${y-3} H${x-w} Z`}));
 }
 map.append(trees);
 const route={points:trace,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
 map.append(node('polyline',{...route,stroke:'#6f4f32','stroke-width':7}),
  node('polyline',{...route,stroke:'#f3d9a2','stroke-width':3}));
 for(const m of marks){
  const [x,y]=m.at,[bx,by]=m.branch;
  map.append(node('path',{d:`M${bx},${by} L${x},${y}`,fill:'none',stroke:'#536854','stroke-width':1.4,'stroke-dasharray':'3 4'}));
 }
 const [cx,cy]=point(EXPEDITION_SCOUT);
 map.append(node('circle',{cx,cy,r:11,fill:'#f2dcaa',stroke:'#77593e','stroke-width':1.5}));
 map.append(node('path',{d:`M${+cx-6},${+cy+4} l6,-10 6,10 Z M${cx},${+cy-2} v6`,fill:'none',stroke:'#795639','stroke-width':1.6}));
 for(const {at:[x,y],key} of marks){
  map.append(node('circle',{cx:x,cy:y,r:10,fill:'#335951',stroke:'#f7e4b7','stroke-width':1.4}));
  const text=node('text',{x,y:+y+4,'text-anchor':'middle',fill:'#fff2d1','font-family':'system-ui','font-size':12,'font-weight':750});
  text.textContent=key;map.append(text);
 }
 const northLabel=node('text',{x:332,y:29,'text-anchor':'middle',fill:'#513a27','font-family':'system-ui','font-weight':750,'font-size':13});
 northLabel.textContent='С';
 map.append(node('path',{d:'M332,35 L337,49 L332,46 L327,49 Z',fill:'#614630'}),northLabel);
 return {map,labels:marks.map(({label})=>label)};
}
