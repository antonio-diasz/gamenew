if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h);return this;};
const cv=document.getElementById('c'),g=cv.getContext('2d'),note=document.getElementById('err');
onerror=m=>{note.hidden=false;note.textContent='Erro: '+m};
const img={};for(const k in ART){img[k]=new Image();img[k].src=ART[k];}
/* ---- som ---- */
let ac,buf={},src=null,queue=[],beat=0,nextT=0;
function audio(){if(navigator.audioSession)navigator.audioSession.type='playback';if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return;}ac=new (window.AudioContext||window.webkitAudioContext)();
 for(const k in VOICE){const b=atob(VOICE[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);ac.decodeAudioData(u.buffer,d=>buf[k]=d);}
 const M=[523,659,784,659,587,698,880,698,523,659,784,1047,988,784,659,587];nextT=ac.currentTime+.1;
 setInterval(()=>{if(nextT<ac.currentTime)nextT=ac.currentTime+.05;while(nextT<ac.currentTime+.3){if(!src)tone(M[beat%16],.3,.012,nextT);beat++;nextT+=.34;}},100);}
function tone(f,dur,vol,when,type){if(!ac)return;const w=when||ac.currentTime,o=ac.createOscillator(),a=ac.createGain();o.type=type||'triangle';o.frequency.value=f;
 a.gain.setValueAtTime(0,w);a.gain.linearRampToValueAtTime(vol,w+.02);a.gain.exponentialRampToValueAtTime(.001,w+dur);o.connect(a).connect(ac.destination);o.start(w);o.stop(w+dur+.05);}
const pop=(f=700)=>{tone(f,.14,.18,0,'sine');if(ac)tone(f*1.5,.16,.12,ac.currentTime+.06,'sine');};
function hush(){queue=[];if(src){src.onended=null;src.stop();src=null;}}
let praiseN=0;function praise(now){say(['parabens','muito','yes'][praiseN++%3],now);}
function say(k,now){if(now)hush();queue.push(k);}
function pump(){while(queue.length&&ac&&!(queue[0] in VOICE))queue.shift();if(src&&ac.currentTime>src.end){src.onended=null;src=null;}if(src||!queue.length||!ac||!buf[queue[0]])return;const s=ac.createBufferSource();s.buffer=buf[queue.shift()];s.connect(ac.destination);s.onended=()=>src=null;s.start();s.end=ac.currentTime+s.buffer.duration+.5;src=s;}
/* ---- desenho ---- */
let t=0,dt=0;
const rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function oval(x,y,rx,ry,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill();}
const shadow=(x,y,r)=>oval(x,y,r,r*.3,'rgba(0,0,0,.2)');
function clay(x,y,r,light,dark){const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.15);q.addColorStop(0,light);q.addColorStop(1,dark);return q;}
function spr(k,x,y,w,sx=1,sy=1,rot=0){const i=img[k];if(!i.width)return;const h=w*i.height/i.width;g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.drawImage(i,-w/2,-h/2,w,h);g.restore();}
function banana(x,y,s=1,rot=0){spr('banana',x,y,230*s,1,1,rot);}
function fruit(k,x,y,s=1,rot=0){if(k==='maca')spr('apple',x,y,200*s,1,1,rot);else banana(x,y,s,rot);}
function cap(x,y,pose,w=560){const br=Math.sin(t*2.2);spr('caca_'+pose,x,y,w,1-br*.012,1+br*.022,pose==='oops'?Math.sin(t*9)*.05:Math.sin(t*.9)*.015);}
function star(x,y,r,c){g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.48:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.stroke();g.fill();}
function card(x,y,w,h){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.roundRect(x-w/2,y-h/2+10,w,h,h/2);g.fill();g.fillStyle='#fff8e7';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h/2);g.fill();}
let parts=[];
function burst(x,y,n,cs,up=800){for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-400,400),vy:-rnd(0,up),life:1.3,r:rnd(9,22),c:cs[i%cs.length]});}
const CONF=['#ffd54f','#ef5350','#42a5f5','#66bb6a','#ab47bc'];
function bubble(x,y,r){oval(x,y,r,r,'rgba(225,245,255,.75)');g.strokeStyle='#fff';g.lineWidth=4;g.stroke();oval(x-r*.35,y-r*.35,r*.2,r*.2,'#fff');}
function balloon(x,y,c,s=1){const L={azul:['#90caf9','#1565c0'],vermelho:['#ff8a80','#c62828'],amarelo:['#fff59d','#f9a825']}[c];
 g.strokeStyle='#6d5b4b';g.lineWidth=5;g.beginPath();g.moveTo(x,y+135*s);g.quadraticCurveTo(x+25*Math.sin(t*3+x),y+200*s,x,y+270*s);g.stroke();
 oval(x,y,115*s,138*s,clay(x,y,130*s,L[0],L[1]));oval(x-40*s,y-55*s,22*s,36*s,'rgba(255,255,255,.55)',.5);}
