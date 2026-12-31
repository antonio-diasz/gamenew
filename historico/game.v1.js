const cv=document.getElementById('c'),g=cv.getContext('2d'),note=document.getElementById('err');
onerror=m=>{note.hidden=false;note.textContent='Erro: '+m};
const HOME={x:130,y:180},CACA={x:540,y:850},BASKET={x:540,y:1350};
const SPOTS=[[180,1750],[420,1950],[660,1750],[900,1950],[540,2150]],IN=[[0,60],[-75,45],[75,45],[-38,95],[38,95]];
const img={};for(const k in ART){img[k]=new Image();img[k].src=ART[k];}
let ac,buf={},voiceSrc=null,queue=[];
function audio(){ if(ac){ac.resume();return;}
 ac=new (window.AudioContext||window.webkitAudioContext)();
 for(const k in VOICE){const b=atob(VOICE[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  ac.decodeAudioData(u.buffer,d=>buf[k]=d);}
 music();}
function note_(f,when,dur,vol,type){const o=ac.createOscillator(),a=ac.createGain();o.type=type||'triangle';o.frequency.value=f;
 a.gain.setValueAtTime(0,when);a.gain.linearRampToValueAtTime(vol,when+.02);a.gain.exponentialRampToValueAtTime(.001,when+dur);
 o.connect(a).connect(ac.destination);o.start(when);o.stop(when+dur+.05);}
let beat=0,nextT=0;
function music(){const M=[523,659,784,659,587,698,880,698,523,659,784,1047,988,784,659,587],B=[131,175,131,196];
 nextT=ac.currentTime+.1;setInterval(()=>{while(nextT<ac.currentTime+.3){const v=voiceSrc?.4:1;
  note_(M[beat%16],nextT,.3,.035*v);if(beat%4===0)note_(B[(beat/4)%4],nextT,.9,.07*v,'sine');beat++;nextT+=.32;}},100);}
const pop=(f=600)=>{if(ac){note_(f,ac.currentTime,.15,.2,'sine');note_(f*1.5,ac.currentTime+.07,.18,.15,'sine');}};
function say(k,now){if(now){queue=[];if(voiceSrc){voiceSrc.onended=null;voiceSrc.stop();voiceSrc=null;}}queue.push(k);}
function pump(){if(voiceSrc||!queue.length||!ac||!buf[queue[0]])return;const s=ac.createBufferSource();s.buffer=buf[queue.shift()];
 s.connect(ac.destination);s.onended=()=>voiceSrc=null;s.start();voiceSrc=s;}
let menu=true,wanted=1,streak=0,apples=[],drag=-1,mood='idle',moodT=0,parts=[],t=0,nextRound=0;
function newRound(){menu=false;mood='idle';nextRound=0;apples=SPOTS.map(([x,y])=>({x,y,hx:x,hy:y,in:false}));say('ask_'+wanted);}
const count=()=>apples.filter(a=>a.in).length;
function burst(x,y,n,colors,up=700){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*700,vy:-Math.random()*up,life:1.2,r:8+Math.random()*14,c:colors[i%colors.length]});}
function deliver(){const n=count();
 if(n===wanted){mood='happy';streak++;say('yes',true);burst(540,800,60,['#ffd54f','#ef5350','#42a5f5','#66bb6a','#ab47bc'],1300);
  [523,659,784,1047].forEach((f,i)=>ac&&note_(f,ac.currentTime+i*.12,.4,.18));
  if(streak>=2&&wanted<3){wanted++;streak=0;}nextRound=t+3;return;}
 mood='oops';moodT=t+2;streak=0;
 if(n<wanted)say('more_'+wanted,true);
 else{let extra=n-wanted;for(const a of apples)if(extra&&a.in){a.in=false;extra--;}say('too_many',true);}}
let S=1,OX=0,OY=0;
const pt=e=>({x:(e.clientX-OX)/S,y:(e.clientY-OY)/S});
const near=(p,q,r)=>Math.hypot(p.x-q.x,p.y-q.y)<r;
cv.addEventListener('pointerdown',e=>{if(drag>=0)return;audio();cv.setPointerCapture(e.pointerId);const p=pt(e);
 if(near(p,HOME,120)){menu=true;drag=-1;queue=[];if(voiceSrc){voiceSrc.stop();voiceSrc=null;}pop(400);return;}
 if(menu){if(near(p,{x:540,y:1300},300))newRound();return;}
 if(mood==='happy')return;
 for(let i=0;i<apples.length;i++)if(near(p,apples[i],130)){drag=i;apples[i].id=e.pointerId;pop(700);return;}
 if(near(p,CACA,270)){deliver();return;}
 pop(500+Math.random()*500);
 if(p.y<700)burst(p.x,p.y,14,['#7cb342','#aed581','#fff59d']);
 else burst(p.x,p.y,10,['#fff','#f48fb1','#fff176'],400);});
