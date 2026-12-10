// Art-only draft: reassign distant fern slots to visible groups along the
// route; all tree anchors, hitboxes and mesh/instance budgets stay the same.
const DRIFTS=[
 // lon, side, near edge (m), spread (m), stalk scale
 [.442,1,4.4,4.2,.82], [.477,-1,4.2,4.8,.93],
 [.504,1,4.7,5.5,1.12], [.545,-1,4.2,6.0,1.22],
 [.583,1,4.5,6.3,1.31], [.624,-1,4.4,6.0,1.19],
 [.661,1,4.4,5.7,1.18], [.695,-1,4.7,6.5,1.06],
 [.729,1,4.4,6.3,.96], [.755,-1,4.3,4.5,.86]
];
const PER_DRIFT=8;
const lo=.42,hi=.81;
export function arrangeTrailUnderstory(rows,{trailLatitude,canPlant,radius=261}){
 if(!Number.isFinite(radius)||radius<=0)throw new RangeError('Invalid sphere radius');
 const available=rows.reduce((out,p,i)=>{
  if(p.lon>=lo&&p.lon<=hi&&Math.abs(p.lat-trailLatitude(p.lon))*radius>55)out.push(i);
  return out;
 },[]);
 const moved=new Map();
 let next=0;
 // Alternate between patches in the prefix so economy retains all the
 // major groups. The full-quality stand fills each cluster out gradually.
 for(let layer=0;layer<PER_DRIFT;layer++)for(let i=0;i<DRIFTS.length;i++){
  if(next>=available.length)break;
  const [lon,side,margin,spread,scale]=DRIFTS[i];
  const a=layer*2.399963229728653+i*1.71,rad=Math.sqrt(layer/PER_DRIFT);
  const x=lon+Math.sin(a)*rad*spread/radius;
  const plantSide=margin+(.72+.53*Math.cos(a))*rad*spread;
  const y=trailLatitude(x)+side*plantSide/radius;
  const size=scale*(.72+.35*Math.cos(a+1.3)**2);
  if(!canPlant(x,y,size))continue;
  const tint=.5+.4*Math.sin(a*i+.2);
  moved.set(available[next++],{lon:x,lat:y,size,tint,yaw:a});
 }
 // Ground-detail quality uses a monotonic prefix. Interleave the new
 // patches with legacy rows rather than front-loading all the greenery.
 const planted=[...moved.values()];
 const old=rows.filter((_,i)=>!moved.has(i));
 const merged=[];
 for(let i=0,j=0;i<old.length||j<planted.length;){
  if(j<planted.length&&(i>=old.length||i>=j*2))merged.push(planted[j++]);
  else merged.push(old[i++]);
 }
 return merged;
}
