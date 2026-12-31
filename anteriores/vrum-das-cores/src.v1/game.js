import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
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
const horn=()=>{[0,.28].forEach(d=>{tone(392,.22,d,'square',.09);tone(494,.22,d,'square',.09)})};
const chime=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.35,i*.09));
const boing=()=>{tone(220,.18,0,'sine',.2);tone(180,.25,.1,'sine',.18)};

/* ---------- cena ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,preserveDrawingBuffer:false});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(renderer);
scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
scene.environmentIntensity=.55;

function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
scene.background=canvasTex(8,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);
 gr.addColorStop(0,'#2f7fe0');gr.addColorStop(.3,'#8cc8ff');gr.addColorStop(.48,'#e4f4ff');gr.addColorStop(1,'#e4f4ff');g.fillStyle=gr;g.fillRect(0,0,w,h);});
scene.fog=new THREE.Fog(0xd6ecfb,55,140);
const camera=new THREE.PerspectiveCamera(60,1,.1,400);
scene.add(new THREE.HemisphereLight(0xcfe8ff,0x4f7a32,.9));
const sun=new THREE.DirectionalLight(0xfff2d8,2.2);sun.position.set(-12,22,10);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-16,right:16,top:22,bottom:-22,far:70});
sun.shadow.bias=-.0005;scene.add(sun);

const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.75,...o});
function mesh(geo,mat,x=0,y=0,z=0,parent=scene,shadow=true){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;}

const roadTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4a4e55';g.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){const v=55+Math.random()*50|0;g.fillStyle=`rgb(${v},${v+2},${v+6})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}
 g.fillStyle='#f4f4ee';g.fillRect(14,0,10,h);g.fillRect(w-24,0,10,h);
 [w/3,2*w/3].forEach(x=>g.fillRect(x-5,0,10,h*.55));});
roadTex.wrapS=roadTex.wrapT=THREE.RepeatWrapping;roadTex.repeat.set(1,28);
const ground=(w,l,mat,x,y)=>{const m=mesh(new THREE.PlaneGeometry(w,l),mat,x,y,-l/2+25,scene,false);m.rotation.x=-Math.PI/2;return m;};
ground(9,200,M(0xffffff,{map:roadTex,roughness:.9}),0,0);
const grassTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#63ab3c';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){g.fillStyle=pick(['#579c33','#70b946','#5ea539','#7cc24e']);g.fillRect(Math.random()*w,Math.random()*h,2,5);}});
grassTex.wrapS=grassTex.wrapT=THREE.RepeatWrapping;grassTex.repeat.set(30,40);
ground(300,220,M(0xffffff,{map:grassTex,roughness:1}),0,-.03);

/* zebras na beira da pista */
const curbs=[];const cg=new THREE.BoxGeometry(.35,.12,2);const cr=M(0xd9342b),cw=M(0xf5f5f0);
for(let i=0;i<50;i++)for(const s of[-1,1])curbs.push(mesh(cg,i%2?cr:cw,s*4.68,.05,20-i*2,scene,false));

/* cenário */
const scenery=[];
function tree(){const g=new THREE.Group();mesh(new THREE.CylinderGeometry(.18,.28,1.4,8),M(0x7a4a24),0,.7,0,g);
 const c=pick([0x2e8b34,0x3ea03c,0x55a92f]);const mat=M(c,{flatShading:true});
 if(Math.random()<.5){for(let i=0;i<3;i++)mesh(new THREE.ConeGeometry(1.3-i*.3,1.4,10),mat,0,1.7+i*.75,0,g);}
 else{mesh(new THREE.IcosahedronGeometry(1.2,1),mat,0,2.2,0,g);mesh(new THREE.IcosahedronGeometry(.8,1),mat,.7,1.8,.2,g);}
 return g;}