/* ---- estado ---- */
const HOME={x:120,y:170};
const PHASES=[{id:'bicho',x:300,y:530},{id:'fruta',x:780,y:860},{id:'cesta',x:300,y:1190},{id:'banho',x:780,y:1520},{id:'balao',x:300,y:1850}];
let scene='start',S={},stars={},drive=null,winT=0;
const NAMES=['maca','banana'];
function go(id){hush();parts=[];scene=id;winT=0;S={idle:t,errors:0};({bicho,fruta,cesta,banho,balao,map:mapInit})[id].init();}
function win(){winT=t+6;say('done');burst(540,900,70,CONF,1500);[523,659,784,1047].forEach((f,i)=>ac&&tone(f,.4,.12,ac.currentTime+i*.12));stars[scene]=true;}
function mapInit(){drive=null;say('menu');}
mapInit.init=mapInit;
/* fruta: derrubar, escolher, dar na boca */
const TREE={x:860,y:420},MOUTH={x:540,y:900};
const fruta={
 init(){S.order=[0,1,2,3,4].map(()=>NAMES[Math.random()*2|0]);if(S.order.every(k=>k===S.order[0]))S.order[1+(Math.random()*4|0)]=NAMES.find(k=>k!==S.order[0]);S.n=0;S.list=[];S.drag=null;S.bite=0;fruta.drop();},
 drop(){const k=S.order[S.n],other=NAMES.find(x=>x!==k),ks=Math.random()<.5?[k,other]:[other,k];
  S.list=ks.map((k,i)=>({k,x:TREE.x-60+i*40,y:TREE.y,hx:290+i*500,hy:1800,vx:0,fall:true,t0:t+1.6+i*.15}));S.ready=t+2.3;S.want=k;S.errors=0;pop(300);say('find_'+k);},
 down(p){if(S.bite||!S.list.length||t<S.ready||t<S.lock)return;
  const f=S.list.find(f=>dist(p,f)<170);if(f){S.drag=f;S.from={x:p.x,y:p.y,t};pop(600);return;}if(dist(p,MOUTH)<300)say('find_'+S.want,true);},
 move(p){if(S.drag)Object.assign(S.drag,p,{fall:false});},
 up(){const f=S.drag;S.drag=null;if(!f)return;const tap=t-S.from.t<.5&&dist(f,S.from)<60;if(!tap&&f.y>1500)return;f.x=tap?f.x:MOUTH.x;
  if(f.k===S.want){S.list=[f];S.bite=t+2.2;say('yum',true);praise();}
  else{S.errors++;S.lock=t+1.8;S.oops=t+2.5;S.wrong=f.k;say('is_'+f.k,true);say('find_'+S.want);tone(260,.25,.12);}},
 draw(){
  const eating=S.bite>0;shadow(540,1220,240);
  cap(540,900+(eating?Math.abs(Math.sin(t*12))*25:0),eating?'happy':S.oops>t?'oops':'idle',600);
  if(S.want&&S.list.length){const big=t<S.ready-.7,q=big?1.6+Math.sin(t*6)*.08:1,cy=big?1450:430;card(540,cy,300*q,220*q);fruit(S.want,540,cy,.85*q);}
  for(const f of S.list){if(f.fall&&t<f.t0)continue;if(f.fall){if(t>f.t0){f.vx+=2600*dt;f.y+=f.vx*dt;f.x+=(f.hx-f.x)*Math.min(1,dt*5);if(f.y>=f.hy){f.y=f.hy;f.x=f.hx;if(f.vx>500){f.vx*=-.35;pop(420);}else f.fall=false;}}}
    else if(f!==S.drag&&!eating){f.x+=(f.hx-f.x)*.12;f.y+=(f.hy-f.y)*.12;}
    if(eating){f.x+=(MOUTH.x-f.x)*.15;f.y+=(MOUTH.y+40-f.y)*.15;const s=Math.min(1,Math.max(0,(S.bite-t)/1.6));fruit(f.k,f.x,f.y,s);if(Math.random()<.2)burst(f.x,f.y,2,['#fff3c4','#e57373'],300);}
    else{shadow(f.x,f.y+110,110);if(S.errors>=2&&f.k===S.want){const r=170+Math.sin(t*8)*15;oval(f.x,f.y,r,r,'rgba(255,238,88,.55)');}
     fruit(f.k,f.x,f.y,f===S.drag?1.35:1.15,Math.sin(t*2+f.hx)*.06);}}
  if(S.oops>t&&!eating)nope(860,720,S.wrong);
  if(eating&&t>S.bite){S.bite=0;S.list=[];S.want=null;S.n++;if(S.n>=5)win();else fruta.drop();}}};
