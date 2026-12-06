// One closed, indexed skin surface: fingers share the web with the palm,
// and the opposable thumb is sewn into a real opening in the palm wall.
// The four authored poses use the same local wrist and weapon anchors.
const PI=Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,s)=>a.map(v=>v*s);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const average=points=>mul(points.reduce(add,[0,0,0]),1/points.length);

function spline(points,t){
 const s=clamp(t)*(points.length-1),i=Math.min(points.length-2,Math.floor(s)),x=s-i,x2=x*x,x3=x2*x;
 const p=points[i],q=points[i+1],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+2)];
 return p.map((v,k)=>(2*x3-3*x2+1)*v+(x3-2*x2+x)*.43*(q[k]-a[k])+
  (-2*x3+3*x2)*q[k]+(x3-x2)*.43*(b[k]-v));
}

// Winding follows each shared directed edge and then the signed volume.
// This keeps normals consistent at the finger webs, thumb and split cheek.
function orientedSurface(pos,faces){
 const edges=new Map();
 for(let i=0;i<faces.length;i++){
  const face=faces[i];
  for(let k=0;k<3;k++){
   const a=face[k],b=face[(k+1)%3],key=Math.min(a,b)+':'+Math.max(a,b);
   const adjacent=edges.get(key)||[];adjacent.push([i,a<b]);edges.set(key,adjacent);
  }
 }
 const graph=faces.map(()=>[]);
 for(const sides of edges.values()){
  if(sides.length!==2)throw new Error('Unclosed hand surface');
  const [[a,forward],[b,reverse]]=sides,flip=forward===reverse;
  graph[a].push([b,flip]);graph[b].push([a,flip]);
 }
 const signs=new Int8Array(faces.length),stack=[0];signs[0]=1;
 while(stack.length){
  const i=stack.pop();
  for(const [j,flip] of graph[i]){
   const sign=flip?-signs[i]:signs[i];
   if(signs[j]===sign)continue;
   if(signs[j])throw new Error('Non-orientable hand surface');
   signs[j]=sign;stack.push(j);
  }
 }
 if(signs.some(x=>x===0))throw new Error('Disconnected hand surface');
 let volume6=0;
 for(let i=0;i<faces.length;i++) {
  const [a,b,c]=faces[i];volume6+=signs[i]*dot(pos[a],cross(pos[b],pos[c]));
 }
 return faces.flatMap(([a,b,c],i)=>signs[i]*volume6>0?[a,b,c]:[a,c,b]);
}

const RING_PROFILE=[.70,.96,1.04,.94,.87,.96,.78,.85,.67,.47];
const fingerWidths=[.024,.0255,.023,.0195];
const fingerLengths=[.145,.168,.153,.117];
const jointOffset=[-.006,-.013,-.009,.008];
const lanes=[-.103,-.080,-.054,-.027,0,.026,.052,.075,.096];
const rows=[
 // y, lateral width, lateral offset, dorsal and palmar depth, depth center
 [.136,.16,-.008,.019,.016,-.009],
 [.100,.39,-.010,.041,.035,-.004],
 [.069,.59,-.009,.060,.052,.005],
 [-.018,.76,-.006,.061,.059,-.006],
 [-.089,.98,-.002,.066,.059,-.009],
 [-.126,1.055,-.002,.056,.051,-.018],
 [-.158,1.02,0,.053,.044,-.029],
];
// Between the index finger and the middle finger, in drawing-hand space.
export const FLINT_STRING_CONTACT=Object.freeze([-.046,-.216,.052]);
export const FLINT_REST_FLEX=Object.freeze([
 [7,15,12],[9,18,14],[11,22,17],[15,26,19]
]);
export const FLINT_HAND_TRIANGLE_BUDGET=Object.freeze({detail:1020,distant:328});

