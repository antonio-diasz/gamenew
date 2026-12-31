import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

import MODELS from './models.json';
import VOICE from './voice.json';
import {NUM,FEM,NAMES,L,MISSIONS,art} from './lines.js';
const $=id=>document.getElementById(id);
const COLORS=[
 {n:'vermelho',h:0xe0201b},{n:'azul',h:0x1466e0},{n:'amarelo',h:0xffc400},
 {n:'verde',h:0x17a84a},{n:'laranja',h:0xff7417},{n:'roxo',h:0x8a35c9},{n:'rosa',h:0xff5fa8}];
const css=h=>'#'+h.toString(16).padStart(6,'0');
const LANE=2.7, WAIT_Z=-10;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);

/* ---------- som e voz ---------- */
let ac, engineGain, engineOsc, voice, muted=false;
/* voz neural gravada dentro do jogo */
const buffers={};let queue=[],playing=null,talk=0;
function say(t){queue=[].concat(t);talk++;if(playing){try{playing.stop();}catch(e){}playing=null;}next(talk);}
async function next(id){if(id!==talk||muted||!ac)return;const t=queue.shift();if(!t)return;
 if(!VOICE[t]){console.warn('sem voz: '+t);return next(id);}
 try{if(!buffers[t])buffers[t]=await ac.decodeAudioData(Uint8Array.from(atob(VOICE[t]),c=>c.charCodeAt(0)).buffer);}catch(e){return next(id);}
 if(id!==talk)return;const src=ac.createBufferSource();src.buffer=buffers[t];src.connect(ac.destination);playing=src;src.onended=()=>{if(playing===src){playing=null;next(id);}};src.start();}
function audioInit(){ if(ac){if(ac.state!=='running')ac.resume();return;}
 try{ if(navigator.audioSession)navigator.audioSession.type='playback';
  ac=new (window.AudioContext||window.webkitAudioContext)();
  engineOsc=ac.createOscillator();engineOsc.type='sawtooth';engineOsc.frequency.value=55;
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=260;
  engineGain=ac.createGain();engineGain.gain.value=0;
  engineOsc.connect(f).connect(engineGain).connect(ac.destination);engineOsc.start();}catch(e){}}
function tone(freq,dur,delay=0,type='triangle',vol=.18){ if(!ac||muted)return;
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.value=freq;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.05);}
const chime=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.35,i*.09));
const boing=()=>{tone(220,.18,0,'sine',.2);tone(180,.25,.1,'sine',.18)};

/* ---------- cena ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,preserveDrawingBuffer:false});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(renderer);
scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
scene.environmentIntensity=.55;

function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
scene.background=canvasTex(1024,1024,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h);
 gr.addColorStop(0,'#1763c9');gr.addColorStop(.22,'#4a9bec');gr.addColorStop(.38,'#a8d8ff');gr.addColorStop(.47,'#ffe9c9');gr.addColorStop(1,'#ffe9c9');g.fillStyle=gr;g.fillRect(0,0,w,h);
 const su=g.createRadialGradient(w*.63,h*.19,0,w*.63,h*.19,150);su.addColorStop(0,'#ffffff');su.addColorStop(.14,'#fff6c8');su.addColorStop(.35,'rgba(255,225,140,.45)');su.addColorStop(1,'rgba(255,225,140,0)');g.fillStyle=su;g.fillRect(0,0,w,h);});
scene.fog=new THREE.Fog(0xdcebf5,60,175);
const camera=new THREE.PerspectiveCamera(60,1,.1,400);
scene.add(new THREE.HemisphereLight(0xbfe0ff,0x6a7f3a,.85));
const sun=new THREE.DirectionalLight(0xffe4b8,2.9);sun.position.set(-12,22,10);sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-16,right:16,top:22,bottom:-22,far:70});
sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);

const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.75,...o});
function mesh(geo,mat,x=0,y=0,z=0,parent=scene,shadow=true){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;}

const roadTex=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#474b52';g.fillRect(0,0,w,h);
 for(const x of[w/6,w/2,5*w/6])for(const o of[-62,62]){const gr=g.createLinearGradient(x+o-34,0,x+o+34,0);gr.addColorStop(0,'rgba(20,22,26,0)');gr.addColorStop(.5,'rgba(20,22,26,.22)');gr.addColorStop(1,'rgba(20,22,26,0)');g.fillStyle=gr;g.fillRect(x+o-34,0,68,h);}
 for(let i=0;i<34000;i++){const v=45+Math.random()*75|0;g.fillStyle=`rgba(${v},${v+2},${v+6},.75)`;g.fillRect(Math.random()*w,Math.random()*h,rnd(1,3.5),rnd(1,3.5));}
 g.fillStyle='#fbfbf3';g.fillRect(26,0,18,h);g.fillRect(w-44,0,18,h);
 g.fillStyle='#ffd23c';[w/3,2*w/3].forEach(x=>g.fillRect(x-9,0,18,h*.55));});
roadTex.wrapS=roadTex.wrapT=THREE.RepeatWrapping;roadTex.repeat.set(1,28);
const ground=(w,l,mat,x,y)=>{const m=mesh(new THREE.PlaneGeometry(w,l),mat,x,y,-l/2+25,scene,false);m.rotation.x=-Math.PI/2;return m;};
ground(9,200,M(0xffffff,{map:roadTex,roughness:.72,metalness:.05,envMapIntensity:.5}),0,0);
const grassTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5fae38';g.fillRect(0,0,w,h);
 for(let i=0;i<160;i++){const x=Math.random()*w,y=Math.random()*h,r=rnd(15,60),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,pick(['rgba(150,210,70,.35)','rgba(40,120,45,.3)']));gr.addColorStop(1,'rgba(90,170,55,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
 g.lineWidth=2;for(let i=0;i<9000;i++){g.strokeStyle=pick(['#4a9230','#7cc64a','#57a535','#93d25a']);const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-3,3),y-rnd(4,11));g.stroke();}});
grassTex.wrapS=grassTex.wrapT=THREE.RepeatWrapping;grassTex.repeat.set(30,22);
ground(300,220,M(0xffffff,{map:grassTex,roughness:1,envMapIntensity:.3}),0,-.03);

const curbs=[];const cg=new RoundedBoxGeometry(.42,.14,2,2,.05);const cr=M(0xe0322a,{roughness:.45}),cw=M(0xfbfbf6,{roughness:.45});
for(let i=0;i<50;i++)for(const s of[-1,1])curbs.push(mesh(cg,i%2?cr:cw,s*4.72,.05,20-i*2,scene,false));

/* junta as peças paradas de cada grupo (menos chamadas de desenho = mais fluido no iPhone) */
function bake(g){const by=new Map();for(const m of[...g.children]){if(!m.isMesh||m.userData.solto)continue;m.updateMatrix();
  let geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrix);
  for(const n of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(n)&&!(n==='color'&&m.material.vertexColors))geo.deleteAttribute(n);
  if(!geo.attributes.uv)geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
  const k=m.material.uuid+m.castShadow;if(!by.has(k))by.set(k,{mat:m.material,cast:m.castShadow,l:[]});by.get(k).l.push(geo);g.remove(m);}
 for(const {mat,cast,l} of by.values())mesh(mergeGeometries(l),mat,0,0,0,g,cast);return g;}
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
for(let i=0;i<26;i++){const s=i%2?1:-1,o=model('fence_wood_straight',1.3,scene,s*5.6,0,20-(i>>1)*10,Math.PI/2,false);scenery.push(o);}
const flowerM=[0xffffff,0xffd21f,0xff6fae,0xff5340,0xa66bff].map(c=>M(c,{roughness:.6,emissive:c,emissiveIntensity:.15}));
const petal=new THREE.SphereGeometry(.11,8,6);
for(let i=0;i<26;i++)for(const s of[-1,1]){const g=new THREE.Group(),fm=pick(flowerM);for(let j=0;j<7;j++)mesh(petal,fm,-s*rnd(-.5,.5),rnd(.08,.2),rnd(-2.4,0),g,false).receiveShadow=false;g.position.set(s*6.5,0,21-i*5);scene.add(bake(g));scenery.push(g);}
for(let i=0;i<10;i++)model(pick(['mountain_A_grass_trees','mountain_B_grass','mountain_C_grass_trees']),rnd(14,22),scene,-95+i*21+rnd(-5,5),-9,-118-rnd(0,18),rnd(0,6),false);
const clouds=[];for(let i=0;i<9;i++){const c=model('cloud_big',rnd(5,9),scene,rnd(-95,95),rnd(24,44),-130,0,false);clouds.push(c);}

