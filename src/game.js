if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h);return this;};
const cv=document.getElementById('c'),g=cv.getContext('2d'),note=document.getElementById('err');
onerror=m=>{note.hidden=false;note.textContent='Erro: '+m};
const img={};for(const k in ART){img[k]=new Image();img[k].src=ART[k];}
/* ---- som ---- */
let ac,buf={},src=null,queue=[],beat=0,nextT=0;
function audio(){if(navigator.audioSession)navigator.audioSession.type='playback';if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return;}ac=new (window.AudioContext||window.webkitAudioContext)();
 for(const k in VOICE){const b=atob(VOICE[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);ac.decodeAudioData(u.buffer,d=>buf[k]=d);}
}
function tone(f,dur,vol,when,type){if(!ac)return;const w=when||ac.currentTime,o=ac.createOscillator(),a=ac.createGain();o.type=type||'triangle';o.frequency.value=f;
 a.gain.setValueAtTime(0,w);a.gain.linearRampToValueAtTime(vol,w+.02);a.gain.exponentialRampToValueAtTime(.001,w+dur);o.connect(a).connect(ac.destination);o.start(w);o.stop(w+dur+.05);}
const pop=(f=700)=>{tone(f,.14,.18,0,'sine');if(ac)tone(f*1.5,.16,.12,ac.currentTime+.06,'sine');};
function hush(){queue=[];if(src){src.onended=null;src.stop();src=null;}}
let praiseN=0;function praise(now){say(['parabens','muito','yes'][praiseN++%3],now);}
function say(k,now){if(now)hush();queue.push(k);}
function pump(){while(queue.length&&ac&&!(queue[0] in VOICE))queue.shift();if(src&&ac.currentTime>src.end){src.onended=null;src=null;}if(src||!queue.length||!ac||!buf[queue[0]])return;const s=ac.createBufferSource();const k=queue.shift();s.k=k;s.buffer=buf[k];s.connect(ac.destination);s.onended=()=>src=null;s.start();s.end=ac.currentTime+s.buffer.duration+.5;src=s;}
/* ---- desenho ---- */
let t=0,dt=0;
const rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function oval(x,y,rx,ry,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill();}
const shadow=(x,y,r)=>oval(x,y,r,r*.3,'rgba(0,0,0,.2)');
function clay(x,y,r,light,dark){const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.15);q.addColorStop(0,light);q.addColorStop(1,dark);return q;}
function spr(k,x,y,w,sx=1,sy=1,rot=0){const i=img[k];if(!i.width)return;const h=w*i.height/i.width;g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.drawImage(i,-w/2,-h/2,w,h);g.restore();}
function banana(x,y,s=1,rot=0){spr('banana',x,y,260*s,1,1,rot-.3);}
function fruit(k,x,y,s=1,rot=0){if(k==='maca')spr('apple',x,y,200*s,1,1,rot);else banana(x,y,s,rot);}
let enterT=-9,hopT=-9,rings=[],lastMove=-9,startT=null;
let VIVA=null,capAt=null;
function viva(){if(VIVA===null&&img.caca_idle.width&&img.caca_fecha.width&&img.caca_boca.width){try{VIVA=CacaViva({idle:img.caca_idle,fecha:img.caca_fecha,boca:img.caca_boca})||false;}catch(_){VIVA=false;}}
 if(VIVA&&VIVA.morto())VIVA=false;return VIVA;}
function cap(x,y,pose,w=560){const e=Math.min(1,(t-enterT)/.5);y+=(1-e)*260-(t-hopT<.6?Math.abs(Math.sin((t-hopT)*10))*55:0);
 const pes=y+w*.71,c=viva(),festa=pose==='happy'&&winT;capAt={x,pes,w,t};
 if(c&&!festa){if(pose==='happy'||pose==='eat')c.humor(pose==='eat'?'mastiga':'ri',.15);c.desenha(g,x,pes,w);return;}
 const k=pose==='oops'?'idle':pose==='eat'?'happy':pose,i=img['caca_'+k];if(!i.width)return;const ww=w*(k==='happy'?1.26:1),h=ww*i.height/i.width,br=Math.sin(t*2.2);
 spr('caca_'+k,x,pes-h/2,ww,1-br*.01,1+br*.015);}
function star(x,y,r,c){spr('estrela',x,y,r*2.1);}
function card(x,y,w,h){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.roundRect(x-w/2,y-h/2+10,w,h,h/2);g.fill();g.fillStyle='#fff8e7';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h/2);g.fill();}
let parts=[];
function burst(x,y,n,cs,up=800){n=Math.min(n,6);up=Math.min(up,350);for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-400,400),vy:-rnd(0,up),life:1.3,r:rnd(9,22),c:cs[i%cs.length]});}
const CONF=['#ffd54f','#ef5350','#42a5f5','#66bb6a','#ab47bc'];
function bubble(x,y,r){spr('bolha',x,y,r*2.15);}
function balloon(x,y,c,s=1){g.strokeStyle='#8a7560';g.lineWidth=5*s;g.beginPath();g.moveTo(x,y+140*s);g.quadraticCurveTo(x+25*Math.sin(t*3+x),y+200*s,x,y+270*s);g.stroke();
 spr('balao_'+c,x,y,236*s);}
