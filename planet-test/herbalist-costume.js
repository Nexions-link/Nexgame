// Tikhaya Zarya: a wrapped linen headscarf, a work apron and herb satchel.
// Two small opaque vertex-painted meshes; no extra map or shadow pass.
const linen=[[.15,.275,.159],[.21,.36,.225],[.285,.446,.306]];
const canvas=[[.36,.231,.109],[.49,.337,.17],[.63,.465,.271]];
const leather=[[.10,.066,.037],[.16,.101,.049],[.25,.148,.07]];
const cord=[.57,.394,.174],herb=[.15,.32,.115],tip=[.31,.48,.176];
export function dressHerbalist(THREE,actor){
 function batch(parent,name,build){
  const pos=[],col=[];
  function tri(a,b,c,tone){pos.push(...a,...b,...c);col.push(...tone,...tone,...tone);}
  function quad(a,b,c,d,tone){tri(a,b,c,tone);tri(a,c,d,tone);}
  function ring(rows,n,palette){
   const pts=rows.map(([cy,rx,rz,cz,cx=0])=>Array.from({length:n},(_,i)=>{
    const a=2*Math.PI*i/n;return [cx+rx*Math.sin(a),cy,cz+rz*Math.cos(a)];
   }));
   for(let j=0;j<pts.length-1;j++){
    const a=pts[j],b=pts[j+1];
    for(let i=0;i<n;i++){const k=(i+1)%n;quad(a[i],a[k],b[k],b[i],palette[(i+j)%palette.length]);}
   }
   const a=pts.at(-1);for(let i=1;i<n-1;i++)tri(a[0],a[i],a[i+1],palette[1]);
  }
  function box(x,y,z,w,h,d,palette){
   const v=Array.from({length:8},(_,i)=>[x+(i&4?.5:-.5)*w,y+(i&2?.5:-.5)*h,z+(i&1?.5:-.5)*d]);
   [[1,5,7,3],[0,2,6,4],[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6]].forEach(([a,b,c,d],i)=>quad(v[a],v[b],v[c],v[d],palette[i%palette.length]));
  }
  build({tri,quad,ring,box});
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98}));
  mesh.name=name;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 const scarf=batch(actor.head,'herbalist-linen-scarf',({quad,ring,box})=>{
  // The split bottom edge leaves forehead, ears and lower hair visible.
  ring([[.305,.207,.219,-.087],[.324,.215,.224,-.084],[.362,.196,.201,-.083],
   [.411,.145,.16,-.075],[.445,.061,.092,-.069]],14,linen);
  ring([[.322,.212,.226,-.084],[.329,.213,.226,-.084]],14,[cord,linen[2]]);
  box(.103,.299,-.292,.12,.105,.105,linen);
  const a=[.074,.304,-.327],b=[.162,.317,-.331],c=[.208,.080,-.259],d=[.131,.103,-.279],e=[.125,.166,-.334];
  quad(a,b,c,e,linen[1]);quad(e,c,d,a,linen[0]);quad(e,c,b,a,linen[0]);
 });
 const pack=batch(actor.chest,'herbalist-apron-and-satchel',({tri,quad,ring,box})=>{
  const rows=[[.659,.146,.218,.193],[.57,.171,.236,.214],[.268,.216,.281,.227],[.064,.251,.296,.233],[-.194,.266,.227,.157]];
  const v=rows.map(([y,w,z,edge])=>[[-w,y,edge],[-w*.57,y+.015,z],[w*.53,y-.008,z+.006],[w,y-.017,edge]]);
  for(let i=0;i<v.length-1;i++)for(let j=0;j<3;j++)
   quad(v[i][j],v[i+1][j],v[i+1][j+1],v[i][j+1],canvas[(i+j)%canvas.length]);
  // Pocket seam and two simple leaf stitches catch light at game scale.
  const a=[-.137,.239,.290],b=[.108,.239,.295],c=[.107,.011,.30],d=[-.130,.016,.297];
  quad(a,d,c,b,canvas[0]);quad([-.143,.249,.3],[-.14,.216,.301],[.115,.216,.301],[.114,.249,.3],cord);
  for(const x of [-.107,.082])quad([x,.196,.304],[x,.052,.307],[x+.013,.052,.307],[x+.013,.196,.304],canvas[2]);
  quad([-.014,.175,.307],[-.018,.063,.309],[-.004,.063,.31],[0,.175,.308],herb);
  tri([-.013,.112,.310],[-.079,.155,.31],[-.028,.154,.31],herb);
  tri([-.008,.151,.311],[.045,.186,.311],[.036,.153,.311],tip);
  // A wide, stitched strap keeps the working cloth tied front and back.
  for(const s of [-1,1]){
   const x=s*.112;
   quad([x-.025,.849,.076],[x-.025,.648,.221],[x+.025,.648,.221],[x+.025,.849,.076],canvas[0]);
   quad([x-.025,.83,-.205],[x-.025,.303,-.263],[x+.025,.303,-.263],[x+.025,.83,-.205],canvas[0]);
  }
  // Roll-top leather pouch with bundle ties rather than a hard armour plate.
  ring([[-.05,.117,.085,.263,.303],[.009,.143,.097,.28,.314],[.18,.13,.087,.266,.316],
   [.211,.103,.072,.255,.311]],9,leather);
  ring([[.173,.14,.092,.271,.314],[.185,.14,.092,.271,.314],[.213,.105,.078,.261,.31]],9,[cord,leather[2]]);
  for(let i=0;i<5;i++){
   const x=.248+i*.027,y=.215+(i===2?.18:.10+i*.007),z=.276+(i%2)*.021;
   box(x,(.18+y)/2,z,.017,y-.18,.012,[herb,tip]);
   tri([x,y-.058,z+.01],[x-.052,y+.029,z+.01],[x-.015,y+.026,z+.01],i%2?herb:tip);
  }
 });
 return {scarf,pack};
}