function house(){const g=new THREE.Group();const c=pick([0xf2c14e,0xe8785a,0x7fb7d9,0xf0e6d2,0xc39ad8]);
 mesh(new RoundedBoxGeometry(3,2.2,3,2,.08),M(c),0,1.1,0,g);
 const r=mesh(new THREE.ConeGeometry(2.5,1.5,4),M(0xa8402f),0,2.95,0,g);r.rotation.y=Math.PI/4;
 const glass=M(0x9fd4ff,{roughness:.1,metalness:.6});
 for(const s of[-1,1]){mesh(new THREE.BoxGeometry(.08,.7,.6),glass,s*1.52,1.3,.7,g);mesh(new THREE.BoxGeometry(.6,.7,.08),glass,s*.8,1.3,1.52,g);}
 mesh(new THREE.BoxGeometry(.65,1.2,.1),M(0x6b4226),0,.6,1.52,g);return g;}
function lamp(){const g=new THREE.Group();const m=M(0x59636e,{metalness:.7,roughness:.4});
 mesh(new THREE.CylinderGeometry(.07,.1,3.6,8),m,0,1.8,0,g);mesh(new THREE.SphereGeometry(.28,12,8),M(0xfff4c2,{emissive:0xffe27a,emissiveIntensity:.5}),0,3.7,0,g);return g;}
for(let i=0;i<44;i++){const s=i%2?1:-1;const k=i%11;const o=k===3||k===8?house():k===5?lamp():tree();
 o.position.set(s*(k===5?5.6:k===3||k===8?rnd(9,12):rnd(6.6,15)),0,20-(i/44)*130+rnd(-1,1));
 if(o.children.length>3)o.rotation.y=-s*.5;scene.add(o);scenery.push(o);}
const far=M(0x6f9fb8,{roughness:1,flatShading:true});
for(let i=0;i<12;i++){const h=rnd(9,20);mesh(new THREE.ConeGeometry(h*1.3,h,7),far,-90+i*17+rnd(-5,5),h/2-2,-120-rnd(0,12),scene,false);}
const white=new THREE.MeshBasicMaterial({color:0xffffff,fog:false});const clouds=[];
for(let i=0;i<7;i++){const g=new THREE.Group();for(let j=0;j<5;j++){const s=mesh(new THREE.SphereGeometry(rnd(1.6,3),12,10),white,j*2.4-5,rnd(-.4,.6),0,g,false);s.scale.y=.6;s.receiveShadow=false;}
 g.position.set(rnd(-60,60),rnd(22,40),-110);scene.add(g);clouds.push(g);}