/* ---------- o carro ---------- */
const paint=new THREE.MeshPhysicalMaterial({color:COLORS[0].h,metalness:.35,roughness:.32,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.3});
const glass=new THREE.MeshPhysicalMaterial({color:0x16283a,metalness:.6,roughness:.06,clearcoat:1,envMapIntensity:1.8});
const black=M(0x121316,{roughness:.6}), rubber=M(0x17181a,{roughness:.92}), chrome=M(0xe6e9ee,{metalness:1,roughness:.18});
const car=new THREE.Group(), body=new THREE.Group(), wheels=[];car.add(body);scene.add(car);
// carroceria "esculpida": seções arredondadas ao longo do comprimento, com curvas suaves
function loft(keys,mat,exp=.42,taper=0,parent=body){
 const at=(t,i)=>{let k=0;while(k<keys.length-2&&t>keys[k+1][0])k++;const p0=keys[Math.max(k-1,0)],p1=keys[k],p2=keys[k+1],p3=keys[Math.min(k+2,keys.length-1)];
  const u=(t-p1[0])/(p2[0]-p1[0]),m1=(p2[i]-p0[i])/2,m2=(p3[i]-p1[i])/2,u2=u*u,u3=u2*u;
  return (2*u3-3*u2+1)*p1[i]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*p2[i]+(u3-u2)*m2;};
 const N=90,R=64,pos=[],idx=[],a0=keys[0][0],a1=keys[keys.length-1][0];
 for(let i=0;i<=N;i++){const z=a0+(a1-a0)*i/N,w=Math.max(.001,at(z,1)),lo=at(z,2),hi=Math.max(lo+.001,at(z,3)),cy=(lo+hi)/2,hh=(hi-lo)/2;
  for(let j=0;j<=R;j++){const a=j/R*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=Math.sign(c)*Math.abs(c)**exp,y=Math.sign(s)*Math.abs(s)**exp;
   pos.push(x*w*(1-taper*Math.max(0,y)),cy+y*hh,z);}}
 for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+R+1;idx.push(a,a+1,b,b,a+1,b+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
 return mesh(geo,mat,0,0,0,parent);}
paint.metalness=.45;paint.roughness=.26;paint.envMapIntensity=1.6;paint.side=glass.side=THREE.DoubleSide;
{ // [z, meia largura, base, topo]  (frente = z negativo)
 loft([[-2.2,.05,.55,.62],[-2.12,.62,.4,.76],[-1.75,.93,.32,.9],[-1.2,.98,.34,.99],[-.6,.93,.3,1.04],[.4,.93,.3,1.1],[1.2,1.0,.34,1.16],[1.8,.95,.36,1.14],[2.1,.82,.42,1.05],[2.2,.05,.68,.76]],paint,.5,.08);
 loft([[-.95,.05,.96,1.02],[-.65,.6,.92,1.3],[-.2,.74,.92,1.66],[.35,.76,.92,1.74],[.85,.72,.92,1.62],[1.3,.62,.95,1.33],[1.55,.05,1.08,1.14]],glass,.55,.24);
 loft([[-.28,.03,1.62,1.64],[-.05,.5,1.6,1.73],[.35,.58,1.63,1.785],[.75,.53,1.6,1.73],[.98,.03,1.6,1.62]],paint,.55,.1);
 for(const x of[-1,1]){
  for(const z of[-1.32,1.32]){const f=mesh(new THREE.TorusGeometry(.49,.085,14,36,Math.PI),paint,x*.955,.41,z,body);f.rotation.y=Math.PI/2;
   const d=mesh(new THREE.CircleGeometry(.47,32,0,Math.PI),black,x*.952,.41,z,body);d.rotation.y=x*Math.PI/2;}
  mesh(new RoundedBoxGeometry(.12,.17,1.75,3,.05),black,x*.93,.36,0,body);
  mesh(new RoundedBoxGeometry(.3,.17,.22,4,.08),paint,x*1.02,1.19,-.55,body);
  mesh(new THREE.BoxGeometry(.03,.045,.22),chrome,x*.945,.93,.3,body);
 }
 const tail=M(0xff2a20,{emissive:0xd8140a,emissiveIntensity:1.1,roughness:.2});
 const head=M(0xffffff,{emissive:0xfff2c0,emissiveIntensity:1,roughness:.1});
 for(const x of[-1,1]){
  mesh(new RoundedBoxGeometry(.52,.15,.14,4,.065),tail,x*.5,.92,2.13,body);
  const h=mesh(new THREE.SphereGeometry(.17,24,16),head,x*.55,.69,-2.07,body);h.scale.set(1.35,.7,.7);
  mesh(new THREE.CylinderGeometry(.1,.1,.25,20),chrome,x*.48,.44,2.14,body).rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.07,.07,.26,20),black,x*.48,.44,2.15,body).rotation.x=Math.PI/2;
  mesh(new THREE.BoxGeometry(.08,.2,.12),black,x*.6,1.2,1.82,body);
 }
 mesh(new RoundedBoxGeometry(1.7,.08,.36,3,.035),paint,0,1.33,1.85,body);
 mesh(new RoundedBoxGeometry(1.45,.22,.2,3,.09),black,0,.48,2.08,body);
 mesh(new RoundedBoxGeometry(.9,.2,.12,3,.05),black,0,.47,-2.12,body);
 const plate=canvasTex(256,96,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1746a2';g.fillRect(0,0,w,22);g.fillStyle='#111';g.font='bold 54px Arial';g.textAlign='center';g.fillText('VRUM',w/2,78);});
 mesh(new THREE.PlaneGeometry(.6,.23),new THREE.MeshBasicMaterial({map:plate}),0,.66,2.215,body);
 const blob=canvasTex(128,256,(g)=>{g.filter='blur(14px)';g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.roundRect(24,26,80,204,30);g.fill();});
 bake(body);
 const sh=mesh(new THREE.PlaneGeometry(2.8,5.2),new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}),0,.015,0,car,false);sh.rotation.x=-Math.PI/2;sh.receiveShadow=false;
 for(const x of[-.92,.92])for(const z of[-1.32,1.32]){const w=new THREE.Group();w.position.set(x,.42,z);car.add(w);
  mesh(new THREE.TorusGeometry(.29,.135,20,44),rubber,0,0,0,w).rotation.y=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.27,.27,.22,32),black,0,0,0,w).rotation.z=Math.PI/2;
  const o=Math.sign(x)*.13;
  mesh(new THREE.TorusGeometry(.235,.03,12,40),chrome,o,0,0,w).rotation.y=Math.PI/2;
  for(let i=0;i<10;i++){const a=i*Math.PI/5;const sp=mesh(new THREE.BoxGeometry(.04,.22,.04),chrome,o,Math.cos(a)*.11,Math.sin(a)*.11,w);sp.rotation.x=a;}
  mesh(new THREE.SphereGeometry(.07,18,12),chrome,o,0,0,w);wheels.push(bake(w));}
}