/* cesta: contar ate 3, com fim */
const BASKET={x:540,y:1350},SPOTS=[[180,1650],[420,1860],[660,1650],[900,1860],[230,2060],[800,2060]],IN=[[0,60],[-75,45],[75,45]];
const cesta={
 init(){S.step=0;const m=()=>[1,2,3].sort(()=>Math.random()-.5);S.seq=[...m(),...m().slice(0,2)];S.want=S.seq[0];cesta.round();},
 ask(){say(S.fruit==='maca'?'ask_'+S.want:'find_banana',true);},
 round(){S.fruit=NAMES[Math.random()*2|0];const o=NAMES.find(x=>x!==S.fruit),ks=[S.fruit,S.fruit,S.fruit,S.fruit,o,o].sort(()=>Math.random()-.5);S.apples=SPOTS.map(([x,y],i)=>({k:ks[i],x,y,hx:x,hy:y,in:false,glow:0}));S.drag=null;S.ok=0;cesta.ask();},
 n:()=>S.apples.filter(a=>a.in).length,
 down(p){if(S.ok||t<S.lock)return;const a=S.apples.find(a=>!a.in&&dist(p,a)<135);if(a){S.drag=a;S.tap=true;S.p0=p;pop(700);}else if(dist(p,{x:540,y:850})<290)cesta.ask();},
 move(p){if(S.drag){if(dist(p,S.p0)>60)S.tap=false;Object.assign(S.drag,p);}},
 up(){const a=S.drag;S.drag=null;if(!a||(!S.tap&&dist(a,BASKET)>330))return;
  if(a.k!==S.fruit){S.oops=t+2.2;S.lock=t+1.8;S.wrong=a.k;tone(260,.25,.12);say('is_'+a.k,true);say('find_'+S.fruit);return;}a.order=cesta.n();a.in=true;a.glow=t+1.5;pop(880);
  say('count_'+cesta.n(),true);if(cesta.n()===S.want){S.ok=t+3.5;burst(540,850,30,CONF);praise();if(S.step===4)win();}},
 draw(){shadow(540,1160,240);cap(540,850-(S.ok?Math.abs(Math.sin(t*7))*90:0),S.ok?'happy':S.oops>t?'oops':'idle',S.ok?640:560);
  const w=130*S.want+190,x=540-w/2;card(540,420,w,180);for(let i=0;i<S.want;i++)fruit(S.fruit,x+100+i*130,420,.6);
  g.fillStyle='#c62828';g.font='bold 150px ui-rounded,system-ui,sans-serif';g.fillText(S.want,x+w-125,472);
  shadow(540,1540,210);spr('basket',BASKET.x,BASKET.y,460);
  for(const a of S.apples){if(a!==S.drag){const tx=a.in?BASKET.x+IN[a.order][0]:a.hx,ty=a.in?BASKET.y+IN[a.order][1]:a.hy;a.x+=(tx-a.x)*.18;a.y+=(ty-a.y)*.18;}
   if(a.glow>t)oval(a.x,a.y,150,150,'rgba(255,238,88,.6)');if(!a.in)shadow(a.x,a.y+105,85);fruit(a.k,a.x,a.y,a===S.drag?1.3:1.1,Math.sin(t*2+a.hx)*.06);}
  if(S.oops>t)nope(860,720,S.wrong);
  if(S.ok&&!winT&&t>S.ok){S.want=S.seq[++S.step];cesta.round();}}};