/* ---------- o carro ---------- */
const paint=new THREE.MeshPhysicalMaterial({color:COLORS[0].h,metalness:.35,roughness:.32,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.3});
const glass=new THREE.MeshPhysicalMaterial({color:0x16283a,metalness:.6,roughness:.06,clearcoat:1,envMapIntensity:1.8});
const black=M(0x121316,{roughness:.6}), rubber=M(0x17181a,{roughness:.92}), chrome=M(0xe6e9ee,{metalness:1,roughness:.18});
const car=new THREE.Group(), body=new THREE.Group(), wheels=[];car.add(body);scene.add(car);
function extrude(shape,width,bevel,mat){const geo=new THREE.ExtrudeGeometry(shape,{depth:width-bevel*2,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:5,curveSegments:24});
 geo.translate(0,0,-(width-bevel*2)/2);geo.rotateY(Math.PI/2);return mesh(geo,mat,0,0,0,body);}
{ // perfil lateral: x = comprimento (frente positiva), y = altura
 const s=new THREE.Shape();s.moveTo(-1.95,.42);s.lineTo(-1.72,.4);s.absarc(-1.25,.4,.47,Math.PI,0,true);
 s.lineTo(.78,.4);s.absarc(1.25,.4,.47,Math.PI,0,true);s.lineTo(1.98,.42);
 s.quadraticCurveTo(2.14,.55,2.04,.76);s.quadraticCurveTo(1.55,.99,.8,1.06);s.lineTo(-1.45,1.1);
 s.quadraticCurveTo(-2.02,1.1,-2.04,.86);s.lineTo(-1.95,.42);extrude(s,1.92,.12,paint);
 const c=new THREE.Shape();c.moveTo(.9,1.04);c.quadraticCurveTo(.45,1.55,.12,1.68);c.lineTo(-.72,1.7);c.quadraticCurveTo(-1.15,1.6,-1.5,1.07);c.lineTo(.9,1.04);
 extrude(c,1.56,.09,glass);
 const r=new THREE.Shape();r.moveTo(.2,1.66);r.quadraticCurveTo(-.3,1.87,-.86,1.68);r.lineTo(.2,1.66);extrude(r,1.6,.08,paint);
 for(const x of[-.79,.79])mesh(new THREE.BoxGeometry(.07,.64,.12),paint,x,1.36,.33,body);
 // fundo escuro, para-choques, grade
 mesh(new THREE.BoxGeometry(1.3,.3,3.6),black,0,.45,0,body);
 mesh(new RoundedBoxGeometry(1.86,.22,.3,3,.1),black,0,.5,1.95,body);
 mesh(new RoundedBoxGeometry(1.86,.22,.3,3,.1),black,0,.55,-2,body);
 mesh(new RoundedBoxGeometry(.8,.18,.08,2,.03),black,0,.7,-2.17,body);
 const tail=M(0xff2a20,{emissive:0xcc0f08,emissiveIntensity:.9,roughness:.25});
 const head=M(0xfffbe8,{emissive:0xfff0b0,emissiveIntensity:.8,roughness:.15});
 for(const s2 of[-1,1]){
  mesh(new RoundedBoxGeometry(.5,.17,.1,3,.045),tail,s2*.6,.88,2.13,body);
  mesh(new RoundedBoxGeometry(.4,.15,.1,3,.045),head,s2*.63,.74,-2.13,body);
  mesh(new RoundedBoxGeometry(.3,.17,.22,3,.07),paint,s2*1.02,1.17,-.62,body);
  mesh(new THREE.CylinderGeometry(.09,.09,.25,14),chrome,s2*.55,.4,2.1,body).rotation.x=Math.PI/2;
  mesh(new THREE.BoxGeometry(.03,.05,.24),chrome,s2*.965,.9,.15,body);
  mesh(new THREE.BoxGeometry(.08,.22,.1),black,s2*.68,1.18,1.82,body);
 }
 mesh(new RoundedBoxGeometry(1.82,.09,.4,2,.035),paint,0,1.32,1.85,body);
 const plate=canvasTex(256,96,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1746a2';g.fillRect(0,0,w,22);g.fillStyle='#111';g.font='bold 54px Arial';g.textAlign='center';g.fillText('VRUM',w/2,78);});
 mesh(new THREE.PlaneGeometry(.66,.25),new THREE.MeshBasicMaterial({map:plate}),0,.64,2.112,body);
 for(const x of[-.93,.93])for(const z of[-1.25,1.25]){const w=new THREE.Group();w.position.set(x,.4,z);car.add(w);
  mesh(new THREE.TorusGeometry(.29,.13,14,32),rubber,0,0,0,w).rotation.y=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.26,.26,.2,28),black,0,0,0,w).rotation.z=Math.PI/2;
  const o=Math.sign(x)*.12;
  mesh(new THREE.TorusGeometry(.235,.028,8,28),chrome,o,0,0,w).rotation.y=Math.PI/2;
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const sp=mesh(new THREE.BoxGeometry(.05,.23,.065),chrome,o,Math.cos(a)*.11,Math.sin(a)*.11,w);sp.rotation.x=a;}
  mesh(new THREE.SphereGeometry(.065,14,10),chrome,o,0,0,w);wheels.push(w);}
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

const confetti=[];const cfg=new THREE.PlaneGeometry(.22,.32);
const cfm=COLORS.map(c=>new THREE.MeshBasicMaterial({color:c.h,side:THREE.DoubleSide}));
function burst(x,y,z,n=60,mat){for(let i=0;i<n;i++){const m=new THREE.Mesh(cfg,mat||pick(cfm));m.position.set(x,y,z);scene.add(m);
 confetti.push({m,v:new THREE.Vector3(rnd(-5,5),rnd(2,11),rnd(-4,4)),life:rnd(1,1.9)});}}

