// One geometry rule for the server and client. A valid seat is on dry ground,
// with reachable lake water in front of it. No client chooses a loot zone.
import {LAKE,lakeRadius,LAKE_SURFACE,startHeightAt} from './start-zone.js?v=64621';
import {canWalkCamp} from './sphere-physics.js?v=14';

export function fishingShore(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z)||lakeRadius(x,z)>1.17||
    startHeightAt(x,z)<=LAKE_SURFACE+.025||!canWalkCamp(x,z,.42,261))return null;
 const dx=LAKE.x-x,dz=LAKE.z-z,len=Math.hypot(dx,dz);
 if(len<5)return null;
 for(let distance=2.2;distance<=4.8;distance+=.2){
  const waterX=x+dx/len*distance,waterZ=z+dz/len*distance;
  if(lakeRadius(waterX,waterZ)<.985&&startHeightAt(waterX,waterZ)<LAKE_SURFACE-.13)
   return {x,z,waterX,waterZ,carpWeight:dz>Math.abs(dx)*.93?30:17};
 }
 return null;
}