/* ---- estado ---- */
const HOME={x:120,y:170};
const PHASES=['bicho','fruta','cesta','banho','balao','memo','sombra'].map((id,i)=>({id:['bicho','banho','fruta','balao','cesta','memo','sombra'][i],x:i%2?300:780,y:520+(6-i)*235}));
let scene='start',S={},stars={},drive=null,winT=0;
const NAMES=['maca','banana'];
function go(id,lv=1){hush();parts=[];scene=id;enterT=t;winT=0;S={idle:t,errors:0,lv};if(lv===2)say('fase2');if(id==='fim'){say('tchau');say('mundo');return;}(id==='map'?mapInit:id==='start'?{init(){}}:SC[id]).init();}
function win(){winT=t+(S.lv===1?3.5:4.5);say('done');burst(540,900,70,CONF,1500);[523,659,784,1047].forEach((f,i)=>ac&&tone(f,.4,.12,ac.currentTime+i*.12));if(S.lv===2){stars[scene]=true;junto=JUNTOS[scene];}}
function mapInit(){drive=null;say('menu');}
mapInit.init=mapInit;
/* fruta: derrubar, escolher, dar na boca */
const TREE={x:860,y:420},MOUTH={x:540,y:900};
const AMIGOS=[{k:'porco',x:250,y:1000},{k:'vaca',x:830,y:1000}],
feira={
 init(){S.n=0;feira.round();},
 round(){const ks=[...NAMES].sort(()=>Math.random()-.5);S.amigo=AMIGOS.map((a,i)=>({...a,want:ks[i],happy:0}));S.list=[...NAMES].sort(()=>Math.random()-.5).map((k,i)=>({k,x:290+i*500,y:1800,hx:290+i*500,hy:1800,done:null}));S.drag=null;S.wait=0;say('find_'+ks[0]);},
 down(p){if(S.wait||t<S.lock)return;const f=S.list.find(f=>!f.done&&dist(p,f)<190);if(f){S.drag=f;pop(600);return;}const a=S.amigo.find(a=>dist(p,a)<220);if(a)say('find_'+a.want,true);},
 move(p){if(S.drag)Object.assign(S.drag,p);},
 up(){const f=S.drag;S.drag=null;if(!f)return;const a=S.amigo.find(a=>a.want===f.k&&dist(f,a)<420)||S.amigo.find(a=>dist(f,a)<260);if(!a){f.rest=t+3;return;}
  if(a.want===f.k){f.done=a;a.happy=t+2;say('yum',true);praise();if(S.list.every(q=>q.done)){S.wait=t+3;S.n++;}}else{S.lock=t+1.5;S.oops=t+2;S.wrong=f.k;say('is_'+f.k,true);say('find_'+a.want);}},
 draw(){cap(540,640,S.wait?'happy':'idle',400);
  for(const a of S.amigo){shadow(a.x,a.y+190,150);spr(a.k,a.x,a.y-(a.happy>t?Math.abs(Math.sin(t*9))*60:0),360);if(!S.list.some(f=>f.done===a)){card(a.x,a.y-330,250,200);fruit(a.want,a.x,a.y-330,.75);}}
  for(const f of S.list){if(f.done){f.x+=(f.done.x-f.x)*.2;f.y+=(f.done.y+60-f.y)*.2;if(f.done.happy>t)fruit(f.k,f.x,f.y,(f.done.happy-t)/2);}else{if(f!==S.drag&&!(f.rest>t)){f.x+=(f.hx-f.x)*.15;f.y+=(f.hy-f.y)*.15;}shadow(f.x,f.y+110,110);fruit(f.k,f.x,f.y,f===S.drag?1.35:1.15);}}
  if(S.oops>t)nope(540,1330,S.wrong);
  if(S.wait&&t>S.wait){S.wait=0;if(S.n>=3)win();else feira.round();}}},
fruta={
 init(){S.order=[0,1,2,3,4].map(()=>NAMES[Math.random()*2|0]);if(S.order.every(k=>k===S.order[0]))S.order[1+(Math.random()*4|0)]=NAMES.find(k=>k!==S.order[0]);S.n=0;S.list=[];S.drag=null;S.bite=0;fruta.drop();},
 drop(){const k=S.order[S.n],other=NAMES.find(x=>x!==k),ks=Math.random()<.5?[k,other]:[other,k];
  S.list=ks.map((k,i)=>({k,x:TREE.x-60+i*40,y:TREE.y,hx:290+i*500,hy:1800,vx:0,fall:true,t0:t+.7+i*.15}));S.ready=t+1.4;S.want=k;S.errors=0;pop(300);say('find_'+k);},
 down(p){if(S.bite||!S.list.length||t<S.ready||t<S.lock)return;
  const f=S.list.find(f=>dist(p,f)<200);if(f){S.drag=f;S.from={x:p.x,y:p.y,t};pop(600);return;}if(dist(p,MOUTH)<300)say('find_'+S.want,true);},
 move(p){if(S.drag)Object.assign(S.drag,p,{fall:false});},
 up(){const f=S.drag;S.drag=null;if(!f)return;const tap=t-S.from.t<.5&&dist(f,S.from)<60;if(!tap&&f.y>1500){f.rest=t+3;return;}f.x=tap?f.x:MOUTH.x;
  if(f.k===S.want){S.list=[f];S.bite=t+2.2;say('yum',true);praise();}
  else{S.errors++;S.lock=t+1.5;S.oops=t+2.5;S.wrong=f.k;say('is_'+f.k,true);say('find_'+S.want);}},
 draw(){
  const eating=S.bite>0;shadow(540,1220,240);
  cap(540,900+(eating?Math.abs(Math.sin(t*12))*25:0),eating?'eat':S.oops>t?'oops':'idle',600);
  if(S.want&&S.list.length){const big=t<S.ready-.7,q=big?1.6+Math.sin(t*6)*.08:1,cy=big?1450:430;card(540,cy,300*q,220*q);fruit(S.want,540,cy,.85*q);}
  for(const f of S.list){if(f.fall&&t<f.t0)continue;if(f.fall){if(t>f.t0){f.vx+=2600*dt;f.y+=f.vx*dt;f.x+=(f.hx-f.x)*Math.min(1,dt*5);if(f.y>=f.hy){f.y=f.hy;f.x=f.hx;if(f.vx>500){f.vx*=-.35;pop(420);}else f.fall=false;}}}
    else if(f!==S.drag&&!eating&&!(f.rest>t)){f.x+=(f.hx-f.x)*.12;f.y+=(f.hy-f.y)*.12;}
    if(eating){f.x+=(MOUTH.x-f.x)*.15;f.y+=(MOUTH.y+40-f.y)*.15;const s=Math.min(1,Math.max(0,(S.bite-t)/1.6));fruit(f.k,f.x,f.y,s);if(Math.random()<.2)burst(f.x,f.y,2,['#fff3c4','#e57373'],300);}
    else{shadow(f.x,f.y+110,110);if(S.errors>=1&&f.k===S.want){const r=170+Math.sin(t*8)*15;oval(f.x,f.y,r,r,'rgba(255,238,88,.55)');}
     fruit(f.k,f.x,f.y,f===S.drag?1.75:1.55,Math.sin(t*2+f.hx)*.06);}}
  if(S.oops>t&&!eating)nope(860,720,S.wrong);
  if(eating&&t>S.bite){S.bite=0;S.list=[];S.want=null;S.n++;if(S.n>=5)win();else fruta.drop();}}};
