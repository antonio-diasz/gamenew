import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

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
function findVoice(){const v=window.speechSynthesis?speechSynthesis.getVoices():[];
 voice=v.find(x=>/pt[-_]BR/i.test(x.lang)&&/luciana/i.test(x.name))||v.find(x=>/pt[-_]BR/i.test(x.lang))||v.find(x=>/^pt/i.test(x.lang));}
if(window.speechSynthesis){findVoice();speechSynthesis.onvoiceschanged=findVoice;}
function say(t){ if(!window.speechSynthesis||muted)return;
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';if(voice)u.voice=voice;u.rate=.85;u.pitch=1.15;speechSynthesis.speak(u);}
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
/* cenário */
const scenery=[];
function leafGeo(r){const geo=new THREE.IcosahedronGeometry(r,4),p=geo.attributes.position,col=[],c=new THREE.Color(),v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.11*Math.sin(v.x*7/r)*Math.sin(v.y*6/r+1)*Math.sin(v.z*7/r+2)+.05*Math.sin((v.x+v.y+v.z)*13/r);
  v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z);c.setScalar(THREE.MathUtils.clamp(.75+v.y/r*.4+(n-1)*1.5,.35,1.2));col.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();return geo;}
const leaf=leafGeo(1);
const leafMats=[0x3f9e38,0x58b43a,0x2f8a3e,0x7cbc35].map(c=>M(c,{vertexColors:true,roughness:.9,envMapIntensity:.3}));
const pineMats=[0x2f7d36,0x3a8f3e,0x25703a,0x4a9a36].map(c=>M(c,{roughness:.9,envMapIntensity:.3}));
const trunkM=M(0x7b4c2a,{roughness:.95});
function ball(mat,x,y,z,s,g,sy=1){const m=mesh(leaf,mat,x,y,z,g);m.scale.set(s,s*sy,s);m.rotation.y=rnd(0,6);return m;}
function tree(){const g=new THREE.Group(),mat=pick(leafMats);mesh(new THREE.CylinderGeometry(.16,.3,1.6,10),trunkM,0,.8,0,g);
 if(Math.random()<.35){for(let i=0;i<4;i++){mesh(new THREE.ConeGeometry(1.35-i*.27,1.25,16),pineMats[leafMats.indexOf(mat)],0,1.5+i*.6,0,g);}}
 else{ball(mat,0,2.4,0,1.15,g);ball(mat,.8,2,.25,.75,g);ball(mat,-.75,2.05,-.1,.8,g);ball(mat,.1,3.15,.1,.75,g);}
 const k=rnd(.85,1.2);g.scale.setScalar(k);return g;}
const glassW=M(0x8fd0ff,{roughness:.08,metalness:.65}),trim=M(0xfffdf6),door=M(0x7a4a2c),roofs=[0xb8432f,0x8d3b52,0x3f6f9a].map(c=>M(c,{roughness:.6}));
function house(){const g=new THREE.Group();const wall=M(pick([0xf6c65b,0xef8466,0x86c2e4,0xf4ead6,0xc9a0dd,0x9fd8a8]),{roughness:.85});
 mesh(new RoundedBoxGeometry(3,2.2,3,3,.08),wall,0,1.1,0,g);
 const tri=new THREE.Shape();tri.moveTo(-1.85,0);tri.lineTo(0,1.45);tri.lineTo(1.85,0);tri.lineTo(-1.85,0);
 const roof=new THREE.ExtrudeGeometry(tri,{depth:3.3,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:2});roof.translate(0,0,-1.65);
 mesh(roof,pick(roofs),0,2.16,0,g);mesh(new THREE.BoxGeometry(.42,.9,.42),pick(roofs),.8,3.2,-.5,g);
 for(const s of[-1,1]){for(const z of[-.7,.7]){mesh(new THREE.BoxGeometry(.08,.82,.74),trim,s*1.5,1.3,z,g);mesh(new THREE.BoxGeometry(.1,.66,.58),glassW,s*1.515,1.3,z,g);mesh(new THREE.BoxGeometry(.13,.66,.06),trim,s*1.52,1.3,z,g);}
  mesh(new THREE.BoxGeometry(.72,.78,.08),trim,s*.9,1.3,1.5,g);mesh(new THREE.BoxGeometry(.56,.62,.1),glassW,s*.9,1.3,1.515,g);}
 mesh(new RoundedBoxGeometry(.68,1.25,.12,2,.05),door,0,.62,1.5,g);mesh(new THREE.SphereGeometry(.05,8,6),M(0xffcf3a,{metalness:1,roughness:.3}),.2,.65,1.59,g);return g;}