/* banho: esfregar a lama, depois estourar a espuma */
const SPONGE={x:540,y:1800};
const MOLAR={x:540,y:880},banho={
 init(){S.step=0;S.mud=[[470,720],[620,760],[540,860],[430,940],[650,940],[540,1010],[420,1080],[660,1080],[540,1150]].sort(()=>Math.random()-.5).slice(0,4+(Math.random()*3|0)).map(([x,y])=>({x:x+rnd(-25,25),y:y+rnd(-25,25),hp:1,s:rnd(.9,1.3)}));S.foam=[];S.soap=[];S.drops=[];S.sp={...SPONGE};S.drag=false;S.teeth=0;say('bath');},
 next(){S.step++;S.drag=false;S.sp={...SPONGE};praise(true);},
 scrub(p,d){for(const m of S.mud)if(m.hp>0&&dist(p,m)<170){m.hp-=d/330;if(Math.random()<.2&&S.foam.length<12)S.foam.push({x:m.x+rnd(-90,90),y:m.y+rnd(-90,90),r:rnd(45,75)});if(Math.random()<.1)tone(rnd(600,1100),.08,.05,0,'sine');if(m.hp<.3){m.hp=0;pop(950);burst(m.x,m.y,10,['#e1f5fe','#fff'],300);}}
  if(!S.mud.some(m=>m.hp>0)){S.foam=[[400,720],[680,800],[540,950],[400,1100],[690,1090]].map(([x,y])=>({x,y,r:95}));banho.next();}},
 down(p){if(winT)return;
  if(S.step===1){const i=S.foam.findIndex(b=>dist(p,b)<b.r+70);if(i>=0){const b=S.foam.splice(i,1)[0];pop(rnd(700,1200));burst(b.x,b.y,8,['#e1f5fe','#fff'],300);
    if(!S.foam.length){S.soap=[[440,700],[640,720],[540,860],[430,1000],[650,1010],[540,1130]].map(([x,y])=>({x,y,hp:1}));banho.next();}}return;}
  S.drag=true;Object.assign(S.sp,p);pop(500);if(S.step===0)banho.scrub(p,110);},
 move(p){if(!S.drag)return;const d=Math.min(80,dist(p,S.sp));Object.assign(S.sp,p);
  if(S.step===0)banho.scrub(p,d*.8);
  else if(S.step===3&&dist(p,MOLAR)<260){S.teeth+=d/2600;if(Math.random()<.25)burst(MOLAR.x+rnd(-90,90),MOLAR.y+rnd(-50,50),2,['#fff','#b3e5fc','#fff59d'],260);if(Math.random()<.08)tone(rnd(900,1400),.07,.04,0,'sine');
   if(S.teeth>=1){S.drag=false;praise(true);win();}}},
 up(){S.drag=false;},
 draw(){const st=S.step,x=S.sp.x,y=S.sp.y;
  oval(540,1270,400,120,clay(540,1270,400,'#b3e5fc','#4fa3d1'));shadow(540,1200,240);cap(540,900,winT||st===3?'happy':st===0?'oops':'idle',640);
  const left=S.mud.filter(m=>m.hp>0);
  for(const m of left){g.globalAlpha=Math.min(1,.6+m.hp*.4);const r=72*m.s*(.75+m.hp*.25);if(left.length<=2){g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.arc(m.x,m.y,r+35+Math.sin(t*7)*14,0,7);g.stroke();}
   oval(m.x,m.y,r,r*.82,clay(m.x,m.y,r,'#8d5a35','#4e2f1b'));for(let i=0;i<5;i++)oval(m.x+Math.cos(i*1.4+m.x)*r,m.y+Math.sin(i*1.4+m.x)*r*.8,r*.25,r*.22,'#5d3a22');g.globalAlpha=1;}
  for(const b of S.foam)bubble(b.x,b.y+Math.sin(t*3+b.x)*8,b.r);
  if(st===2){for(const m of S.soap)if(m.hp>0){g.globalAlpha=.4+m.hp*.6;oval(m.x,m.y,70,55,'#fff');oval(m.x+45,m.y-30,35,32,'#fff');oval(m.x-45,m.y+20,32,30,'#e1f5fe');g.globalAlpha=1;}
   if(S.drag){for(let i=0;i<3;i++)S.drops.push({x:x+rnd(-130,110),y:y+60,v:rnd(700,1100),life:.8});if(Math.random()<.15)tone(rnd(300,500),.06,.03,0,'sine');
    for(const m of S.soap)if(m.hp>0&&Math.abs(m.x-x)<230&&m.y>y-120){m.hp-=dt*1.1;if(m.hp<=0)pop(850);}
    if(!S.soap.some(m=>m.hp>0))banho.next();}}
  for(const d of S.drops){d.y+=d.v*dt;d.life-=dt;oval(d.x,d.y,9,20,'#64b5f6');}S.drops=S.drops.filter(d=>d.life>0);
  if(st===3&&!winT){g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=12;g.beginPath();g.arc(MOLAR.x,MOLAR.y,120+Math.sin(t*6)*12,0,7);g.stroke();
   g.strokeStyle='#ffca28';g.lineWidth=22;g.beginPath();g.arc(MOLAR.x,MOLAR.y,150,-1.57,-1.57+6.283*Math.min(1,S.teeth));g.stroke();}
  if(winT)return;
  card(540,330,240,230);if(st===1)bubble(540,330,80);else spr(['sponge','','shower','toothbrush'][st],540,330,170);
  if(st===1)return;if(!S.drag){S.sp.x+=(SPONGE.x-S.sp.x)*.1;S.sp.y+=(SPONGE.y-S.sp.y)*.1;oval(x,y,175+Math.sin(t*5)*14,150+Math.sin(t*5)*14,'rgba(255,255,255,.5)');}
  spr(['sponge','','shower','toothbrush'][st],x,y,290);}};
