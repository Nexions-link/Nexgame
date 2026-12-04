// Narach fisher: a lightweight waxed-cloth shoulder cape, tailored to the
// existing Tauren chest joint. One shared mesh, no new texture or shadow pass.
const cache=new WeakMap();
export function createFisherMantle(THREE,chest,cloth){
 if(!cache.has(THREE)){
  const position=[],color=[],uv=[],indices=[];
  const segments=32,rings=[
   {y:1.53,x:.59,z:.53,depth:.19,opening:.66},
   {y:1.43,x:.82,z:.65,depth:.19,opening:.85},
   {y:1.29,x:1.04,z:.72,depth:.16,opening:.98},
   {y:1.08,x:1.26,z:.75,depth:.15,opening:.91},
   {y:.81,x:1.29,z:.78,depth:.14,opening:.82},
   {y:.775,x:1.28,z:.786,depth:.14,opening:.82},
   {y:.72,x:1.264,z:.790,depth:.14,opening:.82}
  ];
  const fabric=new THREE.Color('#597868'),binding=new THREE.Color('#c1a669');
  for(const [j,ring] of rings.entries())for(let i=0;i<=segments;i++){
   const u=i/segments,a=ring.opening+(Math.PI*2-ring.opening*2)*u;
   const folds=(Math.cos(a*11)*.016+Math.sin(a*7+.5)*.021)*j/(rings.length-1);
   const longBack=.16*(1-Math.cos(a))*.5*j/(rings.length-1);
   position.push(Math.sin(a)*(ring.x+folds),ring.y-longBack+folds*.64,
    Math.cos(a)*(ring.z+folds)-ring.depth);
   uv.push(u*2,j/(rings.length-1));
   const tint=(i===0||i===segments||j===5?binding:fabric).clone();
   tint.multiplyScalar(1+folds*7-(j/(rings.length-1))*.13);
   color.push(...tint.toArray());
   if(i<segments&&j<rings.length-1){
    const v=j*(segments+1)+i,b=v+segments+1;indices.push(v,b,v+1,b,b+1,v+1);
   }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  geo.userData.actorShared=true;cache.set(THREE,geo);
 }
 const mesh=new THREE.Mesh(cache.get(THREE),new THREE.MeshStandardMaterial({
  vertexColors:true,map:cloth,side:THREE.DoubleSide,roughness:.90
 }));
 mesh.name='ngw-quiet-reed-mantle';
 mesh.userData.cosmeticOnly=true;
 mesh.raycast=()=>{};
 chest.add(mesh);
 return mesh;
}

// Stonehorn's asymmetric wool mantle replaces his harness and spiked back.
// Ochre embroidery is vertex colour in the mesh, not a new resident atlas.
const stonehornCache=new WeakMap();
export function createStonehornMantle(THREE,chest,cloth){
 if(!stonehornCache.has(THREE)){
  const position=[],color=[],uv=[],indices=[];
  const sides=32,opening=.64;
  const rings=[
   [1.50,.36,.25,-.25],[1.40,.75,.41,-.19],[1.23,.99,.54,-.14],
   [.99,1.13,.628,-.11],[.80,1.17,.668,-.10],[.67,1.16,.671,-.10],
   [.605,1.15,.664,-.096],[.55,1.14,.656,-.091]
  ];
  const wool=new THREE.Color('#a34c33'),seam=new THREE.Color('#ecad60');
  for(const [j,[y,rx,rz,z]] of rings.entries())for(let i=0;i<=sides;i++){
   const u=i/sides,a=opening+(2*Math.PI-2*opening)*u,drop=j/(rings.length-1);
   const sin=Math.sin(a),cos=Math.cos(a);
   const folds=(Math.cos(a*7)*.038+Math.sin(a*4+.4)*.027)*drop;
   position.push(sin*(rx+folds),
    y+(.12*sin-.22*(1-cos)*.5)*drop+folds*.28,
    cos*(rz+folds)+z);
   uv.push(u*2,drop);
   const zigzag=6-Math.abs((i%8)-4)*.5;
   const band=j===6||i===0||i===sides;
   const pigment=band?seam:Math.abs(j-zigzag)<.55?wool.clone().lerp(seam,.56):wool;
   color.push(...pigment.clone().multiplyScalar(1+folds*4+.11*cos-.10*drop).toArray());
   if(i<sides&&j<rings.length-1){
    const v=j*(sides+1)+i,b=v+sides+1;indices.push(v,b,v+1,b,b+1,v+1);
   }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  geo.userData.actorShared=true;stonehornCache.set(THREE,geo);
 }
 const mesh=new THREE.Mesh(stonehornCache.get(THREE),new THREE.MeshStandardMaterial({
  vertexColors:true,map:cloth,side:THREE.DoubleSide,roughness:.96
 }));
 mesh.name='ngw-stonehorn-mantle';
 mesh.userData.cosmeticOnly=true;
 mesh.raycast=()=>{};
 chest.add(mesh);
 return mesh;
}