cv.addEventListener('pointermove',e=>{const a=apples[drag];if(a&&a.id===e.pointerId)Object.assign(a,pt(e));});
function up(e){const a=apples[drag];if(!a||a.id!==e.pointerId)return;drag=-1;
 const was=a.in;a.in=near(a,BASKET,270);
 if(a.in){pop(880);burst(BASKET.x,BASKET.y,16,['#ffee58','#fff'],500);if(!was)say('count_'+count(),true);}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function spr(k,x,y,w,sx=1,sy=1,rot=0){const i=img[k];if(!i.width)return;const h=w*i.height/i.width;
 g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,sy);g.drawImage(i,-w/2,-h/2,w,h);g.restore();}
function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();}
function butterfly(i){const x=540+Math.sin(t*.37+i*2.4)*470,y=420+i*130+Math.sin(t*1.3+i)*90,f=Math.abs(Math.sin(t*14+i));
 const c=['#ff8a65','#ba68c8','#4fc3f7'][i];oval(x-18*f,y,22*f+3,28,c);oval(x+18*f,y,22*f+3,28,c);oval(x,y,5,24,'#4e342e');}
function draw(){const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio||1,2);
 if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d);}
 S=Math.min(W/1080,H/2340);OX=(W-1080*S)/2;OY=(H-2340*S)/2;
 g.setTransform(d,0,0,d,0,0);const b=img.bg;
 if(b.width){const k=Math.max(W/b.width,H/b.height);g.drawImage(b,(W-b.width*k)/2,(H-b.height*k)/2,b.width*k,b.height*k);}
 g.translate(OX,OY);g.scale(S,S);
 for(let i=0;i<9;i++){const x=(i*197+t*22)%1080,y=250+(i*137)%900+Math.sin(t+i)*30;oval(x,y,6,6,'rgba(255,255,220,.8)');}
 oval(HOME.x,HOME.y,95,95,'#fff8e7');g.fillStyle='#e0533d';g.beginPath();g.moveTo(68,178);g.lineTo(130,118);g.lineTo(192,178);g.fill();
 g.fillStyle='#f2a43c';g.fillRect(88,176,84,58);g.fillStyle='#7a4a2a';g.fillRect(117,198,26,36);
 for(let i=0;i<3;i++)butterfly(i);
 const br=Math.sin(t*2.2);
 if(menu){oval(540,1080,220,66,'rgba(0,0,0,.22)');spr('caca_idle',CACA.x,CACA.y,560,1-br*.012,1+br*.022);
  const q=1+Math.sin(t*3)*.06;oval(540,1500,220*q,220*q,'#fff8e7');g.fillStyle='#43a047';g.beginPath();g.moveTo(480,1390);g.lineTo(660,1500);g.lineTo(480,1610);g.fill();}
 else{const happy=mood==='happy';oval(540,1160,240,72,'rgba(0,0,0,.22)');
  spr('caca_'+mood,CACA.x,CACA.y-(happy?Math.abs(Math.sin(t*7))*100:0),happy?640:560,1-br*.012,1+br*.022,mood==='oops'?Math.sin(t*9)*.05:Math.sin(t*.9)*.015);
  const bw=130*wanted+190,bx=540-bw/2;g.fillStyle='#fff8e7';g.beginPath();g.roundRect(bx,330,bw,180,90);g.fill();
  for(let i=0;i<wanted;i++)spr('apple',bx+100+i*130,420,120);
  g.fillStyle='#c62828';g.font='bold 150px ui-rounded,system-ui,sans-serif';g.fillText(wanted,bx+bw-125,472);
  oval(540,1540,210,63,'rgba(0,0,0,.22)');spr('basket',BASKET.x,BASKET.y,460);
  apples.forEach((a,i)=>{if(i!==drag){const tx=a.in?BASKET.x+IN[apples.filter((q,j)=>q.in&&j<i).length][0]:a.hx,ty=a.in?BASKET.y+IN[apples.filter((q,j)=>q.in&&j<i).length][1]:a.hy;
     a.x+=(tx-a.x)*.18;a.y+=(ty-a.y)*.18;}
   if(!a.in)oval(a.x,a.y+105,85,25,'rgba(0,0,0,.22)');
   const s=i===drag?1.25:1+(a.in?0:Math.max(0,Math.sin(t*2.5-i))*.07);spr('apple',a.x,a.y,220,s,s,Math.sin(t*2+i)*.07);});
  if(mood==='oops'&&t>moodT)mood='idle';
  if(nextRound&&t>nextRound)newRound();}
 for(const p of parts){p.x+=p.vx/60;p.y+=p.vy/60;p.vy+=25;p.life-=1/60;g.globalAlpha=Math.max(0,Math.min(1,p.life));oval(p.x,p.y,p.r,p.r,p.c);}
 g.globalAlpha=1;parts=parts.filter(p=>p.life>0);}
let last=performance.now();
(function loop(now){t+=Math.min(.05,((now||last)-last)/1000);last=now||last;pump();draw();requestAnimationFrame(loop);})();