/* ---------- itens ---------- */
let items=[];
function balloon(c){const g=new THREE.Group();const m=new THREE.MeshPhysicalMaterial({color:c.h,roughness:.22,clearcoat:1,emissive:c.h,emissiveIntensity:.12,envMapIntensity:.7});
 const b=mesh(new THREE.SphereGeometry(1.08,32,24),m,0,2.35,0,g);b.scale.y=1.18;
 mesh(new THREE.ConeGeometry(.2,.3,12),m,0,1,0,g);mesh(new THREE.CylinderGeometry(.02,.02,.9,5),M(0xffffff),0,.45,0,g);
 const ring=mesh(new THREE.TorusGeometry(1.15,.09,8,40),new THREE.MeshBasicMaterial({color:c.h}),0,.06,0,g,false);ring.rotation.x=Math.PI/2;return g;}
function star(){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.55:1.15;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
 const geo=new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:4});geo.center();
 const g=new THREE.Group();mesh(geo,M(0xffc814,{metalness:.55,roughness:.25,emissive:0xb87700,emissiveIntensity:.45}),0,1.8,0,g);return g;}
function clearItems(){items.forEach(i=>scene.remove(i.o));items=[];}
function addItem(o,lane,data){o.position.set(lane*LANE,0,-52);scene.add(o);items.push({o,lane,shake:0,...data});}

