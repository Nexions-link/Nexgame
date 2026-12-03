import {LAKE_SURFACE} from './start-zone.js?v=64621';

const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
const mix=(from,to,t)=>from+(to-from)*t;

// Pure timing is covered separately from the meshes and WebSocket lifecycle.
export function fishingSeatFrame(phase,age,sittingAge){
 const sit=ease((sittingAge-.06)/.47);
 const cast=phase==='waiting'||phase==='bite';
 const windup=phase==='waiting'&&age<.52?
  age<.19?-ease(age/.19):mix(-1,.50,ease((age-.19)/.17))*(1-ease((age-.36)/.16)):0;
 const haul=phase==='haul'||phase==='recover'?Math.sin(clamp(age/.41)*Math.PI):0;
 return {sit,unfold:ease(sittingAge/.30),haul,cast,windup,
  flight:cast?phase==='bite'?1:ease((age-.20)/.39):0};
}

export function createFishingSeat({THREE,scene,hero,toNormal}){
 const root=hero.root,chair=new THREE.Group(),rod=new THREE.Group();
 chair.name='FishingStool';rod.name='WillowFishingRod';
 const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
 const walnut=mat(0x513620),honey=mat(0xb2874b),canvas=mat(0x355d55),trim=mat(0xd0ab6b),
  cord=mat(0x69543e),metal=mat(0x988470,.45),ivory=mat(0xffe6af),red=mat(0xdf5c31,.44);
 const yAxis=new THREE.Vector3(0,1,0),temp=new THREE.Vector3();
 function box(parent,name,w,h,d,x,y,z,material){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.name=name;m.position.set(x,y,z);parent.add(m);return m;
 }
 function rail(parent,a,b,r1,r2,material,segments=8){
  const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),axis=q.clone().sub(p);
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,axis.length(),segments),material);
  m.position.copy(p).addScaledVector(axis,.5);m.quaternion.setFromUnitVectors(yAxis,axis.normalize());parent.add(m);return m;
 }
 for(const side of [-1,1]){
  const x=side*.51;
  rail(chair,[x,.025,-.53],[x,.79,.26],.052,.049,walnut);
  rail(chair,[x,.025,.27],[x,.79,-.56],.052,.049,honey);
  const pivot=new THREE.Mesh(new THREE.SphereGeometry(.068,8,6),metal);
  pivot.position.set(x*1.07,.42,-.151);chair.add(pivot);
  box(chair,'BrassFoot',.118,.06,.12,x,.04,-.53,metal);
 }
 box(chair,'CanvasSeat',1.18,.075,.83,0,.79,-.15,canvas);
 for(const side of [-1,1])box(chair,'SeatBinding',.045,.080,.83,side*.558,.79,-.15,trim);
 for(const z of [.23,-.55])rail(chair,[-.59,.78,z],[.59,.78,z],.05,.05,walnut);
 for(let i=0;i<5;i++)box(chair,'CanvasStitch',.018,.006,.035,-.40+.20*i,.830,-.51,ivory);
 // A wrapped grip, brass collar and tapered willow blank, bent at the tip.
 rail(rod,[0,-.31,-.24],[0,.12,.08],.057,.052,walnut);
 for(let i=0;i<5;i++){
  const y=-.25+i*.065,z=-.195+i*.048;
  rail(rod,[0,y,z],[0,y+.021,z+.016],.061,.061,i===4?metal:cord);
 }
 const blank=[[0,.10,.07],[0,.54,.38],[0,.94,.76],[0,1.24,1.22],[0,1.41,1.72]];
 for(let i=1;i<blank.length;i++)rail(rod,blank[i-1],blank[i],.043-.009*i,.034-.008*i,honey);
 for(const [x,y,z] of blank.slice(2)){
  const guide=new THREE.Mesh(new THREE.TorusGeometry(.050,.012,5,9),metal);
  guide.position.set(x,y-.025,z+.023);rod.add(guide);
 }
 const reel=new THREE.Mesh(new THREE.CylinderGeometry(.102,.102,.093,10),metal);
 reel.position.set(.085,-.14,-.095);reel.rotation.z=Math.PI/2;rod.add(reel);
 const bob=new THREE.Group();bob.name='FishingFloat';scene.add(bob);
 const float=new THREE.Mesh(new THREE.SphereGeometry(.105,10,7),red);float.scale.y=1.38;bob.add(float);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.023,.026,.13,7),ivory);cap.position.y=.145;bob.add(cap);
 const ripple=new THREE.Mesh(new THREE.RingGeometry(.87,1,28),new THREE.MeshBasicMaterial({
  transparent:true,opacity:.50,depthWrite:false,side:THREE.DoubleSide,color:0xb8f7db
 }));
 ripple.name='FishingRipple';scene.add(ripple);ripple.renderOrder=5;
 const lineGeometry=new THREE.BufferGeometry();
 const lineAttribute=new THREE.BufferAttribute(new Float32Array(11*3),3).setUsage(THREE.DynamicDrawUsage);
 lineGeometry.setAttribute('position',lineAttribute);
 const line=new THREE.Line(lineGeometry,new THREE.LineBasicMaterial({color:0xe9ebc3,transparent:true,opacity:.78}));
 line.frustumCulled=false;line.name='FishingLine';scene.add(line);
 root.add(chair,rod);
 let spot=null,phase='idle',start=0,phaseStart=0;
 const hiddenGear=new Map();
 const normal=new THREE.Vector3(),forward=new THREE.Vector3(),right=new THREE.Vector3();
 const flatRing=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2);
 const desired=new THREE.Quaternion(),orientation=new THREE.Matrix4();
 const waterNormal=new THREE.Vector3(),water=new THREE.Vector3(),tip=new THREE.Vector3(),bobPos=new THREE.Vector3();
 const show=(a,b)=>{chair.visible=rod.visible=a;bob.visible=line.visible=ripple.visible=b;};
 const restoreGear=()=>{for(const [mesh,wasVisible] of hiddenGear)mesh.visible=wasVisible;hiddenGear.clear();};
 function set(next,newPhase,now){
  if(newPhase==='idle'){phase='idle';spot=null;show(false,false);restoreGear();return;}
  if(next)spot=next;
  if(phase==='idle')start=now;
  phase=newPhase;phaseStart=now;
 }
 function update(time){
  if(!spot||phase==='idle')return;
  const age=time-phaseStart,p=fishingSeatFrame(phase,age,time-start),t=p.sit;
  normal.copy(root.position).normalize();
  waterNormal.copy(toNormal(spot.waterX,spot.waterZ,261));
  forward.copy(waterNormal).addScaledVector(normal,-waterNormal.dot(normal)).normalize();
  right.crossVectors(normal,forward).normalize();
  orientation.makeBasis(right,normal,forward);desired.setFromRotationMatrix(orientation);
  root.quaternion.slerp(desired,ease((time-start)/.32));
  show(true,p.cast&&p.flight>.001);
  chair.scale.set(.55+.45*p.unfold,.05+.95*p.unfold,.5+.5*p.unfold);
  // Blend on top of the existing pose for a seated silhouette, with hooves
  // planted in front. The authoritative position and camera never move.
  hero.body.position.y=mix(hero.body.position.y,.94,t);
  hero.body.position.z=mix(hero.body.position.z,-.016,t);
  hero.body.rotation.x=mix(hero.body.rotation.x,.115+.052*p.haul,t);
  hero.chest.rotation.x=mix(hero.chest.rotation.x,.04-.08*p.haul,t);
  hero.head.rotation.x=mix(hero.head.rotation.x,.095-.12*p.haul,t);
  for(const leg of hero.legs){
   leg.hip.position.y=mix(leg.hip.position.y,.94,t);
   leg.hip.rotation.x=mix(leg.hip.rotation.x,-1.45,t);
   leg.knee.rotation.x=mix(leg.knee.rotation.x,1.47,t);
   leg.foot.rotation.x=mix(leg.foot.rotation.x,-.02,t);
  }
  for(const [i,arm] of hero.arms.entries()){
   const pull=i===1?p.windup*.45-p.haul*.38:0;
   arm.shoulder.rotation.x=mix(arm.shoulder.rotation.x,i===1?-.61+pull:-.47,t);
   arm.shoulder.rotation.z=mix(arm.shoulder.rotation.z,i===1?.20:-.25,t);
   arm.elbow.rotation.x=mix(arm.elbow.rotation.x,i===1?-.61-p.haul*.53:-.48,t);
   arm.hand.rotation.set(-.25,0,0);
   for(const mesh of arm.hand.children)if(mesh.name.startsWith('gear-')){
    if(!hiddenGear.has(mesh))hiddenGear.set(mesh,mesh.visible);
    mesh.visible=false;
   }
  }
  const grip=hero.arms[1].hand.localToWorld(temp.set(0,-.15,.016));
  rod.position.copy(root.worldToLocal(grip));
  rod.rotation.set(.34+p.windup*.55-p.haul*.81-(phase==='bite'?.045*Math.sin(age*23):0),-.10,.06);
  rod.visible=t>.24;
  if(!p.cast||p.flight<=.001)return;
  water.copy(waterNormal).multiplyScalar(261+LAKE_SURFACE+.12);
  rod.localToWorld(tip.set(...blank.at(-1)));
  const dipped=phase==='bite'?.22+.09*Math.sin(age*25):-.035*Math.sin(time*4);
  bobPos.copy(tip).lerp(water,p.flight).addScaledVector(waterNormal,
    Math.sin(p.flight*Math.PI)*.74-dipped*p.flight);
  bob.position.copy(bobPos);bob.quaternion.setFromUnitVectors(yAxis,waterNormal);
  ripple.visible=p.flight>.98;
  ripple.position.copy(water).addScaledVector(waterNormal,.015);
  ripple.quaternion.copy(bob.quaternion).multiply(flatRing);
  const size=phase==='bite'?.49+.20*Math.sin(age*10):.16+.045*Math.sin(time*5);
  ripple.scale.setScalar(size);
  const slack=.11+.06*Math.sin(time*3);
  for(let i=0;i<11;i++){
   const k=i/10;
   temp.copy(tip).lerp(bobPos,k).addScaledVector(normal,-slack*Math.sin(k*Math.PI));
   lineAttribute.setXYZ(i,temp.x,temp.y,temp.z);
  }
  lineAttribute.needsUpdate=true;
 }
 show(false,false);
 return {set,update};
}