function lamp(){const g=new THREE.Group();const m=M(0x3f4a58,{metalness:.8,roughness:.35});
 mesh(new THREE.CylinderGeometry(.06,.11,3.8,12),m,0,1.9,0,g);mesh(new THREE.SphereGeometry(.3,20,14),M(0xfff6cf,{emissive:0xffdf70,emissiveIntensity:.9}),0,3.95,0,g);mesh(new THREE.ConeGeometry(.42,.25,20),m,0,4.3,0,g);return g;}
for(let i=0;i<48;i++){const s=i%2?1:-1;const k=i%11;const isH=k===3||k===8;const o=isH?house():k===5?lamp():tree();
 o.position.set(s*(k===5?6:isH?rnd(9.5,12):rnd(7.2,17)),0,20-(i/48)*130+rnd(-1,1));
 if(isH){o.rotation.y=-s*.5;o.userData.big=1;}scene.add(bake(o));scenery.push(o);}
/* cerquinha, arbustos e flores junto à pista */
const flowerM=[0xffffff,0xffd21f,0xff6fae,0xff5340,0xa66bff].map(c=>M(c,{roughness:.6,emissive:c,emissiveIntensity:.15}));
const petal=new THREE.SphereGeometry(.11,8,6),post=new RoundedBoxGeometry(.13,.75,.13,2,.04),rail=new THREE.BoxGeometry(.06,.1,2);
for(let i=0;i<26;i++)for(const s of[-1,1]){const g=new THREE.Group();
 mesh(post,trim,0,.38,0,g);mesh(rail,trim,0,.58,-1,g,false);mesh(rail,trim,0,.32,-1,g,false);
 if((i+(s>0))%3===0)ball(pick(leafMats),s*.7,.25,-.8,.5,g,.75);
 const fm=pick(flowerM);for(let j=0;j<6;j++)mesh(petal,fm,-s*rnd(.25,.75),rnd(.08,.2),rnd(-2.4,0),g,false).receiveShadow=false;
 g.position.set(s*5.75,0,21-i*5);scene.add(bake(g));scenery.push(g);}
/* fileiras de morros e montanhas com neve */
for(const [z,c,n,r] of [[-112,0x66a94a,9,17],[-128,0x549a5c,8,23]])for(let i=0;i<n;i++){const m=mesh(new THREE.SphereGeometry(r,36,18),M(c,{roughness:1,envMapIntensity:.2}),-95+i*190/(n-1)+rnd(-6,6),-r*.62+rnd(-2,2),z+rnd(-4,4),scene,false);m.scale.x=1.35;m.receiveShadow=false;}
const rockM=M(0xffffff,{vertexColors:true,roughness:1,flatShading:true});
for(let i=0;i<9;i++){const h=rnd(22,36),geo=new THREE.ConeGeometry(h*.95,h,18,10),p=geo.attributes.position,col=[];
 for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),k=y>h*.45?1:1+.16*Math.sin(x*1.7+y)*Math.cos(z*1.3+y*.7);p.setXYZ(j,x*k,y,z*k);
  const c=new THREE.Color(y>h*.17+Math.sin(x*2+z)*1.2?0xffffff:0x6d8fb4);col.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();mesh(geo,rockM,-100+i*25+rnd(-6,6),h/2-6,-150-rnd(0,10),scene,false).receiveShadow=false;}
