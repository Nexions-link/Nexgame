import {NARACHE_SMOKEHOUSE} from './narache-smokehouse.js?v=64686';
// Original alder-and-stone cabinet: a single untextured opaque world batch.
export function createNaracheSmokehouseArt(THREE,{scene,radius,heightAt,toNormal}){
 const position=[],color=[];
 const normal=toNormal(NARACHE_SMOKEHOUSE.x,NARACHE_SMOKEHOUSE.z,radius);
 const up=new THREE.Vector3(0,1,0),spin=new THREE.Quaternion().setFromUnitVectors(up,normal)
  .multiply(new THREE.Quaternion().setFromAxisAngle(up,-.68));
 const root=normal.clone().multiplyScalar(radius+heightAt(normal)-.15);
 const v=new THREE.Vector3(),c=new THREE.Color();
 const timber='#72503c',soot='#38322e',slate='#6d7473',moss='#6b805c',metal='#70847b',copper='#8c5e40';
 function triangle(a,b,d,tint,k=1){
  for(const p of [a,b,d]){
   v.fromArray(p).applyQuaternion(spin).add(root).toArray(position,position.length);
   c.set(tint).multiplyScalar(k).toArray(color,color.length);
  }
 }
 function quad(a,b,c,d,ink,k){triangle(a,b,c,ink,k);triangle(a,c,d,ink,k);}
 function box(x,y,z,w,h,d,ink,k=1){
  const u=x-w/2,v=x+w/2,l=y-h/2,t=y+h/2,a=z-d/2,b=z+d/2;
  const A=[u,l,a],B=[v,l,a],C=[v,t,a],D=[u,t,a],E=[u,l,b],F=[v,l,b],G=[v,t,b],H=[u,t,b];
  for(const [p,q,r,s,f] of [[A,D,C,B,.68],[E,F,G,H,1.08],[A,E,H,D,.79],[B,C,G,F,.89],[D,H,G,C,1.24],[A,B,F,E,.64]])quad(p,q,r,s,ink,k*f);
 }
 function stone(x,y,z,rx,rz,h,id){
  const rim=(s,t)=>Array.from({length:5},(_,i)=>{
   const a=i*Math.PI*2/5+id*.43,r=1+.13*Math.cos(i*3+id);
   return [x+rx*r*s*Math.cos(a),y+t,z+rz*r*s*Math.sin(a)];
  });
  const a=rim(1,0),b=rim(.83,h);
  for(let i=0;i<5;i++){
   const j=(i+1)%5;
   quad(a[i],b[i],b[j],a[j],slate,.68+.085*((i+id)%4));
   triangle(b[i],b[j],[x+.014,y+h+.044,z],(id+i)%6===0?moss:slate,.84+.07*i);
  }
 }
 // Rubble plinth and blackened firebox reveal below the raised door.
 box(0,.27,-.06,1.55,.55,1.18,soot);
 for(let row=0;row<2;row++)for(let i=0;i<6;i++){
  const phase=i*Math.PI/3+row*.36;
  stone(.73*Math.cos(phase),row*.27,.54*Math.sin(phase),.34,.31,.30,6*row+i);
 }
 box(.03,.24,.68,.52,.33,.15,soot);
 for(let i=0;i<4;i++)box(-.13+i*.108,.21,.78,.073,.032+i%2*.037,.075,'#71422d');
 for(const x of [-.77,.77])for(const z of [-.52,.52])box(x,1.1,z,.16,1.57,.14,timber);
 box(0,1.13,-.08,1.54,1.14,1.1,soot);
 for(let i=0;i<8;i++){
  const y=.65+i*.147;
  for(const x of [-.803,.803])box(x,y,-.035,.10,.138,1.15,timber,.87+.19*Math.cos(i*1.98));
  box(0,y,-.61,1.61,.14,.08,timber,.82+.16*Math.cos(i*2.7));
 }
 for(let i=0;i<6;i++)box(-.62+i*.247,1.16,.63,.235,1.19,.11,timber,.84+.17*Math.cos(i*2.15));
 for(const y of [.91,1.42]){
  box(-.37,y,.703,.63,.075,.05,metal);
  box(-.66,y,.728,.087,.11,.08,metal,.88);
 }
 box(.56,1.14,.724,.20,.067,.11,copper,1.22);box(.6,1.07,.73,.045,.15,.07,metal,.94);
 // Copper cap with standing seams and a short ridge vent.
 for(let i=0;i<7;i++){
  const x=-1.05+i*.30;
  quad([x,1.72,-.83],[x,2.14,-.07],[x+.31,2.14,-.07],[x+.31,1.72,-.83],copper,.86+i%3*.091);
  quad([x,2.14,-.07],[x,1.72,.80],[x+.31,1.72,.80],[x+.31,2.14,-.07],metal,.81+i%3*.075);
 }
 box(0,2.14,-.07,2.14,.06,.10,copper,1.03);
 box(-.33,2.16,-.25,.25,.44,.28,soot);box(-.33,2.39,-.25,.38,.07,.37,metal);
 // A small wooden shelf with a sloped tray and the sign of a perch.
 box(.94,.73,.52,.39,.09,.58,timber,1.18);
 box(.94,.51,.53,.066,.40,.09,timber);
 box(.91,1.21,.78,.31,.29,.07,'#b49565');
 const z=.822;
 quad([.81,1.21,z],[.90,1.28,z],[1.00,1.23,z],[.90,1.17,z],soot,1);
 triangle([.84,1.21,z],[.79,1.25,z],[.79,1.17,z],soot,1);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));
 mesh.name='narache-smokehouse';scene.add(mesh);
 // One small billboard, only for the owner with a live batch nearby.
 // No particle system, animated textures or shadow passes.
 let plume=null;
 const chimney=new THREE.Vector3(-.33,3.35,-.25).applyQuaternion(spin).add(root);
 mesh.userData.updateSmoke=(active,time,camera)=>{
  if(!active){if(plume)plume.visible=false;return;}
  if(!plume){
   const shader=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:{value:0}},
    vertexShader:`
     varying vec2 coord;
     void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
    `,
    fragmentShader:`
     uniform float time;
     varying vec2 coord;
     float cloud(float t,float seed){
      float y=fract(t+seed);
      float drift=0.075*sin(5.0*y+seed*3.14)+0.085*y;
      vec2 p=(coord-vec2(0.5+drift,0.07+0.76*y))/vec2(0.087+0.15*y,0.073+0.105*y);
      return (1.0-smoothstep(0.14,1.0,dot(p,p)))*
       smoothstep(0.0,0.15,y)*(1.0-smoothstep(0.46,0.98,y));
     }
     void main(){
      float a=cloud(time*0.52,0.0)+cloud(time*0.52,0.32)+cloud(time*0.52,0.65);
      gl_FragColor=vec4(0.73,0.72,0.67,min(0.47,a*0.36));
      #include <colorspace_fragment>
     }
    `
   });
   plume=new THREE.Mesh(new THREE.PlaneGeometry(1.33,2.0),shader);
   plume.name='narache-smokehouse-smoke';plume.position.copy(chimney);scene.add(plume);
  }
  plume.visible=true;
  plume.quaternion.copy(camera.quaternion);
  plume.material.uniforms.time.value=time;
 };
 return mesh;
}
