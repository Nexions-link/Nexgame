// Vertex-painted weathered scout box. All planks, strips and buckle share one
// opaque batch. No maps, extra light, pick volume, or collision.
export function createForestCacheArt(THREE){
 const p=[],col=[];
 const wood=[[.39,.23,.115],[.45,.29,.145],[.34,.19,.09],[.48,.31,.16]];
 const frame=[[.24,.15,.08],[.30,.20,.108]],cloth=[[.085,.36,.32],[.125,.48,.41],[.19,.55,.46]];
 const bronze=[[.51,.34,.14],[.69,.49,.21],[.35,.24,.105]];
 const faces=[[1,3,2,0],[4,6,7,5],[0,2,6,4],[5,7,3,1],[0,4,5,1],[2,3,7,6]];
 const tri=(a,b,c,t)=>{p.push(...a,...b,...c);col.push(...t,...t,...t);};
 function box(x,y,z,w,h,d,palette){
  const v=Array.from({length:8},(_,i)=>[
   x+(i&4?.5:-.5)*w,y+(i&2?.5:-.5)*h,z+(i&1?.5:-.5)*d]);
  faces.forEach(([a,b,c,d],i)=>{
   const tone=palette[(i+2)%palette.length];
   tri(v[a],v[b],v[c],tone);tri(v[a],v[c],v[d],tone);
  });
 }
 box(0,.39,0,1.82,.78,1.16,frame);
 for(let i=0;i<3;i++){
  const y=.18+.245*i;
  box(0,y,.585,1.78,.23,.052,[wood[i],wood[i+1]]);
  box(0,y,-.585,1.78,.23,.052,[wood[i],wood[i+1]]);
 }
 for(let i=0;i<4;i++)box(0,.825,(i-1.5)*.298,1.96,.14,.288,[wood[i],wood[(i+1)%4]]);
 for(const x of [-.6,.6]){
  box(x,.49,.622,.14,.89,.053,cloth);
  box(x,.905,0,.14,.035,1.2,cloth);
  box(x,.49,-.622,.14,.89,.053,cloth);
  box(x,.59,.664,.195,.19,.039,bronze);
  box(x,.59,.691,.104,.094,.018,cloth);
 }
 box(0,.608,.63,.24,.09,.08,frame);box(0,.699,.637,.09,.20,.046,bronze);
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94}));
 mesh.name='forest-scout-cache-art';return mesh;
}