/* cesta: contar ate 3, com fim */
const BASKET={x:540,y:1350},SPOTS=[[180,1650],[420,1860],[660,1650],[900,1860],[230,2060],[800,2060]],IN=[[0,60],[-75,45],[75,45]];
const CESTAS={maca:{x:290,y:1200},banana:{x:790,y:1200}},separa={
 init(){S.apples=SPOTS.map(([x,y],i)=>({k:NAMES[i%2],x,y,hx:x,hy:y,in:false}));S.apples.sort(()=>Math.random()-.5).forEach((a,i)=>[a.x,a.y]=[a.hx,a.hy]=SPOTS[i]);S.drag=null;say('is_maca');say('is_banana');},
 down(p){if(t<S.lock)return;const a=S.apples.find(a=>!a.in&&dist(p,a)<140);if(a){S.drag=a;pop(700);}},
 move(p){if(S.drag)Object.assign(S.drag,p);},
 up(){const a=S.drag;S.drag=null;if(!a)return;const k=dist(a,CESTAS[a.k])<420?a.k:NAMES.find(k=>dist(a,CESTAS[k])<270);if(!k){a.rest=t+3;return;}
  if(k!==a.k){S.lock=t+1.5;S.oops=t+2;S.wrong=a.k;say('is_'+a.k,true);return;}a.order=S.apples.filter(q=>q.in&&q.k===k).length;a.in=true;pop(880);say('is_'+k,true);
  if(S.apples.every(q=>q.in)){praise();win();}},
 draw(){shadow(540,930,200);cap(540,660,winT?'happy':S.oops>t?'oops':'idle',440);
  for(const k of NAMES){const c=CESTAS[k];shadow(c.x,c.y+160,190);spr('basket',c.x,c.y,400);card(c.x,c.y-290,220,180);fruit(k,c.x,c.y-290,.65);}
  for(const a of S.apples){if(a!==S.drag&&!(a.rest>t&&!a.in)){const tx=a.in?CESTAS[a.k].x+IN[a.order][0]:a.hx,ty=a.in?CESTAS[a.k].y+IN[a.order][1]:a.hy;a.x+=(tx-a.x)*.18;a.y+=(ty-a.y)*.18;}
   if(!a.in)shadow(a.x,a.y+105,85);fruit(a.k,a.x,a.y,a===S.drag?1.3:a.in?.9:1.1);}
  if(S.oops>t)nope(860,720,S.wrong);}},
cesta={
 init(){S.step=0;S.seq=[...[1,2].sort(()=>Math.random()-.5),...[1,2,3].sort(()=>Math.random()-.5)];S.want=S.seq[0];cesta.round();},
 ask(now){say(S.fruit==='maca'?'ask_'+S.want:'find_banana',now);},
 round(){S.fruit='maca';const o=NAMES.find(x=>x!==S.fruit),ks=[S.fruit,S.fruit,S.fruit,S.fruit,o,o].sort(()=>Math.random()-.5);S.apples=SPOTS.map(([x,y],i)=>({k:ks[i],x,y,hx:x,hy:y,in:false,glow:0}));S.drag=null;S.ok=0;cesta.ask(true);},
 n:()=>S.apples.filter(a=>a.in).length,
 down(p){if(S.ok||t<S.lock)return;const a=S.apples.find(a=>!a.in&&dist(p,a)<175);if(a){S.drag=a;S.tap=true;S.p0=p;pop(700);}else if(dist(p,{x:540,y:850})<290)cesta.ask();},
 move(p){if(S.drag){if(dist(p,S.p0)>60)S.tap=false;Object.assign(S.drag,p);}},
 up(){const a=S.drag;S.drag=null;if(!a)return;if(!S.tap&&dist(a,BASKET)>420){a.rest=t+3;return;}
  if(a.k!==S.fruit){S.oops=t+2.2;S.lock=t+1.5;S.wrong=a.k;S.hint=true;say('is_'+a.k,true);say('find_'+S.fruit);return;}a.order=cesta.n();a.in=true;a.glow=t+1.5;pop(880);
  say('count_'+cesta.n(),true);if(cesta.n()===S.want){S.ok=t+3.5;burst(540,850,30,CONF);praise();if(S.step===4)win();}},
 draw(){shadow(540,1160,240);cap(540,850-(S.ok?Math.abs(Math.sin(t*3))*25:0),S.ok?'happy':S.oops>t?'oops':'idle',S.ok?640:560);
  const w=130*S.want+190,x=540-w/2;card(540,420,w,180);for(let i=0;i<S.want;i++)fruit(S.fruit,x+100+i*130,420,.6);
  g.fillStyle='#c62828';g.font='bold 150px ui-rounded,system-ui,sans-serif';g.fillText(S.want,x+w-125,472);
  shadow(540,1540,210);spr('basket',BASKET.x,BASKET.y,460);
  for(const a of S.apples){if(a!==S.drag&&!(a.rest>t&&!a.in)){const tx=a.in?BASKET.x+IN[a.order][0]:a.hx,ty=a.in?BASKET.y+IN[a.order][1]:a.hy;a.x+=(tx-a.x)*.18;a.y+=(ty-a.y)*.18;}
   if(a.glow>t)oval(a.x,a.y,150,150,'rgba(255,238,88,.6)');if(!a.in)shadow(a.x,a.y+105,85);fruit(a.k,a.x,a.y,a===S.drag?1.5:1.35,Math.sin(t*2+a.hx)*.06);}
  if(S.oops>t)nope(860,720,S.wrong);
  if(S.ok&&!winT&&t>S.ok){S.want=S.seq[++S.step];cesta.round();}}};