/* ---------- jogo ---------- */
let state='menu', round=0, lane=0, target=null, goal=0, count=0, speed=9, idle=0, wrong=0, chosen=null, after=null, stars=0, level=0, hornHop=0, prompt='';
function banner(html,show=true){$('banner').innerHTML=html;$('banner').hidden=!show;}
function ask(t){prompt=t;say(t);idle=0;}
function later(s,fn){after={t:s,fn};}
function nextRound(){clearItems();chosen=null;wrong=0;round++;
 if(round%2===1){ // cores
  const trio=shuffle(COLORS).slice(0,3);target=pick(trio);goal=0;
  trio.forEach((c,i)=>addItem(balloon(c),i-1,{color:c}));
  banner(`<span class="dot" style="background:${css(target.h)}"></span><span class="word">${target.n.toUpperCase()}</span>`);
  ask(`Pegue o balão ${target.n}!`);state='approach';
 }else{ // números
  const max=Math.min(2+level,5);goal=1+(Math.random()*max|0);if(level===0)goal=2+(Math.random()*2|0);level++;count=0;target=null;
  showCount();ask(goal===1?'Pegue uma estrela!':`Pegue ${['','','duas','três','quatro','cinco'][goal]} estrelas!`);spawnStar();
 }}
function showCount(){banner(`<span class="num">${goal}</span><span class="pips">${Array.from({length:goal},(_,i)=>`<i class="${i<count?'on':''}">★</i>`).join('')}</span>`);}
function spawnStar(){clearItems();chosen=null;addItem(star(),pick([-1,0,1]),{});state='approach';}
function win(){stars++;$('score').textContent='⭐ '+stars;chime();}
function collect(it){
 lane=0;
 if(it.color){burst(it.o.position.x,2.4,it.o.position.z,80,cfm[COLORS.indexOf(it.color)]);burst(it.o.position.x,2.4,it.o.position.z,30);
  scene.remove(it.o);items=items.filter(x=>x!==it);win();say(`Muito bem! ${it.color.n}!`);state='party';later(2.6,nextRound);}
 else{burst(it.o.position.x,1.8,it.o.position.z,30,cfm[2]);clearItems();count++;showCount();tone(523*Math.pow(1.122,count),.4);
  const w=['','Uma!','Duas!','Três!','Quatro!','Cinco!'][count];say(w);idle=0;
  if(count<goal){state='party';later(1.3,spawnStar);}
  else{state='party';later(1.2,()=>{win();burst(0,4,-6,140);horn();say(goal===1?'Uma estrela! Parabéns!':`${w.replace('!','')} estrelas! Parabéns!`);later(2.8,nextRound);});}}}
function tapLane(l){
 if(state!=='approach'&&state!=='wait')return;
 if(chosen)return;const it=items[0];if(!it)return;idle=0;
 if(!it.color){chosen=it;lane=it.lane;tone(330,.12);return;}
 const t=items.find(x=>x.lane===l);if(!t)return;
 if(t.color===target){chosen=t;lane=t.lane;tone(330,.12);}
 else{wrong++;t.shake=1;boing();say(`Esse é o ${t.color.n}. Cadê o ${target.n}?`);}}
function steerX(x){tapLane(x<innerWidth/3?-1:x>innerWidth*2/3?1:0);}

/* ---------- entrada ---------- */
$('c').addEventListener('pointerdown',e=>{if(state==='menu')return;audioInit();steerX(e.clientX);});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')tapLane(-1);if(e.key==='ArrowRight')tapLane(1);if(e.key==='ArrowUp')tapLane(0);});
$('horn').addEventListener('pointerdown',()=>{audioInit();horn();hornHop=1;idle=0;});
let holdT;const home=$('home');
home.addEventListener('pointerdown',()=>{home.classList.add('holding');holdT=setTimeout(toMenu,1200);});
['pointerup','pointerleave','pointercancel'].forEach(n=>home.addEventListener(n,()=>{clearTimeout(holdT);home.classList.remove('holding');}));
function toMenu(){state='menu';after=null;clearItems();lane=0;$('menu').hidden=false;$('hud').hidden=true;banner('',false);home.classList.remove('holding');}
let myColor=COLORS[0];
COLORS.slice(0,4).forEach((c,i)=>{const b=document.createElement('button');b.className='sw'+(i?'':' sel');b.style.background=css(c.h);b.setAttribute('aria-label','Carro '+c.n);
 b.onclick=()=>{audioInit();myColor=c;paint.color.set(c.h);document.querySelectorAll('.sw').forEach(x=>x.classList.toggle('sel',x===b));say(`Carro ${c.n}!`);tone(660,.15);};$('swatches').appendChild(b);});