/* ---------- o que se aprende: cores, animais, formas, frutas ---------- */
const soft=(c,o={})=>M(c,{roughness:.4,...o});
function stand(tint){const g=new THREE.Group();const r=mesh(new THREE.TorusGeometry(1.15,.09,8,40),new THREE.MeshBasicMaterial({color:tint}),0,.06,0,g,false);r.rotation.x=Math.PI/2;return g;}
const sph=(g,c,r,x,y,z,sx=1,sy=1,sz=1)=>{const m=mesh(new THREE.SphereGeometry(r,28,20),soft(c),x,y,z,g);m.scale.set(sx,sy,sz);return m;};
const cone=(g,c,r,h,x,y,z,rz=0,seg=16)=>{const m=mesh(new THREE.ConeGeometry(r,h,seg),soft(c),x,y,z,g);m.rotation.z=rz;return m;};
function eyes(g,y,z,dx,r=.13){for(const s of[-1,1]){sph(g,0xffffff,r*1.5,s*dx,y,z);sph(g,0x14161c,r,s*dx,y,z+r*1.15);sph(g,0xffffff,r*.3,s*dx+.04,y+.05,z+r*2.05);}}
function animal(v){const g=stand(0xffffff),Y=1.9;
 if(v.n==='vaca'){sph(g,0xfaf7f2,1,0,Y,0);for(const s of[-1,1]){cone(g,0xe8d9a8,.17,.55,s*.5,Y+1.02,0,-s*.35);sph(g,0x2b2523,.33,s*1,Y+.3,0,1.3,.7,.6);}sph(g,0x2b2523,.5,-.55,Y+.45,.45,1,1.1,.7);sph(g,0xffaebc,.6,0,Y-.45,.68,1.25,.75,.8);for(const s of[-1,1])sph(g,0x8a3550,.09,s*.22,Y-.42,1.16,1,1.3,.5);eyes(g,Y+.22,.84,.38);}
 if(v.n==='cachorro'){sph(g,0xc98a4b,1,0,Y,0);for(const s of[-1,1])sph(g,0x6e4224,.45,s*.95,Y+.1,0,.6,1.5,.6);sph(g,0xf4dcb8,.5,0,Y-.35,.75,1.2,.85,.8);sph(g,0x1c1412,.18,0,Y-.15,1.2);sph(g,0xff6f8a,.17,0,Y-.65,1.02,1,1.3,.5);eyes(g,Y+.25,.82,.36);}
 if(v.n==='gato'){sph(g,0x9aa3b2,1,0,Y,0);for(const s of[-1,1]){cone(g,0x9aa3b2,.4,.75,s*.62,Y+.95,0,-s*.35);cone(g,0xffa6bb,.22,.45,s*.6,Y+.92,.22,-s*.35);for(const d of[-.1,.1])mesh(new THREE.BoxGeometry(.75,.03,.03),soft(0xffffff),s*.8,Y-.3+d,.9,g).rotation.z=s*d;}sph(g,0xffffff,.4,0,Y-.38,.75,1.3,.8,.8);sph(g,0xff6f8a,.12,0,Y-.2,1.1);eyes(g,Y+.22,.84,.36);}
 if(v.n==='porco'){sph(g,0xffa9bd,1,0,Y,0);for(const s of[-1,1])cone(g,0xff86a3,.36,.6,s*.66,Y+.9,0,-s*.55);const n=mesh(new THREE.CylinderGeometry(.42,.42,.3,28),soft(0xff86a3),0,Y-.25,1,g);n.rotation.x=Math.PI/2;for(const s of[-1,1])sph(g,0x8a3550,.09,s*.15,Y-.25,1.16,.8,1.2,.4);eyes(g,Y+.32,.82,.38);}
 if(v.n==='sapo'){sph(g,0x4fbb46,1,0,Y,0,1.15,.85,1);for(const s of[-1,1])sph(g,0x4fbb46,.42,s*.55,Y+.75,.25);eyes(g,Y+.8,.55,.55,.16);const m=mesh(new THREE.TorusGeometry(.5,.055,8,30,Math.PI),soft(0x1d5c20),0,Y,1.0,g);m.rotation.z=Math.PI;for(const s of[-1,1])sph(g,0xff8fa3,.14,s*.72,Y-.15,.82,1,.7,.4);}
 if(v.n==='pintinho'){sph(g,0xffd629,1,0,Y,0);cone(g,0xff8a1c,.25,.5,0,Y-.15,1.15,0,4).rotation.x=Math.PI/2;for(const s of[-1,1])sph(g,0xf5b400,.42,s*.95,Y-.2,0,.5,1,.8);for(const s of[-1,0,1])cone(g,0xf5b400,.09,.4,s*.14,Y+1.1,0,-s*.5);eyes(g,Y+.22,.84,.33);}
 return g;}
function solid(shape,c){const geo=new THREE.ExtrudeGeometry(shape,{depth:.45,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:5,curveSegments:32});geo.center();const g=stand(c);mesh(geo,soft(c,{roughness:.28,emissive:c,emissiveIntensity:.18}),0,1.95,0,g);return g;}
function outline(n){const s=new THREE.Shape();
 if(n==='círculo')s.absarc(0,0,1.05,0,Math.PI*2);
 if(n==='quadrado'){s.moveTo(-.95,-.95);s.lineTo(.95,-.95);s.lineTo(.95,.95);s.lineTo(-.95,.95);}
 if(n==='triângulo'){s.moveTo(-1.2,-.85);s.lineTo(1.2,-.85);s.lineTo(0,1.25);}
 if(n==='coração'){s.moveTo(0,-1.1);s.bezierCurveTo(-.4,-.7,-1.25,-.2,-1.2,.45);s.bezierCurveTo(-1.15,1.2,-.25,1.25,0,.55);s.bezierCurveTo(.25,1.25,1.15,1.2,1.2,.45);s.bezierCurveTo(1.25,-.2,.4,-.7,0,-1.1);}
 return s;}
function fruit(v){const g=stand(0xffffff),Y=1.9,stem=(y)=>mesh(new THREE.CylinderGeometry(.06,.08,.45,10),soft(0x6b4226),0,y,0,g),leafy=(x,y)=>sph(g,0x3fa63a,.3,x,y,0,1.4,.45,.6);
 if(v.n==='maçã'){sph(g,0xe3261f,.7,-.33,Y,0,1,1.2,1);sph(g,0xe3261f,.7,.33,Y,0,1,1.2,1);stem(Y+.95);leafy(.4,Y+1.05);}
 if(v.n==='laranja'){sph(g,0xff8c12,1,0,Y,0);stem(Y+1.02);leafy(.4,Y+1.05);}
 if(v.n==='banana'){const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.15,Y+.55,0),new THREE.Vector3(0,Y-1.05,0),new THREE.Vector3(1.15,Y+.55,0));mesh(new THREE.TubeGeometry(curve,40,.34,18),soft(0xffd81f),0,0,0,g);for(const s of[-1,1]){sph(g,0xe8bd10,.34,s*1.15,Y+.55,0);sph(g,0x5a4018,.14,s*1.3,Y+.85,0);}}
 if(v.n==='uva'){[[-.55,.55],[0,.6],[.55,.55],[-.3,.1],[.3,.1],[-.55,.2],[.55,.2],[0,-.35],[0,.2],[-.25,-.2],[.25,-.2],[0,-.75]].forEach(([x,y],i)=>sph(g,0x8a35c9,.37,x,Y+y,(i%3)*.12));stem(Y+1.05);leafy(.35,Y+1.05);}
 if(v.n==='melancia'){const half=(r,d,c,z)=>{const s=new THREE.Shape();s.absarc(0,0,r,Math.PI,Math.PI*2);const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:40});geo.translate(0,0,-d/2);mesh(geo,soft(c),0,Y+.55,z,g);};half(1.35,.4,0x1f8a3a,0);half(1.2,.44,0xf2f7d8,0);half(1.08,.48,0xf0384a,0);for(const [x,y] of[[-.6,-.25],[-.2,-.55],[.3,-.5],[.65,-.2],[.05,-.2]])sph(g,0x20130f,.07,x,Y+.55+y,.25,.8,1.3,.6);}
 return g;}
