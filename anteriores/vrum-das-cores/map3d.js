/* ---------- o mundo em 3D ---------- */
const mapScene=new THREE.Scene();mapScene.environment=scene.environment;mapScene.environmentIntensity=.55;mapScene.background=new THREE.Color(0x3fa9e8);
mapScene.add(new THREE.HemisphereLight(0xcfe8ff,0x6a7f3a,1));
const msun=new THREE.DirectionalLight(0xffe4b8,2.6);msun.position.set(-8,14,6);msun.castShadow=true;msun.shadow.mapSize.set(2048,2048);Object.assign(msun.shadow.camera,{left:-12,right:12,top:14,bottom:-14,far:50});msun.shadow.normalBias=.03;mapScene.add(msun);
const mapCam=new THREE.PerspectiveCamera(36,1,1,200);
const SPOT={fazenda:[-2.6,-7],garagem:[2.8,-3.8],feira:[-2.8,-.4],ponte:[2.4,3.4],ceu:[-1.8,7]};
const road=new THREE.CatmullRomCurve3([[0,-9.5],[-2,-6],[.4,-4.2],[2,-2.8],[0,-1.6],[-2,.6],[0,2],[2,4.5],[.5,6],[-1,7.6]].map(([x,z])=>new THREE.Vector3(x,.08,z)));
const RIVER=2.2;
{const pts=road.getSpacedPoints(160),land=new THREE.Group(),sea=new THREE.Group();
 const near=(x,z,d)=>pts.some(p=>Math.hypot(p.x-x,p.z-z)<d)||Object.values(SPOT).some(([a,b])=>Math.hypot(a-x,b-z)<d+1.1);
 for(let r=-9;r<=9;r++)for(let c=-7;c<=7;c++){const x=c*2+(r&1),z=r*1.732,isl=(x/6.8)**2+(z/11.5)**2<1,river=Math.abs(z-1.732)<.5&&isl;
  if(!isl||river){model('hex_water',1,sea,x,-.12,z,0,false);if(Math.random()<.1&&isl)model('waterlily_A',1,mapScene,x+rnd(-.5,.5),-.1,z,rnd(0,6));continue;}
  model('hex_grass',1,land,x,0,z,0,false);
  if(!near(x,z,1.25)&&Math.abs(z-1.732)>1.2){const edge=(x/6.8)**2+(z/11.5)**2>.6;
   model(pick(edge?['mountain_A_grass_trees','mountain_C_grass_trees','hills_A_trees','trees_A_large']:['trees_A_large','trees_B_medium','hills_B','building_home_A_red','building_home_B_green','trees_A_medium']),rnd(.8,1),mapScene,x,0,z,(Math.random()*6|0)*Math.PI/3);}
  else if(!near(x,z,.7)&&Math.random()<.5)model(pick(['tree_single_A','tree_single_B','rock_single_A']),rnd(.7,1),mapScene,x+rnd(-.5,.5),0,z+rnd(-.5,.5));}
 for(const g of[land,sea]){g.updateMatrixWorld(true);const l=[];g.traverse(o=>{if(o.isMesh){const q=o.geometry.clone().applyMatrix4(o.matrixWorld);l.push(q);}});
  const m=new THREE.Mesh(mergeGeometries(l),texM.hex);m.receiveShadow=true;mapScene.add(m);}
 const pos=[],uv=[],idx=[];const N=300;
 for(let i=0;i<=N;i++){const t=i/N,p=road.getPointAt(t),d=road.getTangentAt(t),nx=-d.z,nz=d.x;for(const s of[-1,1]){pos.push(p.x+nx*s*.45,p.y,p.z+nz*s*.45);uv.push((s+1)/2,t*30);}}
 for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const tx=canvasTex(64,64,(c)=>{c.fillStyle='#565b63';c.fillRect(0,0,64,64);c.fillStyle='#f4f4ee';c.fillRect(2,0,5,64);c.fillRect(57,0,5,64);c.fillStyle='#ffd23c';c.fillRect(29,0,6,36);});tx.wrapT=THREE.RepeatWrapping;
 const rm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx,roughness:.9,side:THREE.DoubleSide}));rm.receiveShadow=true;mapScene.add(rm);}