/* aviso visivel de erro: balao com a escolha riscada */
function nope(x,y,k){card(x,y,290,250);g.beginPath();g.moveTo(x-90,y+100);g.lineTo(x-170,y+170);g.lineTo(x-30,y+122);g.fillStyle='#fff8e7';g.fill();
 if(BICHOS.includes(k))spr(k,x,y,170);else if(k==='maca'||k==='banana')fruit(k,x,y,.75);else balloon(x,y-25,k,.6);
 g.strokeStyle='#e53935';g.lineWidth=24;g.lineCap='round';g.beginPath();g.moveTo(x-70,y-70);g.lineTo(x+70,y+70);g.moveTo(x+70,y-70);g.lineTo(x-70,y+70);g.stroke();}
/* baloes: cores */
const COLORS=['azul','vermelho','amarelo'],LANES=[210,540,870];
const balao={
 init(){S.n=0;S.order=[...COLORS].sort(()=>Math.random()-.5);while(S.order.length<6){const c=COLORS[Math.random()*3|0];if(c!==S.order[S.order.length-1])S.order.push(c);}balao.round();},
 round(){S.want=S.order[S.n];S.errors=0;const cs=S.n?COLORS:[S.want,COLORS.find(c=>c!==S.want)];S.b=[...cs].sort(()=>Math.random()-.5).map((c,i)=>({c,x:S.n?LANES[i]:330+i*420,y:1750+i*90,hy:1350+(i%2)*220,shake:0}));say('find_'+S.want);},
 down(p){if(S.wait||winT||t<S.lock)return;const b=S.b.find(b=>Math.abs(p.x-b.x)<150&&Math.abs(p.y-b.y)<180);if(!b){if(p.y<1100)say('find_'+S.want,true);return;}
  if(b.c===S.want){praise(true);S.b.splice(S.b.indexOf(b),1);burst(b.x,b.y,30,{azul:['#1565c0','#90caf9'],vermelho:['#c62828','#ff8a80'],amarelo:['#f9a825','#fff59d']}[b.c],900);pop(1100);S.n++;S.wait=t+3;S.joy=t+1.6;say('is_'+b.c);}
  else{S.errors++;S.lock=t+2.2;b.shake=t+.8;S.oops=t+2.2;S.wrong=b.c;tone(260,.25,.12);say('is_'+b.c,true);say('find_'+S.want);}},
 move(){},up(){},
 draw(){shadow(540,1010,210);cap(540,750,S.joy>t?'happy':'idle',500);
  card(540,330,240,250);balloon(540,305,S.want,.62);
  for(const b of S.b){b.y+=(b.hy-b.y)*Math.min(1,dt*2.5);const x=b.x+(b.shake>t?Math.sin(t*40)*25:Math.sin(t*1.4+b.x)*14),y=b.y+Math.sin(t*2+b.x)*22;
   if(S.errors>=2&&b.c===S.want)oval(x,y,170,190,'rgba(255,255,255,.55)');balloon(x,y,b.c,1.15);}
  if(S.oops>t)nope(880,700,S.wrong);
  if(S.wait&&t>S.wait){S.wait=0;if(S.n>=6)win();else balao.round();}}};