/* banho: esfregar a lama, depois estourar a espuma */
const SPONGE={x:540,y:1800};
/* banho: a lama fica no corpo e sai onde o dedo passa; depois chuveiro e toalha */
const AW=492,AH=702,BS=600/AW,PES=1270,OLHOS=[[122,168],[360,136]],ROSTO_P=[[137,307],[273,307],[216,382]],rosto=()=>S.lv===2?ROSTO_P:OLHOS;
const paraArte=p=>[(p.x-540)/BS+246,(p.y-PES)/BS+696],paraTela=(x,y)=>({x:540+(x-246)*BS,y:PES+(y-696)*BS});
const tela=()=>{const c=document.createElement('canvas');c.width=AW;c.height=AH;return c;};
const banho={
 init(){S.step=0;S.sp={...SPONGE};S.drag=false;S.foam=[];S.drops=[];S.wipe=0;S.jig=-9;S.pause=0;S.tick=0;S.L=tela();S.P=tela();S.suja=true;
  const q=S.L.getContext('2d');S.pts=[];
  for(const[mx,my,rx,ry]of S.lv===2?[[216,490,120,40],[216,580,130,60],[120,645,60,35],[312,645,60,35]]:[[262,300,85,55],[246,440,125,75],[246,555,150,70],[170,640,70,45],[325,640,70,45]])
   for(let y=-ry;y<=ry;y+=34)for(let x=-rx;x<=rx;x+=34){if((x/rx)**2+(y/ry)**2>1.05)continue;const px=mx+x+rnd(-9,9),py=my+y+rnd(-9,9);
    if(rosto().some(o=>Math.hypot(px-o[0],py-o[1])<85))continue;S.pts.push({x:px,y:py,hp:1});}
  for(const m of S.pts)if(img.lama.width){const r=rnd(36,48);q.save();q.translate(m.x,m.y);q.rotate(rnd(0,6));q.drawImage(img.lama,-r,-r,r*2,r*2*img.lama.height/img.lama.width);q.restore();}
  const c=viva();if(c){c.molhado=0;}say(S.lv===2?'som_porco':'bath');},
 resta(){return S.pts.reduce((a,m)=>a+m.hp,0)/S.pts.length;},
 alvo(){const m=S.pts.reduce((a,m)=>m.hp>a.hp?m:a,S.pts[0]);return paraTela(m.x,m.y);},
 next(){S.step++;S.drag=false;S.sp={...SPONGE};S.pause=t+1.2;S.lock=t+1.2;praise(true);pop(880);const c=viva();if(c){c.pula();c.humor('ri',1.2);}},
 fim(){S.step=3;S.drag=false;win();winT=t+7;praise();const c=viva();if(c){c.molhado=0;c.sacode();c.humor('ri',3);}},
 laugh(){S.jig=t;if(t>S.tick){S.tick=t+.45;pop(rnd(620,900));}},
 /* forca: 0 a 1 ; toque limpa mais largo que a esfregada */
 apaga(p,raio,forca){const[x,y]=paraArte(p);if(forca<=0)return;let hit=false;
  for(const m of S.pts){const d=Math.hypot(m.x-x,m.y-y);if(m.hp>0&&d<raio){m.hp*=1-forca*(d<raio*.7?1:.5);if(m.hp<.12)m.hp=0;hit=true;}}
  if(!hit)return;const q=S.L.getContext('2d'),gr=q.createRadialGradient(x,y,raio*.55,x,y,raio);gr.addColorStop(0,'rgba(0,0,0,'+forca+')');gr.addColorStop(1,'rgba(0,0,0,0)');
  q.globalCompositeOperation='destination-out';q.fillStyle=gr;q.beginPath();q.arc(x,y,raio,0,7);q.fill();q.globalCompositeOperation='source-over';S.suja=true;banho.laugh();
  if(Math.random()<.4&&S.foam.length<36&&rosto().every(o=>Math.hypot(x-o[0],y-o[1])>90))S.foam.push({x:p.x+rnd(-50,50),y:p.y+rnd(-40,40),r:rnd(20,38),hp:1});
  if(banho.resta()<=.3){for(const m of S.pts)m.hp=0;S.esc=.7;burst(540,950,6,['#e1f5fe','#fff'],300);banho.next();}},
 down(p){if(winT||t<S.pause)return;S.drag=true;Object.assign(S.sp,p);pop(500);if(S.step===0)banho.apaga(p,100,.85);if(S.step===1){S.wet=(S.wet||0)+.55;for(const b of S.foam)if(Math.abs(b.x-p.x)<190)b.hp-=.5;S.foam=S.foam.filter(b=>b.hp>0);for(let i=0;i<8;i++)S.drops.push({x:p.x+rnd(-150,150),y:p.y+rnd(40,110),v:rnd(800,1200),life:.8});const c=viva();if(c)c.molhado=Math.min(1,c.molhado+.3);}
  if(S.step===2){S.wipe+=.08;banho.laugh();if(S.wipe>=1)banho.fim();}},
 move(p){if(t<S.pause||winT)return;if(!S.drag){S.drag=true;Object.assign(S.sp,p);}const d=Math.min(80,dist(p,S.sp));Object.assign(S.sp,p);
  if(S.step===0)banho.apaga(p,80,Math.min(.4,d/280));
  else if(S.step===2&&Math.abs(p.x-540)<330&&p.y>500&&p.y<1350){S.wipe+=d/1800;if(d>4)banho.laugh();const c=viva();if(c)c.molhado=Math.max(0,1-S.wipe);if(S.wipe>=1)banho.fim();}},
 up(){S.drag=false;},
 draw(){const st=S.step,x=S.sp.x,y=S.sp.y,pig=S.lv===2,c=pig?null:viva(),some=S.esc>0;
  if(some){S.esc-=dt;const q=S.L.getContext('2d');if(S.esc<=0)q.clearRect(0,0,AW,AH);else{q.globalCompositeOperation='destination-out';q.fillStyle='rgba(0,0,0,'+Math.min(1,dt*5)+')';q.fillRect(0,0,AW,AH);q.globalCompositeOperation='source-over';}S.suja=true;}
  spr('bacia',540,1245,820);shadow(540,1200,240);
  if(pig)spr('porco',540+(t-S.jig<.35?Math.sin(t*28)*8:0),940,600);else cap(540,PES-600*.71,winT?'happy':'idle',600);
  if(c&&!winT){if(S.suja){const q=c.pele.getContext('2d');q.clearRect(0,0,AW,AH);q.drawImage(S.L,0,0);c.sujou();S.suja=false;}}
  else if(st===0||some){const q=S.P.getContext('2d');q.clearRect(0,0,AW,AH);q.drawImage(S.L,0,0);const i=pig?img.porco:img.caca_idle;
   if(i.width){q.globalCompositeOperation='destination-in';const w=pig?600:600,h=w*i.height/i.width,cy=pig?940:PES-h/2,a=paraArte({x:540-w/2,y:cy-h/2});q.drawImage(i,a[0],a[1],w/BS,h/BS);q.globalCompositeOperation='source-over';}
   const o=paraTela(0,0);g.drawImage(S.P,o.x,o.y,AW*BS,AH*BS);}
  for(const b of S.foam){g.globalAlpha=b.hp;spr('espuma',b.x,b.y+Math.sin(t*3+b.x)*3,b.r*2.4);g.globalAlpha=1;}
  g.save();g.beginPath();g.rect(0,1262,1080,500);g.clip();spr('bacia',540,1245,820);g.restore();
  if(st===1&&t>S.pause){if(S.drag){for(let i=0;i<4;i++)S.drops.push({x:x+rnd(-150,150),y:y+70,v:rnd(800,1200),life:.8});if(Math.random()<.12)tone(rnd(300,500),.06,.03,0,'sine');
     if(c)c.molhado=Math.min(1,c.molhado+dt*.8);for(const b of S.foam)if(Math.abs(b.x-x)<150&&b.y>y-300){b.hp-=dt*.45;b.y+=dt*90;S.jig=t;}S.foam=S.foam.filter(b=>b.hp>0);S.wet=(S.wet||0)+dt;}
   if(!S.foam.length){S.vazio=S.vazio||t;if((S.wet||0)>2||((S.wet||0)>0&&t-S.vazio>1.2)){S.wet=0;S.vazio=0;banho.next();}}}
  for(const d of S.drops){d.y+=d.v*dt;d.life-=dt;spr('bolha',d.x,d.y,30);}S.drops=S.drops.filter(d=>d.life>0);
  for(let i=0;i<3;i++){const x0=540+(i-1)*90;oval(x0,155,30,30,'#fff8e7');oval(x0,155,20,20,i<st?'#ffca28':i===st?'#90caf9':'#d7ccc8');}
  if(winT){toalha(540,1290,260);card(540,310,640,140);g.fillStyle='#1565c0';g.textAlign='center';g.font='bold 62px ui-rounded,system-ui,sans-serif';g.fillText(pig?'Porquinho limpinho!':'Cacá limpinha!',540,332);g.textAlign='left';return;}
  card(540,330,240,230);if(st===2)toalha(540,330,170);else spr(['sponge','shower'][st],540,330,[190,120][st]);
  if(!S.drag){S.sp.x+=(SPONGE.x-S.sp.x)*.1;S.sp.y+=(SPONGE.y-S.sp.y)*.1;oval(x,y,190,160,'rgba(255,255,255,.5)');}
  if(st===2){g.globalAlpha=S.drag?.92:1;toalha(x,y,S.drag?330:300);g.globalAlpha=1;}else spr(['sponge','shower'][st],x,y,[300,240][st]);}};