const mfans=[];
const dec=(n,s,id,dx,dz,ry=0)=>{const o=model(n,s,mapScene,SPOT[id][0]+dx,0,SPOT[id][1]+dz,ry);if(o.userData.fan)mfans.push(o.userData.fan);return o;};
dec('building_windmill_red',1.9,'fazenda',-.6,-.4,.4);dec('building_grain',1.3,'fazenda',.9,.7);dec('fence_wood_straight',1.2,'fazenda',.2,1.3);
dec('building_C',.9,'garagem',.6,-.2,-.5);dec('car_taxi',1.5,'garagem',-.4,1,1);dec('car_police',1.5,'garagem',1.3,1.1,-.6);
dec('building_market_yellow',1.5,'feira',-.5,-.2,.6);dec('building_market_red',1.2,'feira',-.6,1.5,.9);dec('crate_open',2.4,'feira',.6,.9);dec('barrel',2.4,'feira',-1.4,.8);
dec('building_church_red',1.3,'ponte',1.2,.6,-.7);dec('building_home_A_blue',1.3,'ponte',1.3,-.4);
dec('building_castle_blue',1.6,'ceu',-.9,.3,.5);dec('tent',1.8,'ceu',1,1.2);
{const t=road.getTangentAt(.62);let best=0,bd=9;for(let i=0;i<=200;i++){const d=Math.abs(road.getPointAt(i/200).z-1.732);if(d<bd){bd=d;best=i/200;}}
 const p=road.getPointAt(best),d=road.getTangentAt(best);model('building_bridge_A',1,mapScene,p.x,-.1,p.z,Math.atan2(d.x,d.z)+Math.PI/2);}
const mclouds=[];for(let i=0;i<5;i++)mclouds.push(model('cloud_big',rnd(1,1.6),mapScene,rnd(-9,9),rnd(5,7),rnd(-9,9),0,false));
const mapCar=car.clone(true);mapCar.scale.setScalar(.42);mapScene.add(mapCar);
let mapAt=0,drive=null;
const PLACE_T={};for(const [id,[x,z]] of Object.entries(SPOT)){let best=0,bd=1e9;for(let i=0;i<=200;i++){const p=road.getPointAt(i/200),d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best=i/200;}}PLACE_T[id]=best;}
function fitMap(){mapCam.aspect=innerWidth/innerHeight;const th=Math.tan(mapCam.fov*Math.PI/360),dist=Math.max(5.6/(th*mapCam.aspect),9.6/th);
 mapCam.position.set(0,dist*.82,dist*.57+.3);mapCam.lookAt(0,0,.1);mapCam.updateProjectionMatrix();mapCam.updateMatrixWorld();if(state==='map')buildPlaces();}
function buildPlaces(){$('places').innerHTML='';for(const pl of PLACES){const b=document.createElement('button');b.className='place'+(done.has(pl.id)?' ok':'');
  const v=new THREE.Vector3(SPOT[pl.id][0],2.2,SPOT[pl.id][1]).project(mapCam);
  b.style.left=Math.min(innerWidth-46,Math.max(46,(v.x+1)/2*innerWidth))+'px';b.style.top=Math.max(118,(1-v.y)/2*innerHeight)+'px';
  b.innerHTML=`${pl.e}<span>${pl.n}</span>`;b.onclick=()=>startMission(pl);$('places').appendChild(b);}}
function driveTo(pl,cb){drive={from:mapAt,to:PLACE_T[pl.id],t:0,cb};}
function updateMap(dt){if(state!=='map'&&state!=='drive')return;
 for(const f of mfans)f.rotation.z+=dt*1.6;for(const c of mclouds){c.position.x+=dt*.25;if(c.position.x>10)c.position.x=-10;}
 if(drive){drive.t+=dt/(1+Math.abs(drive.to-drive.from)*3);const k=Math.min(1,drive.t),e=k*k*(3-2*k);mapAt=drive.from+(drive.to-drive.from)*e;}
 const p=road.getPointAt(mapAt),d=road.getTangentAt(mapAt),dir=drive&&drive.to<drive.from?-1:1;mapCar.position.set(p.x,p.y+Math.abs(Math.sin(T*10))*(drive?.05:.01),p.z);mapCar.rotation.y=Math.atan2(-d.x*dir,-d.z*dir);
 if(state==='drive'&&drive&&drive.t>=1.15){const f=drive.cb;drive=null;f();}
 if(state==='drive'){const r=()=>renderer.render(mapScene,mapCam);if(!window.__norender)r();}}