/* bichos: achar o que a voz pede */
const BICHOS=['vaca','sapo','pato','porco'],BP=[[230,1450],[850,1500],[540,1880]],BW={vaca:330,sapo:310,pato:340,porco:330};
const bicho={
 init(){S.n=0;S.order=[...BICHOS].sort(()=>Math.random()-.5);while(S.order.length<6){const k=BICHOS[Math.random()*4|0];if(k!==S.order[S.order.length-1])S.order.push(k);}bicho.round();},
 round(){S.want=S.order[S.n];S.errors=0;const o=BICHOS.filter(k=>k!==S.want).sort(()=>Math.random()-.5),ks=[S.want,...o.slice(0,S.n?2:1)],pos=[...BP].sort(()=>Math.random()-.5);
  S.b=[...ks].sort(()=>Math.random()-.5).map((k,i)=>({k,x:S.n?pos[i][0]:290+i*500,y:S.n?pos[i][1]:1550,shake:0,jump:0}));say('find_'+S.want);},
 down(p){if(S.wait||winT||t<S.lock)return;const b=S.b.find(b=>Math.abs(p.x-b.x)<200&&Math.abs(p.y-b.y)<200);if(!b){if(p.y<1100)say('find_'+S.want,true);return;}
  if(b.k===S.want){b.jump=t;S.wait=t+5.6;S.joy=t+2.5;S.oops=0;S.n++;burst(b.x,b.y,30,CONF,900);say('som_'+b.k,true);say('is_'+b.k);praise();}
  else{S.errors++;S.lock=t+2.2;b.shake=t+.8;S.oops=t+2.2;S.wrong=b.k;tone(260,.25,.12);say('som_'+b.k,true);say('is_'+b.k);say('find_'+S.want);}},
 move(){},up(){},
 draw(){shadow(540,1010,210);cap(540,750,S.joy>t?'happy':S.oops>t?'oops':'idle',500);
  for(const b of S.b){const jt=t-b.jump,j=b.jump&&jt<2?Math.abs(Math.sin(jt*6))*120*(1-jt/2):0,x=b.x+(b.shake>t?Math.sin(t*40)*25:0);
   shadow(b.x,b.y+170,140);if(S.errors>=2&&b.k===S.want)oval(x,b.y,210,210,'rgba(255,238,88,.55)');spr(b.k,x,b.y-j+Math.sin(t*2+b.x)*8,BW[b.k]);}
  if(S.oops>t)nope(880,700,S.wrong);
  if(S.wait&&t>S.wait){S.wait=0;if(S.n>=6)win();else bicho.round();}}};