const noCorpo=p=>Math.abs(p.x-540)<300&&p.y>480&&p.y<1290;
function toalha(x,y,w){if(img.toalha&&img.toalha.width){spr('toalha',x,y,w);return;}
 const h=w*.7;g.save();g.translate(x,y);g.fillStyle='#4fc3f7';g.beginPath();g.roundRect(-w/2,-h/2,w,h,w*.14);g.fill();g.fillStyle='#e1f5fe';g.fillRect(-w/2,-h*.22,w,h*.1);g.fillRect(-w/2,h*.12,w,h*.1);g.restore();}
/* aviso */
function nope(){}
/* baloes: cores */
const COLORS=['azul','vermelho','amarelo'],LANES=[210,540,870];
const balao={
 init(){S.n=0;S.order=[...COLORS].sort(()=>Math.random()-.5);while(S.order.length<6){const c=COLORS[Math.random()*3|0];if(c!==S.order[S.order.length-1])S.order.push(c);}balao.round();},
 varios(){S.want=S.order[S.n];S.errors=0;const cs=COLORS.flatMap(c=>[c,c]).sort(()=>Math.random()-.5);S.b=cs.map((c,i)=>({c,x:230+(i%3)*310,y:2400+i*40,hy:1250+Math.floor(i/3)*470+(i%3)*40,shake:0}));say('find_'+S.want);},
 round(){if(S.lv===2)return balao.varios();S.want=S.order[S.n];S.errors=0;const cs=S.n?COLORS:[S.want,COLORS.find(c=>c!==S.want)];S.b=[...cs].sort(()=>Math.random()-.5).map((c,i)=>({c,x:S.n?LANES[i]:330+i*420,y:1750+i*90,hy:1350+(i%2)*220,shake:0}));say('find_'+S.want);},
 down(p){if(S.wait||winT||t<S.lock)return;const b=S.b.find(b=>Math.abs(p.x-b.x)<150&&Math.abs(p.y-b.y)<180);if(!b){if(p.y<1100)say('find_'+S.want,true);return;}
  if(b.c===S.want){praise(true);S.b.splice(S.b.indexOf(b),1);burst(b.x,b.y,30,{azul:['#1565c0','#90caf9'],vermelho:['#c62828','#ff8a80'],amarelo:['#f9a825','#fff59d']}[b.c],900);pop(1100);S.joy=t+1.6;say('is_'+b.c);if(S.lv!==2||!S.b.some(q=>q.c===S.want)){S.n++;S.wait=t+3;}}
  else{S.errors++;S.lock=t+1.5;b.shake=t+.8;S.oops=t+2.2;say('is_'+b.c,true);say('find_'+S.want);}},
 move(){},up(){},
 draw(){shadow(540,1010,210);cap(540,750,S.joy>t?'happy':S.oops>t?'oops':'idle',500);
  card(540,330,240,250);balloon(540,305,S.want,.62);
  for(const b of S.b){b.y+=(b.hy-b.y)*Math.min(1,dt*2.5);const x=b.x+(b.shake>t?Math.sin(t*12)*12:Math.sin(t*1.4+b.x)*5),y=b.y+Math.sin(t*2+b.x)*8;
   if(S.errors>=1&&b.c===S.want)oval(x,y,170,190,'rgba(255,255,255,.55)');balloon(x,y,b.c,1.15);}
  if(S.oops>t)nope(880,700,S.wrong);
  if(S.wait&&t>S.wait){S.wait=0;if(S.n>=(S.lv===2?3:6))win();else balao.round();}}};