const pic=t=>`<span class="pic">${t}</span>`;
const SETS={
 cores:{list:COLORS,make:v=>balloon(v),icon:v=>`<span class="dot" style="background:${css(v.h)}"></span>`,ask:v=>`Pegue o balão ${v.n}!`,yes:v=>`Muito bem! ${v.n}!`},
 animais:{list:[{n:'vaca',e:'🐮',s:'muuu'},{n:'cachorro',e:'🐶',s:'au, au'},{n:'gato',e:'🐱',s:'miau'},{n:'porco',e:'🐷',s:'óinc, óinc'},{n:'sapo',e:'🐸',s:'croac, croac'},{n:'pintinho',e:'🐥',s:'piu, piu'}],make:v=>animal(v),icon:v=>pic(v.e),ask:v=>`Cadê o ${v.n}?`,yes:v=>`Muito bem! O ${v.n} faz ${v.s}!`},
 formas:{list:[{n:'círculo',e:'●'},{n:'quadrado',e:'■'},{n:'triângulo',e:'▲'},{n:'coração',e:'♥'}],make:(v,t)=>solid(outline(v.n),t.h),icon:v=>pic(v.e),ask:v=>`Pegue o ${v.n}!`,yes:v=>`Muito bem! ${v.n}!`},
 frutas:{list:[{n:'maçã',e:'🍎',f:1},{n:'banana',e:'🍌',f:1},{n:'laranja',e:'🍊',f:1},{n:'uva',e:'🍇',f:1},{n:'melancia',e:'🍉',f:1}],make:v=>fruit(v),icon:v=>pic(v.e),ask:v=>`Cadê a ${v.n}?`,yes:v=>`Hum, que delícia! ${v.n}!`}};

const confetti=[];const cfg=new THREE.PlaneGeometry(.22,.32);
const cfm=COLORS.map(c=>new THREE.MeshBasicMaterial({color:c.h,side:THREE.DoubleSide}));
function burst(x,y,z,n=60,mat){for(let i=0;i<n;i++){const m=new THREE.Mesh(cfg,mat||pick(cfm));m.position.set(x,y,z);scene.add(m);
 confetti.push({m,v:new THREE.Vector3(rnd(-5,5),rnd(2,11),rnd(-4,4)),life:rnd(1,1.9)});}}

/* ---------- jogo ---------- */
let state='menu', round=0, lane=0, target=null, goal=0, count=0, speed=9, idle=0, wrong=0, chosen=null, after=null, stars=0, level=0, prompt='';
function banner(html,show=true){$('banner').innerHTML=html;$('banner').hidden=!show;}
function ask(t){prompt=t;say(t);idle=0;}
function later(s,fn){after={t:s,fn};}
/* ---------- mundo: lugares, missões, carga, letras ---------- */
const PLACES=[
 {id:'fazenda',n:'Fazenda',e:'🐮',x:25,y:16,kind:'animais',intro:'Fazenda! Os bichinhos querem passear.',tip:'Brinquem de imitar o som de um bicho.'},
 {id:'garagem',n:'Garagem',e:'🎈',x:72,y:34,kind:'cores',intro:'Garagem das cores!',tip:'Achem juntos algo vermelho na sala.'},
 {id:'feira',n:'Feira',e:'🍌',x:28,y:55,kind:'frutas',intro:'Feira! Vamos encher o carro.',tip:'Contem três frutas na cozinha.'},
 {id:'ponte',n:'Ponte',e:'🔺',x:73,y:74,kind:'formas',intro:'A ponte! Vamos achar as formas.',tip:'Procurem algo redondo em casa.'},
 {id:'ceu',n:'Estrelas',e:'⭐',x:29,y:90,kind:'numeros',intro:'Vamos contar estrelas!',tip:'Contem os dedinhos juntos.'}];
let mission=null,step=0,cargo=[],passenger=null,lastThing=null,colorNow=null;const done=new Set();
function clearCargo(){cargo.forEach(c=>car.remove(c));cargo=[];passenger=null;$('letter').hidden=true;}
function showMap(line){state='map';after=null;clearItems();clearActivities();clearCargo();banner('',false);lane=0;$('map').hidden=false;
 buildPlaces();const nx=PLACES.find(p=>!done.has(p.id));$('adult').textContent='Para os pais: '+nx.tip;prompt=line;say(line);idle=0;}
function startMission(pl){if(state!=='map')return;audioInit();mission=pl;step=0;state='drive';say([]);$('places').innerHTML='';
 driveTo(pl,()=>{$('map').hidden=true;setTheme(pl.id);state='party';prompt=L.intro[pl.id];say(prompt);later(3,runStep);});}
const big=t=>`<span class="pic">${t}</span>`;
function word(icon,t){banner(`${icon}<span class="word">${t.toUpperCase()}</span>`);}
function choose(kind,name,icon){const set=SETS[kind];target=set.list.find(v=>v.n===name);
 const trio=shuffle([target,...shuffle(set.list.filter(v=>v!==target)).slice(0,2)]),tint=pick(COLORS.slice(0,6));
 trio.forEach((v,i)=>addItem(set.make(v,tint),i-1,{val:v,kind}));word(icon||set.icon(target),name);state='approach';}
function runStep(){clearItems();clearActivities();chosen=null;wrong=0;$('letter').hidden=true;round++;target=null;
 if(step>=MISSIONS[mission.id].length)return endMission();
 const [type,a,b]=MISSIONS[mission.id][step];
 if(type==='find'){choose(a,a&&b);ask(L.find(a,b));}
 if(type==='paint'){choose('cores',a);actType='paint';ask(L.paint(a));}
 if(type==='feed'){if(!passenger){passenger=animal(SETS.animais.list.find(v=>v.n===a));load(passenger);}actType='feed';choose('frutas',b);ask(L.hungry(a,b));}
 if(type==='stars'){goal=a;count=0;showCount();ask(L.stars(a));spawnStar();}
 if(type==='bubbles')startBubbles(a);
 if(type==='light')startLight();
 if(type==='wash')startWash(a);}
function stepDone(sec=2.6){step++;state='party';actType=null;later(sec,()=>{banner('',false);state='party';later(1.2,runStep);});}
function showLetter(l,text){$('letter').innerHTML=`<i>${l}</i>${text}`;$('letter').hidden=false;}
function load(o){o.remove(o.children[0]);o.scale.setScalar(.36);o.rotation.set(0,Math.PI,0);o.position.set(0,1.2,.35);car.add(o);cargo.push(o);}
function endMission(){done.add(mission.id);const th=lastThing||{n:'carro'},l=th.n[0].toUpperCase(),my=$('initial').value;
 state='party';chime();burst(0,4,-6,140);showLetter(l,`de ${th.n}`);say(lastThing?L.letter(l,th.n):[]);
 const go=()=>{$('letter').hidden=true;if(done.size>=3){clearItems();clearCargo();banner('',false);state='map';$('places').innerHTML='';$('sleep').hidden=false;say(L.sleep);}else showMap(L.next);};
 later(3.5,()=>{if(my){showLetter(my,'do seu nome');say(L.name(my));later(3.5,go);}else go();});}