const SC={bicho,fruta,cesta,banho,balao};
/* ajuda: repete o pedido e mostra o alvo com uma maozinha */
function target(){if(scene==='fruta')return S.list.find(f=>f.k===S.want);
 if(scene==='cesta')return S.ok?null:S.apples.find(a=>!a.in&&a.k===S.fruit);
 if(scene==='banho')return winT?null:S.step===1?S.foam[0]:S.sp;
 if(scene==='bicho')return S.b.find(b=>b.k===S.want);
 return S.b.find(b=>b.c===S.want);}
function ask(){if(scene==='fruta'){if(S.list.length)say('find_'+S.want,true);}else if(scene==='cesta')cesta.ask();else if(scene==='banho')say('bath',true);else say('find_'+S.want,true);}
function help(){const q=target();if(!q||S.bite||S.wait||S.drag)return;
 if(t-S.idle>7){S.idle=t;S.nags=(S.nags||0)+1;S.help=S.nags>1;ask();}
 if(S.help){const d=Math.sin(t*6)*22,x=q.x+60+d,y=q.y+80+d;g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=14;g.beginPath();g.arc(q.x,q.y,130+d,0,7);g.stroke();
  g.fillStyle='#ffd7b0';g.strokeStyle='#7a4a2a';g.lineWidth=7;g.save();g.translate(x,y);g.rotate(-.6);g.beginPath();g.roundRect(-24,-20,48,130,24);g.fill();g.stroke();g.beginPath();g.roundRect(-55,55,110,100,40);g.fill();g.stroke();g.restore();}}
/* ---- painel ---- */
function icon(id,x,y){if(id==='bicho'){spr('vaca',x-55,y-20,150);spr('pato',x+55,y-30,140);spr('sapo',x,y+70,140);}
 else if(id==='fruta'){fruit('maca',x-40,y-10,.62);banana(x+45,y+40,.55);}
 else if(id==='cesta'){spr('basket',x,y-35,170);g.fillStyle='#c62828';g.font='bold 62px system-ui';g.fillText('123',x-55,y+108);}
 else if(id==='banho'){oval(x,y+10,125,105,'#64b5f6');bubble(x-35,y+15,58);bubble(x+45,y-25,45);bubble(x+40,y+55,30);}
 else{balloon(x-48,y-10,'azul',.45);balloon(x+48,y-25,'vermelho',.45);balloon(x,y+15,'amarelo',.48);}}
function car(x,y,dir){g.save();g.translate(x,y);g.scale(dir,1);shadow(0,62,120);
 const i=img.caca_idle;if(i.width)g.drawImage(i,0,0,i.width,i.height*.58,-72,-150,140,140*i.height*.58/i.width);
 g.fillStyle=clay(0,0,130,'#ff8a80','#c62828');g.beginPath();g.roundRect(-120,-35,240,85,40);g.fill();for(const a of [-72,72]){oval(a,52,34,34,'#37474f');oval(a,52,14,14,'#cfd8dc');}g.restore();}
let carPos={x:700,y:2120};
const nextPhase=()=>PHASES.find(p=>!stars[p.id]);
function mapDraw(){const all=!nextPhase();
 g.strokeStyle='#e6c38f';g.lineWidth=90;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(640,2130);for(const p of [...PHASES].reverse())g.lineTo(p.x,p.y+90);g.stroke();
 g.strokeStyle='#fff';g.lineWidth=10;g.setLineDash([30,45]);g.stroke();g.setLineDash([]);
 for(const p of PHASES){const sug=nextPhase()===p,r=172+(sug?Math.sin(t*4)*10:0);shadow(p.x,p.y+150,150);oval(p.x,p.y,r,r,sug?'#ffe082':'#fff8e7');oval(p.x,p.y,150,150,'#fff8e7');g.save();g.translate(p.x,p.y);g.scale(.9,.9);icon(p.id,0,0);g.restore();if(stars[p.id])star(p.x+125,p.y-120,62,'#ffca28');}
 if(drive){const k=Math.min(1,(t-drive.t0)/1.3),e=k*k*(3-2*k);carPos={x:drive.from.x+(drive.to.x-drive.from.x)*e,y:drive.from.y+(drive.to.y+150-drive.from.y)*e};if(k>=1){const id=drive.to.id;drive=null;if(id)go(id);}}
 car(carPos.x,carPos.y+(drive?Math.sin(t*25)*4:0),drive&&drive.to.x<drive.from.x?-1:1);
 if(all){for(let i=0;i<5;i++)star(240+i*150,250+Math.sin(t*4+i)*25,62,'#ffca28');if(Math.random()<.08)burst(rnd(100,980),rnd(400,900),14,CONF);}}