/* bichos: achar o que a voz pede */
const BICHOS=['vaca','sapo','pato','porco'],BP=[[250,1400],[830,1440],[540,1900]],BW={vaca:390,sapo:390,pato:380,porco:390},AT=[[150,830],[930,830],[150,1080],[930,1080]];
const bicho={
 init(){S.n=0;S.order=[...BICHOS].sort(()=>Math.random()-.5);S.friends=[];bicho.round();},
 pede(now){say((S.lv===2?'som_':'find_')+S.want,now);},
 round(){S.want=S.order[S.n];S.errors=0;const o=BICHOS.filter(k=>k!==S.want).sort(()=>Math.random()-.5).sort((a,b)=>S.friends.some(f=>f.k===a)-S.friends.some(f=>f.k===b)),ks=[S.want,...o.slice(0,S.n||S.lv===2?2:1)],pos=[...BP].sort(()=>Math.random()-.5);
  S.b=[...ks].sort(()=>Math.random()-.5).map((k,i)=>({k,x:S.n||S.lv===2?pos[i][0]:290+i*500,y:S.n||S.lv===2?pos[i][1]:1550,shake:0,jump:0}));if(S.lv===2&&!S.n)say('quem');bicho.pede();},
 down(p){if(S.wait||winT||t<S.lock)return;const b=S.b.find(b=>Math.abs(p.x-b.x)<200&&Math.abs(p.y-b.y)<200);if(!b){const f=S.friends.find(f=>dist(p,f)<150);if(f){f.hop=t;say('som_'+f.k,true);bicho.pede();}else if(p.y<1100)bicho.pede(true);return;}
  if(b.k===S.want){b.jump=t;S.wait=t+3.4;S.joy=t+2.5;S.oops=0;S.n++;burst(b.x,b.y,30,CONF,900);say('som_'+b.k,true);say('is_'+b.k);if(S.n%2===0)praise();}
  else{S.errors++;S.lock=t+1.5;b.shake=t+.8;S.oops=t+2.2;S.wrong=b.k;say('som_'+b.k,true);say('is_'+b.k);bicho.pede();}},
 move(){},up(){},
 draw(){shadow(540,1010,210);cap(540,750,S.joy>t?'happy':S.oops>t?'oops':'idle',500);
  if(S.lv===2){card(540,330,240,230);g.fillStyle='#c62828';g.font='bold 170px ui-rounded,system-ui,sans-serif';g.fillText('?',495,390);}
  for(const f of S.friends){if(S.b.some(b=>b.k===f.k))continue;const e=Math.min(1,(t-f.t0)/.8),x=f.from.x+(f.x-f.from.x)*e,y=f.from.y+(f.y-f.from.y)*e-Math.sin(e*3.14)*200-(winT||t-f.hop<.8?Math.abs(Math.sin(t*9))*45:0);spr(f.k,x,y,BW[f.k]*(1-.4*e));}
  for(const b of S.b){if(b.gone)continue;const jt=t-b.jump,j=b.jump&&jt<2?Math.abs(Math.sin(jt*6))*120*(1-jt/2):0,x=b.x+(b.shake>t?Math.sin(t*12)*12:0);
   shadow(b.x,b.y+170,140);if(S.errors>=1&&b.k===S.want)oval(x,b.y,210,210,'rgba(255,238,88,.55)');spr(b.k,x,b.y-j,BW[b.k]);}
  if(S.oops>t)nope(880,700,S.wrong);
  if(S.wait&&t>S.wait){S.wait=0;const b=S.b.find(b=>b.k===S.want),a=AT[S.friends.length];S.friends.push({k:S.want,x:a[0],y:a[1],from:{x:b.x,y:b.y},t0:t,hop:-9});b.gone=true;if(S.n>=4){S.b=[];win();}else bicho.round();}}};
/* memoria: achar os pares */
let memoUsed=[],sombraOut='';
const memo={
 init(){const ks=S.lv===2?BICHOS.filter(k=>!memoUsed.includes(k)):[...BICHOS].sort(()=>Math.random()-.5).slice(0,2),pos=[[300,1350],[780,1350],[300,1820],[780,1820]];memoUsed=ks;
  S.c=[...ks,...ks].sort(()=>Math.random()-.5).map((k,i)=>({k,x:pos[i][0],y:pos[i][1],up:false,done:false,f:0}));S.open=[];S.back=0;say('pares');},
 down(p){if(S.back||winT)return;const c=S.c.find(c=>!c.up&&dist(p,c)<200);if(!c)return;c.up=true;S.open.push(c);pop(700);
  if(S.open.length<2){say('som_'+c.k,true);return;}const[a,b]=S.open;
  if(a.k===b.k){a.done=b.done=true;S.open=[];burst(b.x,b.y,30,CONF,900);say('is_'+b.k,true);praise();if(S.c.every(q=>q.done))win();}else{say('som_'+c.k,true);S.back=t+1.6;}},
 move(){},up(){},
 draw(){shadow(540,880,190);cap(540,650,winT?'happy':'idle',420);
  for(const c of S.c){c.f+=((c.up?1:0)-c.f)*Math.min(1,dt*12);const w=Math.max(.05,Math.abs(c.f*2-1));g.save();g.translate(c.x,c.y);g.scale(w,1);shadow(0,190,150);
   spr('placa',0,0,400);if(c.f>.5)spr(c.k,0,0,250);else{g.fillStyle='#c62828';g.font='bold 160px ui-rounded,system-ui,sans-serif';g.fillText('?',-46,55);}g.restore();}
  if(S.back&&t>S.back){S.back=0;for(const c of S.open)c.up=false;S.open=[];}}};
/* sombras: cada bicho na sua sombra */
const SIL={};function sil(k){if(!SIL[k]&&img[k].width){const c=document.createElement('canvas');c.width=img[k].width;c.height=img[k].height;const q=c.getContext('2d');q.drawImage(img[k],0,0);q.globalCompositeOperation='source-in';q.fillStyle='#3b2a20';q.fillRect(0,0,c.width,c.height);SIL[k]=c;}return SIL[k];}
const sombra={
 init(){const out=S.lv===2?[...BICHOS].filter(k=>k!==sombraOut)[Math.random()*3|0]:BICHOS[Math.random()*4|0],ks=BICHOS.filter(k=>k!==out).sort(()=>Math.random()-.5),n=ks.length;sombraOut=out;const at=i=>n===4?[300+(i%2)*480,760+Math.floor(i/2)*420]:[[300,850],[780,850],[540,1250]][i];
  const o=[...ks].sort(()=>Math.random()-.5),low=i=>n===4?[300+(i%2)*480,1700+Math.floor(i/2)*360]:[[230,1800],[850,1800],[540,2050]][i];
  S.sh=ks.map((k,i)=>({k,x:at(i)[0],y:at(i)[1]}));S.an=o.map((k,i)=>({k,x:low(i)[0],y:low(i)[1],hx:low(i)[0],hy:low(i)[1],in:null}));S.drag=null;say('find_'+S.an[0].k);},
 down(p){if(winT||t<S.lock)return;const a=S.an.find(a=>!a.in&&dist(p,a)<200);if(a){S.drag=a;say('som_'+a.k,true);}},
 move(p){if(S.drag)Object.assign(S.drag,p);},
 up(){const a=S.drag;S.drag=null;if(!a)return;const h=S.sh.find(h=>h.k===a.k&&dist(a,h)<380)||S.sh.find(h=>dist(a,h)<220);if(!h){a.rest=t+3;return;}
  if(h.k===a.k){a.in=h;pop(880);burst(h.x,h.y,30,CONF,900);say('is_'+a.k,true);praise();if(S.an.every(q=>q.in))win();}else{S.lock=t+1.5;say('is_'+a.k,true);}},
 draw(){for(const h of S.sh){const c=sil(h.k);if(!c)continue;spr('placa',h.x,h.y,400);g.globalAlpha=.5;const hh=270*c.height/c.width;g.drawImage(c,h.x-135,h.y-hh/2,270,hh);g.globalAlpha=1;}
  for(const a of S.an){if(a!==S.drag&&!(a.rest>t&&!a.in)){const q=a.in||{x:a.hx,y:a.hy};a.x+=(q.x-a.x)*.2;a.y+=(q.y-a.y)*.2;}if(!a.in)shadow(a.x,a.y+140,120);spr(a.k,a.x,a.y,a===S.drag?360:310);}}};