for(const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')$('initial').add(new Option(l,l));
try{$('initial').value=localStorage.getItem('vrum-letra')||'';}catch(e){}
$('initial').onchange=()=>{try{localStorage.setItem('vrum-letra',$('initial').value);}catch(e){}};

/* cada lugar tem a sua paisagem */
const themed=[];
function prop(theme,side,i){const g=new THREE.Group();
 if(theme==='fazenda'){if(i%3===0){mesh(new RoundedBoxGeometry(3,2.4,3.6,2,.1),soft(0xc8362c),0,1.2,0,g);mesh(new THREE.ConeGeometry(2.7,1.5,4),soft(0xf4f0e6),0,3.1,0,g).rotation.y=Math.PI/4;mesh(new THREE.BoxGeometry(.1,1.5,1.3),soft(0xf4f0e6),-side*1.52,.75,0,g);}
  else{const h=mesh(new THREE.CylinderGeometry(.75,.75,1.1,24),soft(0xf0c64a,{roughness:1}),0,.75,0,g);h.rotation.x=Math.PI/2;}}
 if(theme==='feira'){mesh(new THREE.BoxGeometry(1.4,.9,2.4),soft(0xa9743f),0,.45,0,g);for(const z of[-1.1,1.1])mesh(new THREE.CylinderGeometry(.06,.06,2.4,8),soft(0x6b4226),0,1.2,z,g);
  for(let k=0;k<6;k++)mesh(new THREE.BoxGeometry(1.9,.14,.45),soft(k%2?0xffffff:[0xe0322a,0x17a84a,0xff7417][i%3]),0,2.45,-1.13+k*.45,g);
  for(let k=0;k<9;k++)sph(g,[0xe3261f,0xffd81f,0xff8c12][k%3],.24,-side*(.1+(k%2)*.35),1.05,-1+k*.25);}
 if(theme==='garagem'){if(i%2){for(let k=0;k<3;k++)mesh(new THREE.TorusGeometry(.55,.24,12,28),rubber,0,.25+k*.46,0,g).rotation.x=Math.PI/2;}
  else{mesh(new THREE.ConeGeometry(.4,1.1,20),soft(0xff6a13),0,.65,0,g);mesh(new THREE.CylinderGeometry(.17,.24,.2,20),soft(0xffffff),0,.68,0,g);mesh(new THREE.BoxGeometry(.9,.1,.9),soft(0xff6a13),0,.05,0,g);}}
 if(theme==='ponte'){mesh(new THREE.BoxGeometry(.3,2,.3),soft(0xd9523a),0,1,0,g);mesh(new THREE.BoxGeometry(.18,.18,7),soft(0xd9523a),0,1.9,-3.5,g);mesh(new THREE.BoxGeometry(1.2,.35,7),soft(0xb9bec6),0,-.1,-3.5,g);}
 if(theme==='ceu'){const st=new THREE.Mesh(new THREE.OctahedronGeometry(.45),M(0xffd84a,{emissive:0xffb400,emissiveIntensity:.8}));st.position.y=rnd(2,5);g.add(st);}
 bake(g);g.position.set(side*(theme==='ponte'?5.6:theme==='feira'||theme==='garagem'?7:8),0,0);return g;}
for(const pl of PLACES)for(let i=0;i<(pl.id==='ponte'?20:14);i++){const side=i%2?1:-1,o=prop(pl.id,side,i);o.position.z=20-(pl.id==='ponte'?(i>>1)*7:i*9.2);o.userData={theme:pl.id,span:pl.id==='ponte'?70:130};o.visible=false;scene.add(o);themed.push(o);}
const groundM=scene.children.find(o=>o.material&&o.material.map===grassTex).material;
function setTheme(id){for(const o of themed)o.visible=o.userData.theme===id;
 const water=id==='ponte';for(const o of scenery)o.visible=!water&&!(o.userData.big&&id!=='fazenda'&&id!=='ceu');
 groundM.map=water?null:grassTex;groundM.color.set({fazenda:0xffffff,garagem:0xbfc8c4,feira:0xffe3a0,ponte:0x2f93e8,ceu:0x8f9fe8}[id]);groundM.roughness=water?.15:1;groundM.needsUpdate=true;}

function showCount(){banner(`<span class="num">${goal}</span><span class="pips">${Array.from({length:goal},(_,i)=>`<i class="${i<count?'on':''}">★</i>`).join('')}</span>`);}
function spawnStar(){clearItems();chosen=null;addItem(star(),pick([-1,0,1]),{});state='approach';}
function win(){stars++;$('score').textContent='⭐ '+stars;chime();}
function collect(it){
 lane=0;const x=it.o.position.x,z=it.o.position.z;
 if(!it.val){burst(x,1.8,z,30,cfm[2]);clearItems();count++;showCount();tone(523*Math.pow(1.122,count),.3);say(FEM[count]);idle=0;state='party';
  if(count<goal)later(1.3,spawnStar);else later(1.3,()=>{win();burst(0,4,-6,120);say(L.starsDone(goal));stepDone(3);});return;}
 burst(x,2.4,z,60,it.kind==='cores'?cfm[COLORS.indexOf(it.val)]:undefined);scene.remove(it.o);items=items.filter(i=>i!==it);win();
 const v=it.val;lastThing=v;
 if(actType==='paint'){paint.color.set(v.h);items.forEach(i=>scene.remove(i.o));items=[];say(L.painted(v.n));burst(0,2,0,60,cfm[COLORS.indexOf(v)]);stepDone(3.2);return;}
 clearItems();
 if(actType==='feed'){say([L.ate,L.yes('frutas',v.n)]);hop=1.6;stepDone(3.8);return;}
 say(L.yes(it.kind,v.n));if(it.kind==='animais'){cargo.forEach(c=>car.remove(c));cargo=[];load(it.o);passenger=it.o;}stepDone(3);}

/* atividades: bolhas, semáforo, banho */
let actType=null,bubbles=[],spots=[],light=null,walker=null,hop=0,popped=0,total=0,lightT=0;
const bubbleM=new THREE.MeshPhysicalMaterial({color:0x7fd6ff,emissive:0x2a7fb0,emissiveIntensity:.35,transparent:true,opacity:.7,roughness:.02,metalness:.1,iridescence:1,iridescenceIOR:1.6,envMapIntensity:2.5,depthWrite:false});
const bubbleG=new THREE.SphereGeometry(.75,32,24);
const mudM=M(0x6b4526,{roughness:1}),mudG=new THREE.SphereGeometry(.22,14,10);
function screenOf(p){const v=p.clone().project(camera);return[Math.round((v.x+1)/2*innerWidth),Math.round((1-v.y)/2*innerHeight)];}
function clearActivities(){bubbles.forEach(b=>scene.remove(b));bubbles=[];spots.forEach(b=>b.parent.remove(b));spots=[];if(light){scene.remove(light);light=null;}if(walker){scene.remove(walker);walker=null;}}
function startBubbles(n){popped=0;total=n;state='bubbles';banner(`${big('🫧')}<span class="word">BOLHAS</span>`);ask(L.bubbles);
 for(let i=0;i<n;i++){const b=new THREE.Mesh(bubbleG,bubbleM);b.position.set((i%3-1)*1.7+rnd(-.3,.3),2+Math.floor(i/3)*1.7+rnd(-.2,.2),-6-rnd(0,1.5));b.userData={y:b.position.y,p:rnd(0,6)};scene.add(b);bubbles.push(b);}}
function startWash(n){popped=0;total=n;state='wash';banner(`${big('🧽')}<span class="word">BANHO</span>`);ask(L.wash);
 const at=[[0,1.2,2.2],[-.55,.8,2.2],[.6,1.05,2.05],[0,1.9,.2],[.5,.6,2.25]];
 for(let i=0;i<n;i++){const m=mesh(mudG,mudM,...at[i],car,false);m.scale.set(1.3,.95,.28);spots.push(m);}}
function startLight(){state='party';lightT=0;banner(`<span class="dot" style="background:#e0201b"></span><span class="word">PARE</span>`);
 light=new THREE.Group();model('trafficlight_A',6,light,0,0,0,0);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.34,24,16),new THREE.MeshBasicMaterial({color:0xff2318}));lamp.position.set(-.12,4.1,.75);light.add(lamp);light.userData.lamp=lamp;light.position.set(2.3,0,-9);scene.add(light);
 walker=animal(SETS.animais.list.find(v=>v.n==='pintinho'));walker.remove(walker.children[0]);walker.scale.setScalar(.6);walker.position.set(-4.5,0,-5);scene.add(walker);state='stop';ask(L.stop);}