const puff=canvasTex(256,128,(g)=>{for(const [x,y,r] of [[70,80,42],[115,62,52],[165,70,46],[200,88,30],[120,88,40]]){const gr=g.createRadialGradient(x,y,r*.3,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.96)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();}});
const clouds=[];for(let i=0;i<9;i++){const c=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,fog:false,depthWrite:false}));const k=rnd(16,30);c.scale.set(k,k/2,1);c.position.set(rnd(-95,95),rnd(24,48),-140);scene.add(c);clouds.push(c);}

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
 animais:{list:[{n:'cachorro',e:'🐶',s:'au, au'},{n:'gato',e:'🐱',s:'miau'},{n:'porco',e:'🐷',s:'óinc, óinc'},{n:'sapo',e:'🐸',s:'croac, croac'},{n:'pintinho',e:'🐥',s:'piu, piu'}],make:v=>animal(v),icon:v=>pic(v.e),ask:v=>`Cadê o ${v.n}?`,yes:v=>`Muito bem! O ${v.n} faz ${v.s}!`},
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
const PLURAL={'maçã':'maçãs',banana:'bananas',laranja:'laranjas',uva:'uvas',melancia:'melancias'};
let mission=null,step=0,fruitGoal=null,cargo=[];const done=new Set();
function clearCargo(){cargo.forEach(c=>car.remove(c));cargo=[];$('letter').hidden=true;}
function showMap(line){state='map';after=null;clearItems();clearCargo();banner('',false);lane=0;$('map').hidden=false;
 $('places').innerHTML='';for(const pl of PLACES){const b=document.createElement('button');b.className='place'+(done.has(pl.id)?' ok':'');b.style.left=pl.x+'%';b.style.top=pl.y+'%';b.innerHTML=`${pl.e}<span>${pl.n}</span>`;b.onclick=()=>startMission(pl);$('places').appendChild(b);}
 const next=PLACES.find(p=>!done.has(p.id));$('adult').textContent='Para os pais: '+next.tip;prompt=line;say(line);idle=0;}
function startMission(pl){if(state!=='map')return;audioInit();mission=pl;step=0;count=0;target=null;$('map').hidden=true;setTheme(pl.id);
 fruitGoal=pick(SETS.frutas.list);state='party';say(pl.intro);later(2.4,nextRound);}
function nextRound(){clearItems();chosen=null;wrong=0;$('letter').hidden=true;round++;const kind=mission.kind;
 if(kind==='numeros'){goal=2+(Math.random()*2|0);count=0;target=null;showCount();ask(`Pegue ${goal===2?'duas':'três'} estrelas!`);spawnStar();return;}
 const set=SETS[kind];target=kind==='frutas'?fruitGoal:pick(set.list.filter(v=>v!==target));
 const trio=shuffle([target,...shuffle(set.list.filter(v=>v!==target)).slice(0,2)]),tint=pick(COLORS.slice(0,6));
 trio.forEach((v,i)=>addItem(set.make(v,tint),i-1,{val:v,kind}));
 banner(`${set.icon(target)}<span class="word">${target.n.toUpperCase()}</span>`);
 ask(kind==='animais'?`O ${target.n} quer passear! Cadê o ${target.n}?`:kind==='formas'?`Falta o ${target.n}. Você acha?`:kind==='frutas'?`Pegue a ${target.n}!`:`Cadê o balão ${target.n}?`);
 state='approach';}
function showLetter(L,text){$('letter').innerHTML=`<i>${L}</i>${text}`;$('letter').hidden=false;}
function load(o){o.remove(o.children[0]);o.scale.setScalar(.34);o.rotation.set(0,Math.PI,0);o.position.set((cargo.length-1)*.5,1.35,.35);car.add(o);cargo.push(o);}
function got(it){step++;const v=it.val,k=it.kind;state='party';
 let line=SETS[k].yes(v);
 if(k==='animais'||k==='frutas')load(it.o);
 if(k==='frutas')line=step===1?`Uma ${v.n}!`:`${step===2?'Duas':'Três'} ${PLURAL[v.n]}!`;
 if(step>=3){win();const L=v.n[0].toUpperCase();showLetter(L,`de ${v.n}`);line+=` ${L}, de ${v.n}.`;}else chime();
 say(line);later(step>=3?4.5:2.8,step>=3?endMission:nextRound);}
function endMission(){done.add(mission.id);$('letter').hidden=true;
 const L=$('initial').value;
 const go=()=>{$('letter').hidden=true;if(done.size>=3){clearItems();clearCargo();banner('',false);state='map';$('sleep').hidden=false;say('O carro vai dormir. Tchau, carro!');}else showMap('Muito bem! Para onde vamos agora?');};
 if(L){state='party';showLetter(L,'do seu nome');say(`Olha, o ${L} do seu nome!`);later(3.5,go);}else go();}
for(const L of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')$('initial').add(new Option(L,L));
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
 if(it.val){if(it.kind==='cores')burst(x,2.4,z,70,cfm[COLORS.indexOf(it.val)]);burst(x,2.4,z,40);
  scene.remove(it.o);items=items.filter(i=>i!==it);got(it);}
 else{burst(x,1.8,z,30,cfm[2]);clearItems();count++;showCount();tone(523*Math.pow(1.122,count),.4);say(['','Uma!','Duas!','Três!','Quatro!','Cinco!'][count]);idle=0;state='party';
  if(count<goal)later(1.3,spawnStar);else later(1.4,()=>{win();burst(0,4,-6,120);say(goal===1?'Uma estrela!':`${['','','Duas','Três','Quatro','Cinco'][goal]} estrelas! Parabéns!`);later(3,endMission);});}}
