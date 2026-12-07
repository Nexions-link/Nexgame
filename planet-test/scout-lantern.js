import {forestLocalPoint,forestTrailLatitude} from './whispering-forest.js';

const lon=1.042,lat=forestTrailLatitude(lon)-.021;
export const SCOUT_LANTERN=Object.freeze({
 ...forestLocalPoint(lon,lat),lon,lat,range:4.15,title:'Фонарь Листа',
 clue:'«Дальний Ветер, если дозор погаснет, ищи наш фонарь под скатом. Отсюда на восток, к Корням великана. На запад — к костру. Путников в чаще не оставляем».',
 detail:'На дне ниши — сухое трутное гнездо, кремень и запасной фитиль. Кто-то недавно пополнил запас.'
});

// A single vertex-painted, opaque mesh. The lantern's glow is painted into
// its amber panes; there are no emitters, textures, animation or colliders.
export function createScoutLanternArt(THREE){
 const p=[],colors=[];
 const wood=[[.23,.12,.064],[.34,.19,.09],[.43,.26,.12]];
 const stone=[[.39,.38,.30],[.32,.34,.30],[.47,.45,.37],[.29,.34,.27]];
 const roof=[[.16,.22,.21],[.24,.31,.29],[.31,.37,.31]];
 const iron=[[.17,.145,.105],[.26,.21,.13],[.37,.29,.16]];
 const amber=[[1,.53,.10],[1,.72,.24],[1,.85,.43]];
 const moss=[[.24,.36,.15],[.32,.43,.20],[.34,.39,.18]];
 const parchment=[[.84,.70,.41],[.76,.59,.32],[.56,.42,.21]];
 function tri(a,b,c,t){p.push(...a,...b,...c);colors.push(...t,...t,...t);}
 function prism(lower,upper,tones,offset=0){
  const n=lower.length;
  for(let i=0;i<n;i++){
   const j=(i+1)%n,t=tones[(offset+i)%tones.length];
   tri(lower[i],upper[i],upper[j],t);tri(lower[i],upper[j],lower[j],t);
  }
  for(let i=1;i<n-1;i++){
   tri(upper[0],upper[i+1],upper[i],tones[(offset+1)%tones.length]);
   tri(lower[0],lower[i],lower[i+1],tones[offset%tones.length]);
  }
 }
 function block(x,y,z,w,h,d,tones,i=0,taper=1){
  const e=Math.min(w,d)*.13;
  const ring=(dy,scale)=>[[-w/2+e,-d/2],[w/2-e,-d/2],[w/2,-d/2+e],[w/2,d/2-e],
   [w/2-e,d/2],[-w/2+e,d/2],[-w/2,d/2-e],[-w/2,-d/2+e]]
   .map(([a,b])=>[x+a*scale,y+dy,z+b*scale]);
  prism(ring(-h/2,1),ring(h/2,taper),tones,i);
 }
 // Fallen dry-stone plinth, with a folded note lying beside the lantern post.
 for(const [i,s] of [[-.83,.17,-.03,.96,.36,.84],[-.05,.14,.12,.64,.31,.92],
  [.76,.15,.05,.91,.33,.79],[-.69,.45,-.03,.93,.29,.69],[.36,.41,.068,1.08,.29,.74],
  [-.37,.68,.01,1.38,.26,.86],[-1.28,.071,.38,.44,.17,.46],[1.23,.09,.28,.62,.20,.55]].entries())
  block(...s,stone,i,.89);
 block(-.92,.68,.1,.31,.10,.41,moss,0,.79);
 block(-.60,.824,.24,.49,.032,.31,parchment,0,.97);
 block(-.64,.844,.22,.32,.014,.025,wood);
 block(-.65,.844,.30,.23,.014,.025,wood);
 block(.42,1.31,-.17,.24,1.90,.24,wood);
 block(.02,2.18,-.13,1.33,.16,.22,wood);
 block(-.3,1.96,.03,.095,.34,.096,iron);
 block(-.30,1.47,.03,.50,.095,.49,iron);
 block(-.30,1.69,.03,.379,.39,.365,amber,0,.82);
 for(const x of [-.49,-.11])for(const z of [-.155,.215])block(x,1.69,z,.042,.41,.042,iron);
 block(-.30,1.93,.03,.54,.12,.54,iron,1,.6);
 // A split shingle roof. Vertically offset planks expose their cut ends.
 for(let i=0;i<5;i++){
  const z=-.57+i*.258,h=.105,y=2.39+(.57-z)*.31;
  block(.025,y,z,1.72+(i%2)*.07,h,.27,roof,i,.98);
 }
 block(.42,1.22,-.03,.27,.25,.033,roof,1);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}));
 mesh.name='scout-lantern-art';return mesh;
}
