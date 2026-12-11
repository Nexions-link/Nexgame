// North scout clearing, in a development-only scene until gameplay QA passes.
// One static opaque vertex-painted mesh; no colliders, shadows or textures.
import {NORTH_SCOUT_FORK,NORTH_SCOUT_CROSSING,NORTH_SCOUT_RIDGE_MARK,NORTH_SCOUT_SUPPLY}
 from './north-scout-survey.js?v=64685';
export function createNorthScoutClearingArt(THREE,{scene,radius,heightAt}){
 const pos=[],rgb=[],p=new THREE.Vector3(),tint=new THREE.Color();
 const timber=new THREE.Color('#856449'),iron=new THREE.Color('#5d6656');
 const cloth=new THREE.Color('#597967'),edge=new THREE.Color('#979269');
 const rope=new THREE.Color('#c0a472'),crate=new THREE.Color('#9c7951');
 const routeColors=['#edc576','#95c5a5'].map(x=>new THREE.Color(x));
 function frame(anchor,yaw=0){
  const c=Math.cos(anchor.lat),s=Math.sin(anchor.lat),l=Math.sin(anchor.lon),k=Math.cos(anchor.lon);
  const n=new THREE.Vector3(c*l,s,c*k),east=new THREE.Vector3(k,0,-l),south=new THREE.Vector3(s*l,-c,s*k);
  const x=east.clone().multiplyScalar(Math.cos(yaw)).addScaledVector(south,-Math.sin(yaw));
  const z=south.clone().multiplyScalar(Math.cos(yaw)).addScaledVector(east,Math.sin(yaw));
  return (a,b,d,out)=>{out.copy(n).multiplyScalar(radius).addScaledVector(x,a).addScaledVector(z,d).normalize();
   return out.multiplyScalar(radius+heightAt(out)+b);};
 }
 function tri(at,a,b,c,color,shade=1){
  for(const v of [a,b,c]){at(...v,p);pos.push(p.x,p.y,p.z);}
  tint.copy(color).multiplyScalar(shade);
  for(let i=0;i<3;i++)rgb.push(tint.r,tint.g,tint.b);
 }
 function quad(at,a,b,c,d,color,shade=1){
  tri(at,a,b,c,color,shade);tri(at,a,c,d,color,shade);
 }
 function box(at,x,y,z,w,h,d,color,grain=1){
  const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
  const a0=[a,c,f],a1=[a,c,g],b0=[b,c,f],b1=[b,c,g],t0=[a,e,f],t1=[a,e,g],u0=[b,e,f],u1=[b,e,g];
  quad(at,a0,a1,t1,t0,color,.75*grain);
  quad(at,b1,b0,u0,u1,color,.82*grain);
  quad(at,b0,a0,t0,u0,color,.68*grain);
  quad(at,a1,b1,u1,t1,color,.9*grain);
  quad(at,t0,t1,u1,u0,color,grain);
  quad(at,a1,a0,b0,b1,color,.55*grain);
 }
 // Fork: opposite panels share the post. They will carry readable labels in
 // the world UI; the scene-only study already distinguishes them by color.
 const fork=frame(NORTH_SCOUT_FORK,.30),post=-1.24;
 box(fork,post,1.02,-.20,.17,2.12,.19,timber);
 for(const [i,y] of [1.84,1.46].entries()){
  const side=i===0?1:-1,c=routeColors[i];
  box(fork,post+side*.31,y,-.19,.84,.22,.11,timber);
  tri(fork,[post+side*.72,y+.11,-.26],[post+side*.72,y-.11,-.26],[post+side*.95,y,-.26],c);
  box(fork,post+side*.47,y,-.25,.27,.055,.032,c);
 }
 // Tight plank crossing over a shallow wet seam, only a few metres long.
 // No walk-volume or solid wall is introduced. Tiny gaps avoid z-fighting.
 const crossing=frame(NORTH_SCOUT_CROSSING,2.56),water=new THREE.Color('#547569');
 const wetSilt=new THREE.Color('#64614b'),glint=new THREE.Color('#7b9481');
 const sections=[[-4.5,-.83,.08],[-3.65,-.69,.32],[-2.69,-.38,.50],[-1.60,.02,.57],
  [-.82,.11,.61],[.16,-.02,.58],[1.17,-.23,.54],[2.08,-.28,.45],
  [2.78,-.13,.37],[3.58,.40,.23],[4.32,.48,.06]];
 for(let i=1;i<sections.length;i++){
  const [x0,z0,w0]=sections[i-1],[x1,z1,w1]=sections[i];
  for(const [a,b,col,v] of [[-1.24,-.83,wetSilt,.033],[-.83,.83,water,.042],[.83,1.24,wetSilt,.033]])
   quad(crossing,[x0,v,z0+a*w0],[x0,v,z0+b*w0],[x1,v,z1+b*w1],[x1,v,z1+a*w1],
    col,.81+.13*Math.sin(i*1.3));
  if(i%3===1&&i>1&&i<9)quad(crossing,[x0+.2,.051,z0],[x0+.3,.051,z0+.033],
   [x1-.11,.051,z1+.075],[x1-.18,.051,z1+.034],glint,.98);
 }
 for(const [x,z,r] of [[-1.63,.67,.24],[-2.8,-.81,.15],[1.19,.44,.28],[2.23,-.67,.17],[2.68,.22,.21]]){
  const ring=Array.from({length:5},(_,i)=>[x+Math.cos(i*Math.PI*.4)*r,0,z+Math.sin(i*Math.PI*.4)*r]);
  for(let i=0;i<5;i++)tri(crossing,ring[i],ring[(i+1)%5],[x+.036,r*.59,z-.028],wetSilt,.81+i*.061);
 }
 // Wet banks catch loose stones and narrow tufts rather than ending
 // against bare meadow. Clusters are static and share the prop buffer.
 const bankStone=new THREE.Color('#8a8267'),rush=new THREE.Color('#718352');
 for(const [k,[x,z]] of [[-3.8,-1],[-2.8,.18],[-2.34,-.88],[-1.42,.79],[1.55,-.77],
   [2.41,.30],[3.32,.78],[3.81,.08]].entries()){
  for(let i=0;i<3;i++){
   const j=k*7+i,bx=x+(i-1)*.11,bz=z+Math.sin(j*2.7)*.15;
   const h=.14+.25*(.5+.5*Math.sin(j*1.1)),s=.10*Math.cos(j);
   tri(crossing,[bx-.028,.019,bz],[bx+.021,.019,bz+.024],[bx+s,h,bz-.04],rush,.87+i*.09);
   tri(crossing,[bx,.019,bz-.037],[bx,.019,bz+.037],[bx+s,h,bz-.04],rush,.76+i*.08);
  }
  const r=.10+.025*(k%3);
  tri(crossing,[x-r,.031,z-.12],[x,.15,z-.14],[x+r,.034,z-.10],bankStone,.86);
  tri(crossing,[x,.15,z-.14],[x-r,.031,z-.12],[x-.03,.033,z-.21],bankStone,.66);
 }
 for(let i=0;i<9;i++){
  const z=-1.42+i*.355;
  box(crossing,.035*Math.sin(i*2),.098+Math.sin(i*.62)*.014,z,1.68,.125,.34,timber,.89+.12*Math.cos(i*1.7));
 }
 for(const x of [-.92,.92]){
  for(const z of [-1.47,1.43])box(crossing,x,.43,z,.15,.86,.16,timber);
  box(crossing,x,.57,0,.061,.055,2.93,rope);
 }
 // One ribbon in the existing mesh; a confirmed signal relaxes its shape.
 box(crossing,1.26,.94,-1.45,.12,1.89,.12,iron);
 const ribbonOffset=pos.length;
 const ribbonBase=[[1.27,1.88,-1.43],[1.27,1.65,-1.43],[1.70,1.73,-1.40]];
 const ribbonLow=[[1.27,1.88,-1.43],[1.27,1.65,-1.43],[1.45,1.35,-1.40]];
 tri(crossing,...ribbonBase,routeColors[0]);
 // Split peak sign is a silhouette, not colored clutter along the detour.
 const ridge=frame(NORTH_SCOUT_RIDGE_MARK,.36);
 box(ridge,-1.20,.73,0,.12,1.48,.14,timber);
 box(ridge,-1.20,1.37,.01,.58,.36,.075,iron);
 tri(ridge,[-1.42,1.28,-.038],[-1.27,1.48,-.038],[-1.12,1.28,-.038],routeColors[1],1.2);
 tri(ridge,[-1.19,1.28,-.039],[-1.08,1.45,-.039],[-.96,1.28,-.039],routeColors[1],1.05);
 // Low open-front supply rack. Props lie beside the travel line and stay
 // inside the surveyed open circle; their inventory isn't interactable yet.
 const depot=frame(NORTH_SCOUT_SUPPLY,.85);
 for(const x of [-1.16,1.16])for(const z of [-.86,.42])
  box(depot,x+1.25,1.12,z,.15,2.25,.15,timber);
 for(const y of [.29,.88])box(depot,1.25,y,-.32,2.34,.14,1.32,timber);
 const chalk=new THREE.Color('#efd7a7');
 for(const [i,[x,z,w,h]] of [[.62,-.54,.62,.44],[1.35,-.28,.68,.44],[1.99,-.48,.53,.27]].entries()){
  box(depot,x,1.00+h/2,z,w,h,.51,crate);
  for(const s of [-1,1])box(depot,x+s*w*.31,1.00+h/2,z+.263,.045,h,.035,iron);
  const face=z+.259, y=1.00+h/2;
  const mark=(a,b,c)=>tri(depot,[x+a[0],y+a[1],face],[x+b[0],y+b[1],face],[x+c[0],y+c[1],face],chalk);
  if(i===0){mark([-.12,-.07],[.13,.09],[-.04,.10]);mark([-.12,-.07],[.13,.09],[.06,-.07]);}
  if(i===1)for(const dy of [-.055,.046]){
   mark([-.13,dy],[-.073,dy+.043],[.115,dy+.020]);
   mark([-.13,dy],[.115,dy+.02],[.14,dy-.019]);
  }
  if(i===2){mark([-.14,-.066],[-.065,.085],[.023,-.066]);mark([-.005,-.066],[.078,.066],[.14,-.066]);}
 }
 quad(depot,[-.12,2.03,-1.03],[-.12,2.31,.57],[2.62,2.31,.57],[2.62,2.03,-1.03],cloth,1.10);
 // Undyed fringe and tape make the fabric read at the ordinary play angle.
 const seam=new THREE.Color('#a1ac83');
 for(const x of [.03,.94,1.87,2.47]){
  quad(depot,[x,2.035,-1.03],[x,2.324,.57],[x+.035,2.324,.57],[x+.035,2.035,-1.03],seam,1.02);
 }
 for(let i=0;i<12;i++){
  const x=-.12+i*(2.74/12),w=2.74/12;
  const h=2.16+.025*Math.cos(i*.9);
  quad(depot,[x,h,.58],[x,2.31,.58],[x+w,2.31,.58],[x+w,2.16+.025*Math.cos((i+1)*.9),.58],edge,.91+.11*Math.cos(i*1.3));
 }
 const campGold=new THREE.Color('#c7a86f');
 box(depot,1.25,1.77,.45,.36,.25,.055,timber);
 tri(depot,[1.09,1.75,.481],[1.19,1.86,.481],[1.26,1.75,.481],campGold);
 tri(depot,[1.23,1.75,.481],[1.32,1.84,.481],[1.41,1.75,.481],campGold);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));
 mesh.name='north-scout-clearing-draft';
 let signalLow=false;
 mesh.userData.setSignalPhase=phase=>{
  const low=phase==='clear';
  if(signalLow===low)return;
  signalLow=low;
  const positions=geometry.getAttribute('position'),colors=geometry.getAttribute('color');
  for(const [i,v] of (low?ribbonLow:ribbonBase).entries()){
   crossing(...v,p);
   const idx=ribbonOffset/3+i;
   positions.setXYZ(idx,p.x,p.y,p.z);
   const c=routeColors[low?1:0];colors.setXYZ(idx,c.r,c.g,c.b);
  }
  positions.needsUpdate=true;colors.needsUpdate=true;
 };
 scene.add(mesh);return mesh;
}