const SC={bicho,fruta,cesta,banho,balao,memo,sombra};
/* fase 2 de fruta e cesta tem regra propria */
for(const [id,um,dois] of [['fruta',fruta,feira],['cesta',cesta,separa]]){const v=()=>S.lv===2?dois:um;SC[id]={};for(const m of ['init','down','move','up','draw'])SC[id][m]=(...a)=>v()[m](...a);}
/* ajuda: repete o pedido e mostra o alvo com uma maozinha */
function target(){if(winT)return null;const two=S.lv===2;
 if(scene==='fruta')return two?S.list.find(f=>!f.done):S.list.find(f=>f.k===S.want);
 if(scene==='cesta')return two?S.apples.find(a=>!a.in):S.ok?null:S.apples.find(a=>!a.in&&a.k===S.fruit);
 if(scene==='banho')return S.step===0?banho.alvo():S.step===1?S.foam[0]:{x:540,y:950};
 if(scene==='memo')return S.c.find(c=>!c.up);
 if(scene==='sombra')return S.an.find(a=>!a.in);
 return S.b.find(b=>(b.k||b.c)===S.want);}
function ask(){const two=S.lv===2;
 if(scene==='fruta'){if(two){const q=S.list.find(q=>!q.done);if(q)say('find_'+q.k,true);}else if(S.list.length)say('find_'+S.want,true);}
 else if(scene==='cesta'){if(two){say('is_maca',true);say('is_banana');}else cesta.ask(true);}
 else if(scene==='banho')say(two?'som_porco':'bath',true);
 else if(scene==='memo')say('pares',true);else if(scene==='sombra')say('sombra',true);
 else if(scene==='bicho')bicho.pede(true);else say('find_'+S.want,true);}
function dest(q){if(scene==='fruta'&&S.lv===2)return S.amigo.find(a=>a.want===q.k);if(scene==='cesta')return S.lv===2?CESTAS[q.k]:BASKET;if(scene==='sombra')return S.sh.find(h=>h.k===q.k);return null;}
function help(){const q=target();if(!q||S.bite||S.wait||(S.drag&&(scene!=='banho'||t-lastMove<3)))return;
 if(t-S.idle>10&&(S.nags||0)<2){S.idle=t;S.nags=(S.nags||0)+1;S.help=S.nags>1||scene==='banho';ask();}
 if(S.help){const d=Math.sin(t*6)*22;g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=16;g.beginPath();g.arc(q.x,q.y,150+d,0,7);g.stroke();
  const to=S.help&&dest(q);if(to){const k=(t*.5)%1;g.globalAlpha=.45;if(scene==='sombra')spr(q.k,q.x+(to.x-q.x)*k,q.y+(to.y-q.y)*k,300);else fruit(q.k,q.x+(to.x-q.x)*k,q.y+(to.y-q.y)*k,1.3);g.globalAlpha=1;}}}
/* ---- painel ---- */
function icon(id,x,y){if(id==='memo'){spr('placa',x-45,y,120);spr('sapo',x+40,y+10,140);g.fillStyle='#c62828';g.font='bold 80px system-ui';g.fillText('?',x-68,y+28);}
 else if(id==='sombra'){const c=sil('pato');if(c)g.drawImage(c,x-100,y-80,130,130*c.height/c.width);spr('pato',x+35,y+10,150);}
 else if(id==='bicho'){spr('vaca',x-55,y-20,150);spr('pato',x+55,y-30,140);spr('sapo',x,y+70,140);}
 else if(id==='fruta'){fruit('maca',x-40,y-10,.62);banana(x+45,y+40,.55);}
 else if(id==='cesta'){spr('basket',x,y-35,170);for(let i=-1;i<2;i++)spr('apple',x+i*62,y+85,66);}
 else if(id==='banho'){spr('sponge',x-25,y+30,170);bubble(x+55,y-35,48);bubble(x+68,y+45,30);}
 else{balloon(x-48,y-10,'azul',.45);balloon(x+48,y-25,'vermelho',.45);balloon(x,y+15,'amarelo',.48);}}
function car(x,y,dir){g.save();g.translate(x,y);g.scale(dir,1);shadow(0,82,130);
 const i=img.caca_idle;if(i.width)g.drawImage(i,0,0,i.width,i.height*.58,-95,-125,160,160*i.height*.58/i.width);
 spr('carro',0,20,300);g.restore();}
let carPos={x:780,y:2160};
const JUNTOS={bicho:'Façam juntos o som de um bicho.',fruta:'No lanche, digam o nome de uma fruta.',cesta:'Contem juntos dois sapatos.',banho:'No banho, digam as partes do corpo.',balao:'Procurem em casa uma coisa azul.',memo:'Achem duas meias iguais.',sombra:'Brinquem de sombra com as mãos.'};
let junto='';
const nextPhase=()=>PHASES.find(p=>!stars[p.id]);
function mapDraw(){const all=!nextPhase();
 const R=[{x:720,y:2160},...PHASES.map(p=>({x:p.x,y:p.y+90}))];
 for(let i=1;i<R.length;i++){const A=R[i-1],B=R[i],n=Math.round(dist(A,B)/95);for(let j=0;j<n;j++){const k=j/n;spr('pedra',A.x+(B.x-A.x)*k,A.y+(B.y-A.y)*k,92,1,1,(j%3-1)*.25);}}
 for(const p of PHASES){const sug=nextPhase()===p,r=150+(sug?Math.sin(t*4)*8:0);shadow(p.x,p.y+105,100);if(sug)oval(p.x,p.y,r+14,r+14,'rgba(255,238,88,.8)');spr('placa',p.x,p.y,2*r);g.save();g.translate(p.x,p.y);g.scale(.82,.82);icon(p.id,0,0);g.restore();if(stars[p.id])star(p.x+120,p.y-105,56,'#ffca28');}
 if(drive){const k=Math.min(1,(t-drive.t0)/1.3),e=k*k*(3-2*k);carPos={x:drive.from.x+(drive.to.x-drive.from.x)*e,y:drive.from.y+(drive.to.y+150-drive.from.y)*e};if(k>=1){const id=drive.to.id;drive=null;if(id)go(id);}}
 car(carPos.x,carPos.y+(drive?Math.sin(t*25)*4:0),drive&&drive.to.x<drive.from.x?-1:1);
 if(all){for(let i=0;i<7;i++)star(150+i*130,300,52,'#ffca28');}}