/* ---- entrada e laco ---- */
let SCALE=1,OX=0,OY=0,pid=null;
const pt=e=>({x:(e.clientX-OX)/SCALE,y:(e.clientY-OY)/SCALE});
cv.addEventListener('pointerdown',e=>{audio();const p=pt(e);
 if(SC[scene]&&dist(p,HOME)<130){pid=null;pop(400);go('map');return;}
 if(pid!==null&&S.drag&&SC[scene])SC[scene].up();pid=e.pointerId;try{cv.setPointerCapture(pid);}catch(_){}
 if(scene==='start'){if(dist(p,{x:540,y:1500})<300)go('map');return;}
 if(scene==='map'){if(drive&&drive.to.id)return;const s=PHASES.find(s=>dist(p,s)<185);if(s){if(!nextPhase())stars={};pop(500);drive={from:{...carPos},to:s,t0:t};}else{tone(392,.3,.1,0,'sine');drive={from:{...carPos},to:{x:p.x,y:p.y-150},t0:t};}return;}
 S.idle=t;S.help=false;if(!winT)SC[scene].down(p);});
cv.addEventListener('pointermove',e=>{if(e.pointerId===pid&&SC[scene]&&!winT){S.idle=t;S.help=false;SC[scene].move(pt(e));}});
function end(e){if(e.pointerId!==pid)return;pid=null;if(SC[scene]&&!winT)SC[scene].up();}
for(const n of ['touchend','pointerup','click'])addEventListener(n,audio,true);
for(const n of ['touchstart','touchmove','touchend','gesturestart'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(pid!==null)end({pointerId:pid});if(ac)ac.suspend();}else if(ac)ac.resume().catch(()=>{});});
cv.addEventListener('lostpointercapture',end);
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
function draw(){const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio||1,2);
 if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d);}
 SCALE=Math.min(W/1080,H/2340);OX=(W-1080*SCALE)/2;OY=(H-2340*SCALE)/2;g.setTransform(d,0,0,d,0,0);
 const b=img.bg;if(b.width){const k=Math.max(W/b.width,H/b.height);g.drawImage(b,(W-b.width*k)/2,(H-b.height*k)/2,b.width*k,b.height*k);}
 g.translate(OX,OY);g.scale(SCALE,SCALE);
 if(scene==='start'){shadow(540,1100,230);cap(540,850,'idle');const q=1+Math.sin(t*3)*.06;oval(540,1500,220*q,220*q,'#fff8e7');g.fillStyle='#43a047';g.beginPath();g.moveTo(480,1390);g.lineTo(660,1500);g.lineTo(480,1610);g.fill();}
 else if(scene==='map')mapDraw();
 else{SC[scene].draw();if(!winT)help();
  oval(HOME.x,HOME.y,95,95,'#fff8e7');g.fillStyle='#e0533d';g.beginPath();g.moveTo(58,168);g.lineTo(120,108);g.lineTo(182,168);g.fill();g.fillStyle='#f2a43c';g.fillRect(78,166,84,58);g.fillStyle='#7a4a2a';g.fillRect(107,188,26,36);
  if(winT){if(Math.random()<.12)burst(rnd(150,930),rnd(500,900),12,CONF);star(540,1500,190+Math.sin(t*6)*18,'#ffca28');if(t>winT){pid=null;go('map');}}}
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=1500*dt;p.life-=dt;g.globalAlpha=Math.max(0,Math.min(1,p.life));oval(p.x,p.y,p.r,p.r,p.c);}
 g.globalAlpha=1;parts=parts.filter(p=>p.life>0);}
let last=performance.now();
(function loop(now){dt=Math.min(.05,Math.max(0,((now||last)-last)/1000));t+=dt;last=now||last;pump();draw();requestAnimationFrame(loop);})();