export function sculptFlintHand(THREE,pose,side,detail){
 if(!['rest','fist','bow','string'].includes(pose)||Math.abs(side)!==1)throw new RangeError('Unknown hand pose');
 const p=[],c=[],f=[],fingerTips=[],fingerCenters=[];
 const stone=new THREE.Color(0xad8060),palm=new THREE.Color(0xb78a6c),nail=new THREE.Color(0xc9a187),
  fold=new THREE.Color(0xa57756),warm=new THREE.Color(0xb68566);
 const point=(v,tone)=>{const i=p.length;p.push(v);c.push(tone.r,tone.g,tone.b);return i;};
 const tri=(a,b,c)=>{f.push([a,b,c]);};
 const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
 const fist=pose==='fist'||pose==='bow',string=pose==='string';
 // Turn the actual gripping fingers around the perpendicular bow/handle;
 // the blend fades to zero at the wrist and the authored pivot stays put.
 function orient(v){
  let [x,y,z]=v;
  if(pose==='bow'){
   const fade=1-smooth(-.151,.083,y),a=PI*.5*fade;
   const dz=z-.074*fade;
   [x,z]=[x*Math.cos(a)-dz*Math.sin(a),x*Math.sin(a)+dz*Math.cos(a)+.015*fade];
   y+=.070*fade;
  }
  // Shape the inside of a closed grip against the actual shaft. Allow a
  // few millimetres of wrap compression, not the old fingers crossing it.
  if(fist){
   const bow=pose==='bow',dy=y+(bow?.10:.17),dr=bow?x:z-.074;
   const radius=Math.hypot(dy,dr),clearance=bow?.059:.074;
   if(radius<clearance&&radius>1e-8){
    const scale=clearance/radius;
    y=dy*scale-(bow?.10:.17);
    if(bow)x=dr*scale;else z=dr*scale+.074;
   }
  }
  return [side*x,y,z];
 }
 function paint(x,y,back,w=0){
  const vein=back?smooth(.22,.96,Math.cos((x+.044)*88+y*16))*.23*
   (1-smooth(-.089,.046,y)):0;
  const thenar=!back?.31*Math.exp(-((x+.063)**2)/.0012)*smooth(.045,-.072,y):0;
  const flex=!back?.43*(1-smooth(.002,.021,Math.abs(y+.127+x*.24))):0;
  return (back?stone:palm).clone().lerp(warm,thenar)
   .lerp(fold,vein+flex+w*.12);

 }
 const rowIndexes=detail?[0,1,2,3,4,5,6]:[0,3,6];
 const strips=rowIndexes.map(row=>{
  const [y,scale,cx,bd,pd,z]=rows[row],back=[],front=[];
  for(let i=0;i<lanes.length;i++){
   const x=lanes[i]*scale+cx,u=Math.min(1,Math.abs((x-cx)/(.105*scale)));
   const peak=(i%2===1&&row>=3?[0,0,0,0,.012,.017,.011][row]:0);
   const roll=x*.16*(row===4||row===5?1:0);
   const yy=y+(row===6?jointOffset[Math.min(3,Math.floor(i/2))]:roll);
   // Ball of the thumb, heel pad and a shallow crease through a cupped palm.
   const pad=(.022*Math.exp(-((x+.061)**2)/.00135)+.011*Math.exp(-((x-.066)**2)/.002))*smooth(.08,-.09,yy);
   const crease=(row===5?.011:0)*smooth(.96,.18,u);
   const backZ=z-bd*(1-.64*u*u)-peak,frontZ=z+pd*(1-.69*u*u)+pad-crease;
   back.push(point([x,yy,backZ],paint(x,yy,true)));
   front.push(point([x,yy,frontZ],paint(x,yy,false)));
  }
  const cheek=(i,amount)=>point(add(blend(p[back[i]],p[front[i]],.52),[amount*(row===0?.37:1),0,0]),paint(lanes[i],y,false,.48));
  return {back,front,left:detail&&row===3?null:cheek(0,-.013),right:cheek(8,.011)};
 });
 const thumbStart=detail?2:0,thumbEnd=detail?4:1;
 for(let i=0;i<strips.length-1;i++){
  const a=strips[i],b=strips[i+1];
  for(let j=0;j<8;j++){
   quad(a.back[j],a.back[j+1],b.back[j+1],b.back[j]);
   quad(a.front[j],a.front[j+1],b.front[j+1],b.front[j]);
  }
  if(i<thumbStart||i>=thumbEnd){
   quad(a.back[0],a.left,b.left,b.back[0]);quad(a.left,a.front[0],b.front[0],b.left);
  }
  quad(a.back[8],a.right,b.right,b.back[8]);quad(a.right,a.front[8],b.front[8],b.right);
 }
 const wrist=strips[0],wristCenter=point(average([p[wrist.left],p[wrist.right]]),stone);
 const wristRim=[...wrist.back,wrist.right,...[...wrist.front].reverse(),wrist.left];
 for(let i=0;i<wristRim.length;i++)tri(wristCenter,wristRim[i],wristRim[(i+1)%wristRim.length]);

 // Each finger begins exactly on the previous palm's skin vertices instead
 // of growing out of a second box. Adjacent fingers share two web edges.
 const last=strips.at(-1),web=[];
 for(let i=0;i<=8;i+=2){
  if(i===0){web.push(last.left);continue;}
  if(i===8){web.push(last.right);continue;}
  const v=blend(p[last.back[i]],p[last.front[i]],.57);v[1]+=.019;
  web.push(point(v,fold));
 }
 function sweep(ring,offsets,width,{thumb=false}={}){
  const starting=ring.map(i=>p[i]),center=average(starting),points=[center,...offsets.map(v=>add(center,v))];
  const initial=norm(sub(points[1],center)),ref=thumb?sub(starting[0],center):[0,0,-1];
  const makeFrame=axis=>{
   let dorsal=norm(sub(ref,mul(axis,dot(ref,axis))));
   if(!thumb){
    const lateral=norm(sub([1,0,0],mul(axis,axis[0])));
    dorsal=norm(cross(lateral,axis));
   }
   return [dorsal,norm(cross(dorsal,axis))];
  };
  const [startD,startX]=makeFrame(initial),flip=dot(startX,sub(starting[1],center))<0?-1:1;
  const n=ring.length,times=detail?[.10,.23,.36,.48,.60,.72,.81,.89,.954]:[.30,.73];
  let prev=ring;
  for(let k=0;k<times.length;k++){
   const t=times[k],v=spline(points,t),axis=norm(sub(spline(points,t+.012),spline(points,t-.012)));
   const [dorsal,lateral]=makeFrame(axis),radius=width*(detail?RING_PROFILE[k]:k===0?.97:.80);
   const row=[];
   for(let j=0;j<n;j++){
    const th=j*2*PI/n,sideR=Math.sin(th)*flip,backR=Math.cos(th);
    // Flatten the dorsal area at the last phalanx to carry the nail; the
    // fingertip remains round on the pad and tapers only at its very end.
    const tip=smooth(.68,.87,t),d=radiusedDorsal(backR,tip);
    const vtx=add(v,add(mul(dorsal,d*radius*.91),mul(lateral,sideR*radius)));
    const nailFacing=thumb?Math.max(0,-(vtx[2]-v[2])/radius):backR;
    const nailWeight=detail?smooth(.26,.86,nailFacing)*smooth(.69,.85,t)*(1-smooth(.95,1,t))*.94:0;
    const tones=stone.clone().lerp(warm,(1-smooth(.08,.38,Math.abs(backR-.75)))*.25)
      .lerp(palm,smooth(.06,.92,-backR)*.49)
      .lerp(fold,(1-smooth(0,.085,Math.abs(t-.60)))*smooth(.12,.95,-backR)*.31)
      .lerp(nail,nailWeight);
    row.push(point(vtx,tones));
   }
   for(let j=0;j<n;j++)quad(prev[j],prev[(j+1)%n],row[(j+1)%n],row[j]);
   prev=row;
  }
  const tip=point(points.at(-1),stone.clone().lerp(palm,.72));
  for(let j=0;j<n;j++)tri(prev[j],prev[(j+1)%n],tip);
  return tip;
 }
 function radiusedDorsal(backR,tip){return backR>0?lerp(backR,Math.min(.84,backR),tip):backR;}
 for(let i=0;i<4;i++){
  const j=i*2,ring=[last.back[j+1],last.back[j+2],web[i+1],last.front[j+2],
   last.front[j+1],last.front[j],web[i],last.back[j]];
  const L=fingerLengths[i],splay=[-.013,-.003,.006,.020][i];
  const base=average(ring.map(v=>p[v]));
  let offsets;
  if(fist){
   // A proper palmward curl: follow the near half of the shaft instead of
   // bending the proximal joint backward before the fingers reach it.
   const radial=[.100,.102,.101,.091][i];
   const start=-Math.atan2(base[1]+.17,.074-base[2]);
   const end=[2.92,2.95,2.83,2.54][i];
   offsets=[.16,.33,.51,.73,1].map((t,k)=>{
    const a=lerp(start,end,t),r=radial-(k===4?.008:0);
    return sub([base[0]+splay*t*.53,-.17-r*Math.sin(a),.074-r*Math.cos(a)],base);
   });
  }else if(string){
   // In the corrected world frame -X is up: index above the nock, middle
   // and ring beneath it, little finger relaxed. The hooks curl forward
   // around the string without planting the entire palm on the arrow.
   const x=base[0]+[-.010,.007,.006,.007][i],d=i===3?.036:0;
   offsets=[
    [.16,-.197+d,.002], [.49,-.235+d,.027],
    [.82,-.241+d,.061],[1,-.221+d,.080],[1,-.194+d,.080]
   ].map(([t,y,z])=>sub([lerp(base[0],x,t),y,z],base));
  }else{
   // Flex each phalanx toward the palm (+Z), not like straight strokes or
   // a hyperextended first knuckle. The bend angles are cumulative.
   let bend=0,y=0,z=0;
   offsets=[.44,.34,.22].map((fraction,j)=>{
    bend+=FLINT_REST_FLEX[i][j]*PI/180;
    y-=L*fraction*Math.cos(bend);z+=L*fraction*Math.sin(bend);
    return [splay*[.34,.73,1][j],y,z];
   });
  }
  fingerCenters.push(base);fingerTips.push(sweep(ring,offsets,fingerWidths[i]));
 }
 const a=strips[thumbStart],b=strips[thumbEnd],mid=detail?strips[thumbStart+1]:null;
 const thumbSocket=[a.back[0],a.left,a.front[0],...(mid?[mid.front[0]]:[]),
  b.front[0],b.left,b.back[0],...(mid?[mid.back[0]]:[])];
 const thumb=fist?[
  [-.054,-.032,.045],[-.077,-.081,.092],[-.054,-.126,.130],[-.013,-.15,.151],[.006,-.161,.145]
 ]:string?[[-.049,-.022,.029],[-.067,-.058,.048],[-.057,-.104,.061],[-.041,-.131,.059]]:
  [[-.050,-.033,.035],[-.070,-.090,.061],[-.063,-.134,.085],[-.043,-.172,.092]];
 sweep(thumbSocket,thumb,.033,{thumb:true});

 const mirrored=p.map(orient);
 const geometry=new THREE.BufferGeometry();
 geometry.setIndex(orientedSurface(mirrored,f));
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(mirrored.flat(),3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 geometry.userData.actorShared=true;
 geometry.userData.handPose=pose;
 geometry.userData.fingerTips=fingerTips;
 geometry.userData.fingerBases=fingerCenters.map(orient);
 if(geometry.index.count/3>(detail?FLINT_HAND_TRIANGLE_BUDGET.detail:FLINT_HAND_TRIANGLE_BUDGET.distant))
  throw new Error('Hand mesh exceeds mobile geometry budget: '+geometry.index.count/3);
 return geometry;
}