function nearest(list,x,y){let best=null,d=1e9;for(const o of list){const [a,b]=screenOf(o.getWorldPosition(new THREE.Vector3()));const q=Math.hypot(a-x,b-y);if(q<d){d=q;best=o;}}return best;}
function touchAt(x,y){idle=0;
 if(state==='bubbles'||state==='wash'){const list=state==='bubbles'?bubbles:spots,o=nearest(list,x,y);if(!o)return;const p=o.getWorldPosition(new THREE.Vector3());
  o.parent.remove(o);list.splice(list.indexOf(o),1);popped++;tone(600+popped*90,.18,0,'sine',.25);burst(p.x,p.y,p.z,14,cfm[1]);
  say(NUM[popped]);if(!list.length){const wash=state==='wash';state='party';later(1.1,()=>{win();say(wash?L.clean:L.bubblesDone);if(wash)burst(0,2,1,80);stepDone(3);});}return;}
 if(state==='stop'){boing();say(L.waitRed);return;}
 if(state==='go'){win();clearActivities();banner('',false);stepDone(1);return;}
 steerX(x);}
function tapLane(l){
 if(state!=='approach'&&state!=='wait')return;
 if(chosen)return;const it=items[0];if(!it)return;idle=0;
 if(!it.val){chosen=it;lane=it.lane;tone(330,.12);return;}
 const t=items.find(x=>x.lane===l);if(!t)return;
 if(t.val===target){chosen=t;lane=t.lane;tone(330,.12);}
 else{wrong++;t.shake=1;boing();say(L.wrong(t.kind,t.val.n));}}
function steerX(x){tapLane(x<innerWidth/3?-1:x>innerWidth*2/3?1:0);}
function updateActivities(dt){for(const f of fans)f.rotation.z+=dt*1.4;
 for(const b of bubbles){b.position.y=b.userData.y+Math.sin(T*1.8+b.userData.p)*.25;b.scale.setScalar(1+Math.sin(T*3+b.userData.p)*.05);}
 hop=Math.max(0,hop-dt);if(passenger)passenger.position.y=1.2+Math.abs(Math.sin(hop*9))*.35*(hop>0);
 if(walker){walker.position.x=Math.min(5,walker.position.x+dt*2);walker.position.y=Math.abs(Math.sin(T*9))*.18;}
 if(state==='stop'){lightT+=dt;if(lightT>4){state='go';light.userData.lamp.material.color.set(0x22d94a);light.userData.lamp.position.y=3.2;banner(`<span class="dot" style="background:#17a84a"></span><span class="word">PODE IR</span>`);ask(L.go);chime();}}
 if(['bubbles','wash','go'].includes(state)){idle+=dt;if(idle>9){say(prompt);idle=0;}}}
/* ---------- entrada ---------- */
$('c').addEventListener('pointerdown',e=>{if(state==='menu'||state==='map')return;audioInit();touchAt(e.clientX,e.clientY);});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')tapLane(-1);if(e.key==='ArrowRight')tapLane(1);if(e.key==='ArrowUp')tapLane(0);});
let holdT,held=false;const home=$('home');
const letGo=()=>{clearTimeout(holdT);home.classList.remove('holding');};
home.addEventListener('pointerdown',e=>{e.preventDefault();try{home.setPointerCapture(e.pointerId);}catch(_){}held=false;home.classList.add('holding');holdT=setTimeout(()=>{held=true;toMenu();},800);});
home.addEventListener('pointerup',()=>{letGo();if(!held&&state!=='menu'){$('hint').hidden=false;clearTimeout(home.h);home.h=setTimeout(()=>$('hint').hidden=true,2000);}});
home.addEventListener('pointercancel',letGo);
home.addEventListener('contextmenu',e=>e.preventDefault());
home.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
function toMenu(){drive=null;actType=null;clearActivities();clearCargo();$('map').hidden=true;$('sleep').hidden=true;setTheme('fazenda');for(const o of themed)o.visible=false;state='menu';after=null;chosen=null;clearItems();lane=0;say([]);$('menu').hidden=false;$('hud').hidden=true;$('hint').hidden=true;banner('',false);home.classList.remove('holding');}
let myColor=COLORS[0];
COLORS.slice(0,4).forEach((c,i)=>{const b=document.createElement('button');b.className='sw'+(i?'':' sel');b.style.background=css(c.h);b.setAttribute('aria-label','Carro '+c.n);
 b.onclick=()=>{audioInit();myColor=c;paint.color.set(c.h);document.querySelectorAll('.sw').forEach(x=>x.classList.toggle('sel',x===b));say(L.car(c.n));tone(660,.15);};$('swatches').appendChild(b);});