$('play').onclick=()=>{audioInit();$('menu').hidden=true;$('hud').hidden=false;round=0;level=0;stars=0;$('score').textContent='⭐ 0';horn();state='party';say('Vamos passear!');later(1.6,nextRound);};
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
 let want=state==='menu'?5:13;
 if(state==='approach'||state==='wait'){const it=items[0];
  if(it){const z=(chosen||it).o.position.z;
   if(!chosen){want=Math.max(0,Math.min(16,(WAIT_Z-z)*1.1));if(z>WAIT_Z-.3){want=0;state='wait';}}
   else want=12;}}
 speed+=(want-speed)*Math.min(1,dt*5);
 if(state==='approach'&&!chosen&&items[0])speed=want;
 const d=speed*dt;
 roadTex.offset.y=(roadTex.offset.y+d/(200/28))%1;grassTex.offset.y=(grassTex.offset.y+d/(220/40))%1;
 for(const c of curbs){c.position.z+=d;if(c.position.z>22)c.position.z-=100;}
 for(const s of scenery){s.position.z+=d;if(s.position.z>22)s.position.z-=130;}
 for(const c of clouds){c.position.x+=dt*.5;if(c.position.x>70)c.position.x=-70;}
 for(const it of items){it.o.position.z+=d;it.o.position.y=Math.sin(T*3+it.lane*2)*.12;
  if(!it.color)it.o.rotation.y+=dt*2.2;
  it.shake=Math.max(0,it.shake-dt*1.6);it.o.rotation.z=Math.sin(T*28)*.22*it.shake;
  const hint=wrong>=2&&it.color===target;it.o.scale.setScalar(hint?1.12+Math.sin(T*7)*.12:1);}
 if(chosen&&items.includes(chosen)&&chosen.o.position.z>-1.6){const c=chosen;chosen=null;collect(c);}
 const tx=lane*LANE,dx=tx-car.position.x;car.position.x+=dx*Math.min(1,dt*6);
 car.rotation.y=-dx*.09;body.rotation.z=dx*.025;
 hornHop=Math.max(0,hornHop-dt*2.5);body.position.y=Math.sin(hornHop*Math.PI)*.35+Math.sin(T*22)*.006*(speed/13);
 wheelA-=d/.42;wheels.forEach(w=>w.rotation.x=wheelA);
 if(engineGain){const on=state!=='menu'&&!muted;engineGain.gain.value+=((on?.025+speed*.0016:0)-engineGain.gain.value)*.1;engineOsc.frequency.value=48+speed*5;}
 for(let i=confetti.length-1;i>=0;i--){const p=confetti[i];p.life-=dt;p.v.y-=13*dt;p.m.position.addScaledVector(p.v,dt);p.m.rotation.x+=dt*9;p.m.rotation.y+=dt*6;
  if(p.life<0){scene.remove(p.m);confetti.splice(i,1);}}
 if(state==='wait'||state==='approach'){idle+=dt;if(idle>8){say(prompt);idle=0;}}
 if(after){after.t-=dt;if(after.t<=0){const f=after.fn;after=null;f();}}
 if(state==='menu'){const a=.62+Math.sin(T*.35)*.3;car.rotation.y=0;
  camera.position.set(Math.sin(a)*9,3.4,Math.cos(a)*9);camera.lookAt(0,innerWidth<innerHeight?-.1:.4,0);}
 else{camX+=(car.position.x*.75-camX)*Math.min(1,dt*7);camera.position.set(camX,camY,camZ);camera.lookAt(camX*.9,.9,-6);}
 if(!iconMode)renderer.render(scene,camera);
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);

window.__dbg=()=>({state,round,goal,count,stars,target:target&&target.n,lanes:items.map(i=>[i.lane,i.color&&i.color.n,+i.o.position.z.toFixed(1)])});
window.__icon=()=>{iconMode=true;renderer.setPixelRatio(1);renderer.setSize(512,512,false);camera.aspect=1;camera.fov=30;camera.updateProjectionMatrix();
 car.position.set(0,0,0);car.rotation.y=0;camera.position.set(5.6,3,-6.6);camera.lookAt(0,.75,0);renderer.render(scene,camera);return $('c').toDataURL('image/png');};