/* ---- entrada e laco ---- */
let SCALE=1,OX=0,OY=0,pid=null;
const pt=e=>({x:(e.clientX-OX)/SCALE,y:(e.clientY-OY)/SCALE});
cv.addEventListener('pointerdown',e=>{audio();const p=pt(e);
 if(scene!=='banho'&&pid!==null&&S.drag&&t-lastMove<1.5&&!(dist(p,HOME)<130))return;lastMove=t;rings.push({x:p.x,y:p.y,t0:t});tone(520,.09,.04,0,'sine');
 if(scene==='fim'){if(dist(p,HOME)<130){stars={};startT=null;pid=null;go('start');}else if(dist(p,{x:540,y:1300})<330)hopT=t;return;}
 if(SC[scene]&&dist(p,{x:540,y:scene==='banho'?-999:700})<220)hopT=t;
 if(SC[scene]&&dist(p,HOME)<130){pid=null;pop(400);go('map');return;}
 if(pid!==null&&S.drag&&SC[scene])SC[scene].up();pid=e.pointerId;try{cv.setPointerCapture(pid);}catch(_){}
 if(scene==='start'){if(dist(p,{x:540,y:1500})<300){startT=t;go('map');}return;}
 if(scene==='map'){if(drive&&drive.to.id)return;const s=PHASES.find(s=>dist(p,s)<190);if(s){pop(500);drive={from:{...carPos},to:s,t0:t};}else{tone(392,.3,.1,0,'sine');drive={from:{...carPos},to:{x:p.x,y:p.y-150},t0:t};}return;}
 carinho(p);if(scene!=='banho'||noCorpo(p)){S.idle=t;S.help=false;}S.hint=false;if(!winT)SC[scene].down(p);});
cv.addEventListener('pointermove',e=>{if(pid===null&&scene==='banho'&&e.buttons)pid=e.pointerId;if(e.pointerId===pid&&SC[scene]&&!winT){lastMove=t;const p=pt(e);if(scene!=='banho'||noCorpo(p)){S.idle=t;S.help=false;}if(scene==='banho'&&S.drag)carinho(p,p.x-S.sp.x,p.y-S.sp.y);SC[scene].move(p);}});
function end(e){if(e.pointerId!==pid)return;pid=null;if(SC[scene]&&!winT)SC[scene].up();}
for(const n of ['touchend','pointerup','click'])addEventListener(n,audio,true);
for(const n of ['touchstart','touchmove','touchend','gesturestart'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(pid!==null)end({pointerId:pid});if(ac)ac.suspend();}else if(ac)ac.resume().catch(()=>{});});
cv.addEventListener('lostpointercapture',end);
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
function anima(){const c=viva();if(!c)return;c.voz=src&&!/^som_/.test(src.k)&&Math.sin(t*14)>-.2?.8:0;
 if(S.drag&&capAt&&S.drag.x!==undefined)c.olha(...c.local(S.drag.x,S.drag.y,capAt.x,capAt.pes,capAt.w));else if(scene==='banho'&&S.drag&&capAt)c.olha(...c.local(S.sp.x,S.sp.y,capAt.x,capAt.pes,capAt.w));else c.olha(null);
 c.passo(dt);}
function carinho(p,dx=0,dy=0){const c=VIVA;if(!c||!capAt||t-capAt.t>.2)return;const q=c.local(p.x,p.y,capAt.x,capAt.pes,capAt.w);if(q[0]<20||q[0]>470||q[1]<20||q[1]>700)return;c.toca(q[0],q[1],dx,dy);if(scene!=='banho')c.humor('ri',1);}
function draw(){const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio||1,2);
 if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d);}
 SCALE=Math.min(W/1080,H/2340);OX=(W-1080*SCALE)/2;OY=(H-2340*SCALE)/2;g.setTransform(d,0,0,d,0,0);
 const b=SC[scene]&&img.bg_calmo.width?img.bg_calmo:img.bg;if(b.width){const k=Math.max(W/b.width,H/b.height);g.drawImage(b,(W-b.width*k)/2,(H-b.height*k)/2,b.width*k,b.height*k);}
 g.translate(OX,OY);g.scale(SCALE,SCALE);
 if(scene==='start'){shadow(540,1100,230);cap(540,850,'idle');const q=1+Math.sin(t*3)*.06;spr('placa',540,1500,450*q);spr('play',565,1500,200*q);}
 else if(scene==='map')mapDraw();
 else if(scene==='fim'){g.fillStyle='rgba(18,26,70,.62)';g.fillRect(-2000,-2000,5000,7000);for(let i=0;i<14;i++)star((i*263)%1000+40,(i*431)%650+330,16+Math.sin(t*2+i)*5);shadow(540,1550,260);cap(540,1300,'happy',620);if(junto){card(540,1900,1020,230);g.fillStyle='#3b2a20';g.textAlign='center';g.font='bold 44px ui-rounded,system-ui,sans-serif';g.fillText('Agora juntos (para o adulto)',540,1865);g.font='46px ui-rounded,system-ui,sans-serif';g.fillText(junto,540,1945);g.textAlign='left';}spr('placa',HOME.x,HOME.y,210);spr('casa',HOME.x,HOME.y-4,140);}
 else{SC[scene].draw();if(!winT)help();
  spr('placa',HOME.x,HOME.y,210);spr('casa',HOME.x,HOME.y-4,140);
  if(winT){if(t>winT&&((!src&&!queue.length)||t>winT+4)){pid=null;if(S.lv===1)go(scene,2);else if(PHASES.every(p=>stars[p.id])||t-startT>600)go('fim');else go('map');}}}
 for(const q of rings){const k=(t-q.t0)/.3;if(k<1){g.strokeStyle='rgba(255,255,255,'+(.8*(1-k))+')';g.lineWidth=10;g.beginPath();g.arc(q.x,q.y,20+70*k,0,7);g.stroke();}}rings=rings.filter(q=>t-q.t0<.3);
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=1500*dt;p.life-=dt;g.globalAlpha=Math.max(0,Math.min(1,p.life));oval(p.x,p.y,p.r,p.r,p.c);}
 g.globalAlpha=1;parts=parts.filter(p=>p.life>0);}
let last=performance.now();
(function loop(now){dt=Math.min(.05,Math.max(0,((now||last)-last)/1000));t+=dt;last=now||last;pump();anima();draw();requestAnimationFrame(loop);})();
