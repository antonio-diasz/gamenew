/* ---------- modelos 3D (KayKit, CC0) ---------- */
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;
const texM={};for(const [k,uri] of Object.entries(MODELS.tex)){const t=new THREE.TextureLoader().load(uri);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;texM[k]=new THREE.MeshStandardMaterial({map:t,roughness:.8,envMapIntensity:.45});}
const geoC={};
function geos(n){return geoC[n]||(geoC[n]=MODELS.m[n].parts.map(p=>{const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(Float32Array.from(new Int16Array(bytes(p.p)),v=>v/32767*p.s),3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(Float32Array.from(new Int8Array(bytes(p.n)),v=>v/127),3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(Float32Array.from(new Uint16Array(bytes(p.u)),v=>v/65535),2));
 g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(p.i)),1));return{g,o:p.o,name:p.name};}));}
function model(n,s=1,parent=scene,x=0,y=0,z=0,ry=0,shadow=true){const grp=new THREE.Group(),mat=texM[MODELS.m[n].t];
 for(const {g,o,name} of geos(n)){const m=new THREE.Mesh(g,mat);m.position.set(...o);m.castShadow=shadow;m.receiveShadow=true;grp.add(m);if(/fan/.test(name))grp.userData.fan=m;}
 grp.scale.setScalar(s);grp.position.set(x,y,z);grp.rotation.y=ry;parent.add(grp);return grp;}
const scenery=[],fans=[];
function place_(n,sc,side,x,z,ry,big){const o=model(n,sc,scene,side*x,0,z,ry,!n.startsWith('hills'));if(big)o.userData.big=1;scenery.push(o);if(o.userData.fan)fans.push(o.userData.fan);return o;}
const houses=['building_home_A_blue','building_home_A_red','building_home_B_yellow','building_home_B_green','building_church_red','building_market_red'];
for(let i=0;i<48;i++){const s=i%2?1:-1,z=20-(i/48)*130+rnd(-1,1),k=i%12;
 if(k===3||k===8)place_(pick(houses),3.4,s,rnd(9.5,11),z,-s*Math.PI/2+rnd(-.3,.3),true);
 else if(k===5)place_('building_windmill_red',3.4,s,11,z,-s*.8,true);
 else place_(pick(['trees_A_large','trees_B_medium','trees_A_medium','tree_single_A','tree_single_B','tree_single_A']),rnd(2.4,3.2),s,rnd(7.6,15),z,rnd(0,6));}
for(let i=0;i<22;i++){const s=i%2?1:-1;place_(pick(['hills_A_trees','hills_B','hills_C_trees']),rnd(6,9),s,rnd(22,32),20-(i/22)*130,rnd(0,6),true);}
for(let i=0;i<52;i++){const s=i%2?1:-1,o=model('fence_wood_straight',2.2,scene,s*5.7,0,20-(i>>1)*5,Math.PI/2,false);scenery.push(o);}
const flowerM=[0xffffff,0xffd21f,0xff6fae,0xff5340,0xa66bff].map(c=>M(c,{roughness:.6,emissive:c,emissiveIntensity:.15}));
const petal=new THREE.SphereGeometry(.11,8,6);
for(let i=0;i<26;i++)for(const s of[-1,1]){const g=new THREE.Group(),fm=pick(flowerM);for(let j=0;j<7;j++)mesh(petal,fm,-s*rnd(-.5,.5),rnd(.08,.2),rnd(-2.4,0),g,false).receiveShadow=false;g.position.set(s*6.5,0,21-i*5);scene.add(bake(g));scenery.push(g);}
for(let i=0;i<10;i++)model(pick(['mountain_A_grass_trees','mountain_B_grass','mountain_C_grass_trees']),rnd(12,19),scene,-95+i*21+rnd(-5,5),-1,-118-rnd(0,18),rnd(0,6),false);
const clouds=[];for(let i=0;i<9;i++){const c=model('cloud_big',rnd(5,9),scene,rnd(-95,95),rnd(24,44),-130,0,false);clouds.push(c);}