$('play').onclick=()=>{audioInit();$('menu').hidden=true;$('hud').hidden=false;stars=0;done.clear();$('score').textContent='⭐ 0';mapCar.position.copy(road.getPointAt(0));mapAt=0;showMap(L.hello);};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ac)ac.suspend();say([]);}else if(ac)ac.resume();});
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});

/* ---------- laço ---------- */
let camX=0, camZ=8.6, camY=5.2, iconMode=false;
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
 // garante que as três faixas caibam, em pé ou deitado
 const dist=camZ-WAIT_Z, halfW=4.15;
 camera.fov=Math.max(46,2*Math.atan(halfW/dist/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();fitMap();}
addEventListener('resize',resize);
let last=performance.now(),wheelA=0,T=0;
function frame(now){const dt=Math.min((now-last)/1000,.05);last=now;T+=dt;
 let want=state==='menu'?5:['map','stop','go','bubbles','wash'].includes(state)?0:13;
 if(state==='approach'||state==='wait'){const it=items[0];
  if(it){const z=(chosen||it).o.position.z;
   if(!chosen){want=Math.max(0,Math.min(16,(WAIT_Z-z)*1.1));if(z>WAIT_Z-.3){want=0;state='wait';}}
   else want=12;}}
 speed+=(want-speed)*Math.min(1,dt*5);
 if(state==='approach'&&!chosen&&items[0])speed=want;
 const d=speed*dt;
 roadTex.offset.y=(roadTex.offset.y+d/(200/28))%1;grassTex.offset.y=(grassTex.offset.y+d/(220/40))%1;
 for(const o of themed){o.position.z+=d;if(o.position.z>22)o.position.z-=o.userData.span;}
 for(const c of curbs){c.position.z+=d;if(c.position.z>22)c.position.z-=100;}
 for(const s of scenery){s.position.z+=d;if(s.position.z>22)s.position.z-=130;}
 for(const c of clouds){c.position.x+=dt*.6;if(c.position.x>95)c.position.x=-95;}
 for(const it of items){it.o.position.z+=d;it.o.position.y=Math.sin(T*3+it.lane*2)*.12;
  if(!it.val)it.o.rotation.y+=dt*2.2;
  it.shake=Math.max(0,it.shake-dt*1.6);it.o.rotation.z=Math.sin(T*28)*.22*it.shake;
  const hint=wrong>=2&&it.val===target;it.o.scale.setScalar(hint?1.12+Math.sin(T*7)*.12:1);}
 if(chosen&&items.includes(chosen)&&chosen.o.position.z>-1.6){const c=chosen;chosen=null;collect(c);}
 const tx=lane*LANE,dx=tx-car.position.x;car.position.x+=dx*Math.min(1,dt*6);
 car.rotation.y=-dx*.09;body.rotation.z=dx*.025;
 body.position.y=Math.sin(T*22)*.006*(speed/13);
 wheelA-=d/.42;wheels.forEach(w=>w.rotation.x=wheelA);
 if(engineGain){const on=state!=='menu'&&state!=='map'&&!muted;engineGain.gain.value+=((on?.025+speed*.0016:0)-engineGain.gain.value)*.1;engineOsc.frequency.value=48+speed*5;}
 for(let i=confetti.length-1;i>=0;i--){const p=confetti[i];p.life-=dt;p.v.y-=13*dt;p.m.position.addScaledVector(p.v,dt);p.m.rotation.x+=dt*9;p.m.rotation.y+=dt*6;
  if(p.life<0){scene.remove(p.m);confetti.splice(i,1);}}
 if(state==='wait'||state==='approach'){idle+=dt;if(idle>8){say(prompt);idle=0;}}
 if(after){after.t-=dt;if(after.t<=0){const f=after.fn;after=null;f();}}
 if(state==='menu'){const a=.62+Math.sin(T*.35)*.3;car.rotation.y=0;
  camera.position.set(Math.sin(a)*9,3.4,Math.cos(a)*9);camera.lookAt(0,innerWidth<innerHeight?-.1:.4,0);}
 else{camX+=(car.position.x*.75-camX)*Math.min(1,dt*7);camera.position.set(camX,camY,camZ);camera.lookAt(camX*.9,.9,-6);}
 updateActivities(dt);updateMap(dt);
 if(!iconMode&&!window.__norender){if(state==='map'||state==='drive')renderer.render(mapScene,mapCam);else renderer.render(scene,camera);}
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);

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
const mclouds=[];for(let i=0;i<5;i++)mclouds.push(model('cloud_big',rnd(.45,.7),mapScene,rnd(-9,9),rnd(3,4),rnd(-9,9),0,false));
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
}
resize();
window.__calls=()=>renderer.info.render.calls;
window.__dbg=()=>({bub:bubbles.map(b=>screenOf(b.position)),spots:spots.map(b=>screenOf(b.getWorldPosition(new THREE.Vector3()))),kind:mission&&MISSIONS[mission.id][step]&&MISSIONS[mission.id][step][0],state,round,goal,count,stars,target:target&&target.n,mode:mission&&mission.id,step,done:done.size,lanes:items.map(i=>[i.lane,i.val&&i.val.n,+i.o.position.z.toFixed(1)])});
window.__icon=()=>{iconMode=true;renderer.setPixelRatio(1);renderer.setSize(512,512,false);camera.aspect=1;camera.fov=30;camera.updateProjectionMatrix();
 car.position.set(0,0,0);car.rotation.y=0;camera.position.set(5.6,3,-6.6);camera.lookAt(0,.75,0);renderer.render(scene,camera);return $('c').toDataURL('image/png');};