function tapLane(l){
 if(state!=='approach'&&state!=='wait')return;
 if(chosen)return;const it=items[0];if(!it)return;idle=0;
 if(!it.val){chosen=it;lane=it.lane;tone(330,.12);return;}
 const t=items.find(x=>x.lane===l);if(!t)return;
 if(t.val===target){chosen=t;lane=t.lane;tone(330,.12);}
 else{wrong++;t.shake=1;boing();say(`${t.val.f?'Essa é a':'Esse é o'} ${t.val.n}. Cadê ${target.f?'a':'o'} ${target.n}?`);}}
function steerX(x){tapLane(x<innerWidth/3?-1:x>innerWidth*2/3?1:0);}

/* ---------- entrada ---------- */
$('c').addEventListener('pointerdown',e=>{if(state==='menu'||state==='map')return;audioInit();steerX(e.clientX);});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')tapLane(-1);if(e.key==='ArrowRight')tapLane(1);if(e.key==='ArrowUp')tapLane(0);});
let holdT,held=false;const home=$('home');
const letGo=()=>{clearTimeout(holdT);home.classList.remove('holding');};
home.addEventListener('pointerdown',e=>{e.preventDefault();try{home.setPointerCapture(e.pointerId);}catch(_){}held=false;home.classList.add('holding');holdT=setTimeout(()=>{held=true;toMenu();},800);});
home.addEventListener('pointerup',()=>{letGo();if(!held&&state!=='menu'){$('hint').hidden=false;clearTimeout(home.h);home.h=setTimeout(()=>$('hint').hidden=true,2000);}});
home.addEventListener('pointercancel',letGo);
home.addEventListener('contextmenu',e=>e.preventDefault());
home.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
function toMenu(){clearCargo();$('map').hidden=true;$('sleep').hidden=true;setTheme('fazenda');for(const o of themed)o.visible=false;state='menu';after=null;chosen=null;clearItems();lane=0;window.speechSynthesis&&speechSynthesis.cancel();$('menu').hidden=false;$('hud').hidden=true;$('hint').hidden=true;banner('',false);home.classList.remove('holding');}
let myColor=COLORS[0];
COLORS.slice(0,4).forEach((c,i)=>{const b=document.createElement('button');b.className='sw'+(i?'':' sel');b.style.background=css(c.h);b.setAttribute('aria-label','Carro '+c.n);
 b.onclick=()=>{audioInit();myColor=c;paint.color.set(c.h);document.querySelectorAll('.sw').forEach(x=>x.classList.toggle('sel',x===b));say(`Carro ${c.n}!`);tone(660,.15);};$('swatches').appendChild(b);});
$('play').onclick=()=>{audioInit();$('menu').hidden=true;$('hud').hidden=false;stars=0;done.clear();$('score').textContent='⭐ 0';showMap('Vamos passear! Toque num lugar.');};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ac)ac.suspend();window.speechSynthesis&&speechSynthesis.cancel();}else if(ac)ac.resume();});
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});

/* ---------- laço ---------- */
let camX=0, camZ=8.6, camY=5.2, iconMode=false;
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
 // garante que as três faixas caibam, em pé ou deitado
 const dist=camZ-WAIT_Z, halfW=4.15;
 camera.fov=Math.max(46,2*Math.atan(halfW/dist/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
let last=performance.now(),wheelA=0,T=0;
function frame(now){const dt=Math.min((now-last)/1000,.05);last=now;T+=dt;
 let want=state==='menu'?5:state==='map'?0:13;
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
 if(!iconMode&&!window.__norender)renderer.render(scene,camera);
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);

window.__calls=()=>renderer.info.render.calls;
window.__dbg=()=>({state,round,goal,count,stars,target:target&&target.n,mode:mission&&mission.id,step,done:done.size,lanes:items.map(i=>[i.lane,i.val&&i.val.n,+i.o.position.z.toFixed(1)])});
window.__icon=()=>{iconMode=true;renderer.setPixelRatio(1);renderer.setSize(512,512,false);camera.aspect=1;camera.fov=30;camera.updateProjectionMatrix();
 car.position.set(0,0,0);car.rotation.y=0;camera.position.set(5.6,3,-6.6);camera.lookAt(0,.75,0);renderer.render(scene,camera);return $('c').toDataURL('image/png');};
