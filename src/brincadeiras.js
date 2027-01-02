/* Brincadeiras das fases 11 a 50. Cada mapa tem as suas: fazenda (cesto, toca, horta, copos), lago (pesca, pulo, vidro, patinhos),
   praia (bolhas, cava, sorvete, barco, bola, castelo), noite (lanterna, liga, musica, embala, luzes).
   Regras: sem tempo limite, nada se perde, o toque simples tambem resolve, e a mao (dica) mostra o gesto.
   Carrega antes de game.js: aqui so ha definicoes; os ajudantes (spr, fit, tone, prox...) existem quando a fase abre. */
const salto=(i=0)=>winT?Math.abs(Math.sin(t*6+i))*30:0;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const suave=k=>{k=lim(k,0,1);return k*k*(3-2*k);};
/* pinta uma faixa do ecra inteiro, tambem nos lados do iPad */
function faixa(y0,y1,a,b){const q=g.createLinearGradient(0,Math.max(y0,-100),0,Math.min(y1,2400));q.addColorStop(0,a);q.addColorStop(1,b||a);g.fillStyle=q;g.fillRect(-3000,y0,7000,y1-y0);}
function cacaPe(x,pes,w,pose){shadow(x,pes,w*.4);cap(x,pes-w*.71,pose||(winT||S.joy>t?'happy':'idle'),w);}
/* balao de pensamento: so aparece quando e preciso escolher */
function pensa(x,y,k,tx,ty,s=150){for(const[u,r]of[[.45,20],[.72,13]])oval(mix(x,tx,u),mix(y,ty,u),r,r*.9,'#fff8e7');y+=chama(k+(S.i||0));caixa(x,y,s+70,s+60,80);fit(k,x,y,s);}
/* salto de um sitio para outro: o={x0,y0,x1,y1,alto}, k de 0 a 1 */
function arco(o,k){const u=suave(k);return{x:mix(o.x0,o.x1,u),y:mix(o.y0,o.y1,u)-Math.sin(u*3.14)*(o.alto||160)};}
/* o cartao (ou o modelo) da um pulinho quando o pedido muda: chama o olho sem apontar a resposta */
const chama=(id='')=>{id=S.n+'/'+id;if(S.cid!==id){S.cid=id;S.ct=t+.5;}const e=t-S.ct;return e>0&&e<1?-Math.abs(Math.sin(e*6.28))*34:0;};
/* contagem falada no instante em que a peca entra no lugar (d = tempo do voo) */
const conta=(n,d=0)=>{if(d)(S.cnt=S.cnt||[]).push({n,t:t+d});else say('count_'+n,true);};
function contaVoo(){for(const c of S.cnt||[])if(t>=c.t){c.ok=1;say('count_'+c.n,true);}if(S.cnt)S.cnt=S.cnt.filter(c=>!c.ok);}
/* ---- quanto falta: lugares vazios no alto que se enchem a cada acerto. So nas fases em que a cena nao mostra ----
   [quantos lugares, o que entra no lugar i, tempo do voo ate la] */
const naOrdem=i=>S.ordem[i],achado=i=>{const k=S.it.filter(o=>o.ok).sort((a,b)=>a.ok-b.ok)[i].k;return k==='caca'?boneco()||'caca_idle':k;};
const LUGARES={bicho:[()=>F.r,naOrdem],dar:[()=>F.r,naOrdem],sombra:[()=>F.r.length,i=>F.r[i][0]],balao:[()=>F.r,i=>'balao_'+S.ordem[i]],tam:[()=>F.r.length,i=>F.r[i][0]],intruso:[()=>F.r.length,i=>F.r[i][1]],
 memo:[()=>S.c.length/2,i=>S.c.filter(c=>c.done).sort((a,b)=>a.ok-b.ok)[i*2].k],quant:[()=>F.r,i=>F.k[i%F.k.length]],toca:[()=>F.r,naOrdem,.9],copos:[()=>F.troca.length,naOrdem],pesca:[()=>F.r,i=>S.quer[i],.8],
 vidro:[()=>F.r,naOrdem],bolhas:[()=>5,i=>S.fu[i].k],sorvete:[()=>F.n.length,naOrdem],bola:[()=>F.r,()=>'bola'],lanterna:[()=>3,achado],embala:[()=>F.r,i=>S.ordem[i]+'_dorme']};
const lugar=(i,n)=>({x:1005-(n-1-i)*90,y:170});
function lugares(){const L=LUGARES[F.g];if(!L)return;const n=L[0](),q=F.g==='memo'?S.c.filter(c=>c.done).length/2:S.n,V=S.lug=S.lug||[];while(V.length<Math.min(q,n))V.push({k:L[1](V.length),t:t+(L[2]||0)});
 g.fillStyle='rgba(255,248,231,.88)';g.beginPath();g.roundRect(1005-(n-1)*90-50,120,(n-1)*90+100,100,50);g.fill();
 for(let i=0;i<n;i++){const{x,y}=lugar(i,n),e=V[i]?t-V[i].t:-1;if(e>=0)fit(V[i].k,x,y,74*(1+Math.max(0,1-e/.5)*.6),0,1);else{oval(x,y,35,35,'rgba(150,105,60,.2)');g.strokeStyle='rgba(150,105,60,.6)';g.lineWidth=5;g.setLineDash([13,10]);g.beginPath();g.arc(x,y,35,0,7);g.stroke();g.setLineDash([]);}}}
/* gota que se enche de baixo para cima: quanta agua a planta ja bebeu */
function gota(x,y,s,k){const c=()=>{g.beginPath();g.moveTo(x,y-s);g.bezierCurveTo(x+s*.25,y-s*.45,x+s*.68,y-s*.1,x+s*.68,y+s*.3);g.arc(x,y+s*.3,s*.68,0,3.1416);g.bezierCurveTo(x-s*.68,y-s*.1,x-s*.25,y-s*.45,x,y-s);g.closePath();};
 c();g.fillStyle='rgba(255,255,255,.75)';g.fill();g.save();c();g.clip();g.fillStyle='#3fa9ea';g.fillRect(x-s,y+s-s*2*k,s*2,s*2*k+4);g.restore();c();g.strokeStyle='#1f7fc0';g.lineWidth=8;g.stroke();}
const nota=i=>[392,440,523,587,659,784][i%6];
function certo(x,y,i){burst(x,y,6,CONF);pop(nota(i));S.joy=t+1.4;}
const nega=()=>{S.err++;tone(294,.22,.07,0,'sine');};
function ondas(y0,n,c='rgba(255,255,255,.35)'){g.strokeStyle=c;g.lineWidth=9;g.lineCap='round';for(let i=0;i<n;i++){const x=((i*397)%1000)+40+Math.sin(t*.7+i)*26,y=y0+(i*263)%Math.max(1,2240-y0);g.beginPath();g.moveTo(x-46,y);g.quadraticCurveTo(x-23,y-20,x,y);g.quadraticCurveTo(x+23,y+20,x+46,y);g.stroke();}g.lineCap='butt';}
function agua(y0){faixa(y0,5000,'#6fc6ec','#2f8fc4');faixa(y0-20,y0+12,'#c9a86a');ondas(y0+80,12);}
/* arrastar sem pegar em nada: o dedo so aponta */
const aponta=p=>{S.drag={x:p.x,y:p.y};},segue=p=>{if(!S.drag)return false;S.drag.x=p.x;S.drag.y=p.y;return true;},larga=()=>{S.drag=null;};

/* ---- raspar: uma mascara guarda por onde o dedo passou (vidro e areia) ---- */
const raspa={
 nova(x,y,w,h){const c=document.createElement('canvas'),f=document.createElement('canvas');c.width=f.width=w/2;c.height=f.height=h/2;const pts=[];for(let a=35;a<w;a+=70)for(let b=35;b<h;b+=70)pts.push({x:x-w/2+a,y:y-h/2+b,v:0});return{c,f,x,y,w,h,pts,muda:1};},
 passa(R,p,r=130){R.muda=1;const q=R.c.getContext('2d'),a=(p.x-R.x+R.w/2)/2,b=(p.y-R.y+R.h/2)/2,z=q.createRadialGradient(a,b,r*.3,a,b,r/2);z.addColorStop(0,'#fff');z.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=z;q.beginPath();q.arc(a,b,r/2,0,7);q.fill();for(const o of R.pts)if(dist(o,p)<r*.85)o.v=1;},
 limpo(R,c,r){const L=c?R.pts.filter(o=>dist(o,c)<r):R.pts;return L.reduce((a,o)=>a+o.v,0)/Math.max(1,L.length);},
 falta(R,c){let m=null,d=1e9;for(const o of R.pts){const q=dist(o,c);if(!o.v&&q<d){d=q;m=o;}}return m;},
 /* pinta() desenha em metade do tamanho, so quando o dedo mudou alguma coisa; modo diz se fica o raspado (destination-in) ou o resto (destination-out) */
 desenha(R,modo,pinta){if(R.muda){R.muda=0;const q=R.f.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,R.f.width,R.f.height);pinta(q);q.globalCompositeOperation=modo;q.drawImage(R.c,0,0);}g.drawImage(R.f,R.x-R.w/2,R.y-R.h/2,R.w,R.h);},
 linha(R,a,p,r){a=a||p;const n=Math.max(1,Math.ceil(dist(a,p)/50));for(let i=1;i<=n;i++)raspa.passa(R,{x:mix(a.x,p.x,i/n),y:mix(a.y,p.y,i/n)},r);}};

/* o erro vê-se, com ou sem som: um xis na peça errada durante 2 s, e o cartão do pedido salta */
let MARCAS=[];
function marca_(o,s=o.s||260){MARCAS=MARCAS.filter(m=>m.o!==o);MARCAS.push({o,s:Math.max(s,150),t});S.cid=null;}
function marcas(){MARCAS=MARCAS.filter(m=>t-m.t<2&&!m.o.ok&&!m.o.em);for(const m of MARCAS)xis(lim(m.o.x+m.s*.36,60,1020),m.o.y-m.s*.36,46,lim(Math.min((t-m.t)*6,(2-t+m.t)*3),0,1));}

/* ======== FAZENDA ======== */
/* fruta que cai da arvore: o cesto segue o dedo; no chao ela fica e ainda vale */
const CHAO=2110,GALHO=[[540,560],[200,540],[880,560],[370,610],[710,615]];
const cesto={
 init(){S.n=0;S.k=F.fruta;S.x=S.ax=540;S.fr=GALHO.map(([x,y],i)=>({x,y,hx:x,hy:y,k:F.dois&&i%2?F.outraf:S.k,e:'galho',t0:t-1}));S.prox=t+.9;S.vez=0;S.den=[];S.mao=0;},
 cai(f){f.e='cai';f.t0=t;pop(560);},
 junta(f){f.e='voa';f.t0=t;f.x0=f.x;f.y0=f.y;},
 volta(f){f.e='galho';f.x=f.hx;f.y=f.hy;f.t0=t;f.nao=0;if(F.dois)f.k=S.fr.filter(q=>q!==f&&q.k===S.k).length<3?S.k:F.outraf;},
 down(p){if(!S.mao){S.mao=1;S.prox=t+1.5;}S.ax=p.x;aponta(p);const f=perto(S.fr,p,190,f=>f.e!=='voa'&&f.e!=='rola');
  if(!f)return;if(f.e==='galho'){if(S.fr.filter(f=>f.e==='cai').length<2)cesto.cai(f);}else if(f.k===S.k)cesto.junta(f);else{f.nao=t+.6,marca_(f);nega();}},
 move(p){if(segue(p))S.ax=p.x;},up:larga,
 dica(){const c=S.fr.find(f=>f.e==='chao');if(c)return{de:c};const q=S.fr.find(f=>f.e==='cai'&&f.k===S.k);if(q)return Math.abs(q.x-S.x)<110?null:{de:{x:S.x,y:1900},para:{x:q.x,y:1900}};if(S.fr.some(f=>f.e!=='galho'&&f.e!=='rola'))return null;const a=S.fr.find(f=>f.e==='galho'&&f.k===S.k);return a&&{de:a,mostra:(x,y,k)=>{const u=suave(k*1.6-.4);if(u>0)fit(a.k,mix(a.x,S.x,u),mix(a.y,1850,u),150);}};},
 draw(){S.ax=lim(S.ax,190,890);S.x+=(S.ax-S.x)*f_(10);const ativo=!winT&&S.n<F.n;
  /* nada cai antes do primeiro toque, nem por cima do cesto: quem apanha e a crianca */
  if(ativo&&S.mao&&t>S.prox&&!S.fr.some(f=>f.e!=='galho')){const L=S.fr.filter(f=>t-f.t0>.5&&Math.abs(f.hx-S.x)>235),c=L.filter(f=>(f.k===S.k)===(!F.dois||S.vez%3!==1)),f=S.vez?c[Math.random()*c.length|0]||L[0]:L[0];if(f){S.vez++;cesto.cai(f);}}
  if(OX>5)for(const d of[-1380,1380])spr('copa',540+d,190,1500);spr('copa',540,190,1500);
  for(const f of S.fr){const e=t-f.t0;
   if(f.e==='cai'){if(e<.6)f.x=f.hx+Math.sin(t*24)*7;else{f.y+=280*dt;f.x=f.hx+Math.sin((e-.6)*2)*30;
     if(ativo&&f.y>1740&&f.y<1900&&Math.abs(f.x-S.x)<200){if(f.k===S.k)cesto.junta(f);else{f.e='rola';f.t0=t;f.lado=f.x<S.x?-1:1;marca_(f,200);S.nao=t+.6;nega();}}
     else if(f.y>CHAO){f.y=CHAO;f.e=f.k===S.k?'chao':'rola';f.lado=f.x<540?-1:1;f.t0=t;tone(330,.12,.06,0,'sine');}}}
   else if(f.e==='chao'){if(ativo&&Math.abs(f.x-S.x)<130)cesto.junta(f);}
   else if(f.e==='rola'){f.x+=f.lado*210*dt;f.y=Math.min(CHAO,f.y+420*dt);if(e>1.8)cesto.volta(f);}
   else if(f.e==='voa'){const q=arco({x0:f.x0,y0:f.y0,x1:S.x,y1:1820},e/.4);f.x=q.x;f.y=q.y;if(e>.4){if(ativo){S.n++;S.den.push(f.k);say('count_'+S.n,true);certo(S.x,1800,S.n);if(S.n>=F.n)prox(.9,win);}cesto.volta(f);S.prox=t+.9;}}}
  const x=S.x+(S.nao>t?Math.sin(t*26)*9:0);cacaPe(x,2090,400);
  for(const f of S.fr)if(f.e==='galho'){const k=suave((t-f.t0)/.6);g.strokeStyle='#6b4a2a';g.lineWidth=8;g.beginPath();g.moveTo(f.x,f.y-130);g.lineTo(f.x,f.y-60*k);g.stroke();fit(f.k,f.x,f.y,165*k,Math.sin(t*1.3+f.hx)*.06);}
  spr('basket',x,1900,430);/* lugares vazios no cesto: cada fruta ocupa o seu */for(let i=F.n-1;i>=S.den.length;i--){const a=x+[0,-85,85,-42,42][i%5],b=1866-(i>2?62:0);oval(a,b,56,56,'rgba(255,248,231,.9)');sombraDe(S.k,a,b,92,.3);}S.den.forEach((k,i)=>fit(k,x+[0,-85,85,-42,42][i%5],1900-(i>2?62:0)-34,140));
  for(const f of S.fr)if(f.e==='voa')fit(f.k,f.x,f.y,150);cestaFrente(x,1900,430);
  for(const f of S.fr)if(f.e!=='galho'&&f.e!=='voa'){const y=f.e==='chao'?f.y-Math.abs(Math.sin(t*3))*12:f.y;if(f.e!=='cai')shadow(f.x,f.y+72,60);g.globalAlpha=f.e==='rola'?lim(1.8-(t-f.t0),0,1):1;fit(f.k,f.x+(f.nao>t?Math.sin(t*24)*9:0),y,165,f.e==='rola'?(t-f.t0)*3*f.lado:0);g.globalAlpha=1;}
  if(F.dois){g.strokeStyle='#6b4a2a';g.lineWidth=10;g.beginPath();g.moveTo(900,-50);g.lineTo(900,90);g.stroke();const h=chama();spr('placa',900,215+h,290);fit(S.k,900,212+h,165);}}};

/* tocas: o bicho espreita e fica ate ser tocado */
const TOCAS=[[300,1330],[780,1610],[300,1940]],TW=560;
function tocaBicho(x,y,k,h,s){const cy=y-TW*.6*.19,rx=TW*.2,ry=TW*.085;spr('toca',x,y,TW);if(h<=.02)return;g.save();g.beginPath();g.rect(x-400,cy-900,800,900);g.ellipse(x,cy,rx,ry,0,0,3.15);g.clip();const alt=pe(k,s);fit(k,x,cy+ry*.55-alt+(1-h)*alt*2.1,s);g.restore();}
const toca={
 init(){S.n=0;S.ordem=sorteia(F.bichos).slice(0,F.r);S.am=[];S.b=[];S.rodada=toca.rodada;toca.rodada();},
 rodada(){S.err=0;S.want=S.ordem[S.n];const P=sorteia([0,1,2]);if(F.escolhe){const o=sorteia(F.bichos.filter(k=>k!==S.want)).slice(0,2);S.b=[S.want,...o].map((k,i)=>({k,p:P[i],t0:t+i*.25}));}else{const p=P.find(p=>p!==S.ant);S.ant=p;S.b=[{k:S.want,p,t0:t+.3}];}pop(480);},
 alvo:b=>({x:TOCAS[b.p][0],y:TOCAS[b.p][1]-190}),
 down(p){const b=perto(S.b.map(b=>({b,...toca.alvo(b)})),p,250);if(!b){tone(392,.12,.05,0,'sine');return;}const q=b.b;
  if(q.k!==S.want){q.nao=t+.6,marca_(b,330);S.err++;tone(tomDe(q.k),.3,.1,0,'sine');return;}
  S.am.push({k:q.k,t0:t,x0:b.x,y0:b.y,x1:lugar(S.n,F.r).x,y1:170,alto:120});S.b=S.b.filter(b=>b!==q);for(const o of S.b)o.sai=t;S.n++;conta(S.n,.9);certo(b.x,b.y,S.n);if(S.n>=F.r)prox(1,win);else prox(1.1,S.rodada);},
 dica(){const b=S.b.find(b=>b.k===S.want&&t-b.t0>.5);return b&&{de:toca.alvo(b)};},
 draw(){cacaPe(880,1275,270);if(F.escolhe&&!winT)pensa(880,690,S.want,880,900);
  for(const[i,[x,y]]of TOCAS.entries()){const b=S.b.find(b=>b.p===i);if(!b){tocaBicho(x,y,'',0);continue;}const e=t-b.t0;let h=b.sai?1-suave((t-b.sai)/.5):e<.9?suave(e/.4)*.4:.4+.6*suave((e-.9)/.5);if(h>=1)h-=Math.abs(Math.sin(t*2.2+i))*.07;if(S.err>1&&b.k===S.want)brilho(x,y-190,210);tocaBicho(x+(b.nao>t?Math.sin(t*22)*9:0),y,b.k,h,330);}
  S.am.forEach((a,i)=>{const k=(t-a.t0)/.9,q=arco(a,k),x=200+i*225;if(k<1)fit(a.k,q.x,q.y,mix(330,74,suave(k)));else if(winT){shadow(x,2273,66);fit(a.k,x,2185-salto(i),185);}});}};

/* horta: semear, regar e (na segunda) colher */
const COVA=[200,540,880],CY=1900;
/* saquinho de sementes: o desenho na frente mostra o que vai nascer */
function saquinho(x,y,k,rot){g.save();g.translate(x,y);g.rotate(rot);g.lineJoin='round';g.beginPath();g.moveTo(-42,-62);g.quadraticCurveTo(-112,20,-84,92);g.quadraticCurveTo(0,122,84,92);g.quadraticCurveTo(112,20,42,-62);g.closePath();g.fillStyle=clay(0,20,120,'#f6d9a6','#c8934f');g.fill();
 g.beginPath();g.moveTo(-42,-62);g.lineTo(-62,-112);g.quadraticCurveTo(0,-94,62,-112);g.lineTo(42,-62);g.closePath();g.fillStyle='#e2b273';g.fill();g.strokeStyle='#8a5a2b';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(-42,-60);g.lineTo(42,-60);g.stroke();g.lineCap='butt';oval(0,26,58,56,'#fff8e7');fit(k,0,26,88,0,1);g.restore();}
const SEM=[[-22,0],[20,-26],[2,-58]],semente=(x,y)=>{for(const[a,b]of SEM)oval(x+a,y+b,13,18,'#8a5a2b',a*.02);};
const horta={
 init(){S.n=0;S.step=0;S.p=COVA.map(x=>({x,y:CY,w:0,s:0}));S.sc={x:COVA[0],y:1560,r:0};S.can={x:540,y:1290};S.dedo=540;S.off=0;S.vaza=0;S.calma=0;S.gota=[];S.reg=0;S.lado=1;},
 /* a agua vai sempre para uma planta que ainda precisa: a mais perto do dedo */
 sede(x){return S.p.filter(c=>c.w<1).reduce((a,c)=>!a||Math.abs(c.x-x)<Math.abs(a.x-x)?c:a,null);},
 down(p){if(S.step===0){const v=S.p.find(c=>!c.s);if(!v)return;const c=dist(p,S.sc)<190?v:perto(S.p,p,280,c=>!c.s);if(c){c.s=t;S.cai=c;S.fez=1;pop(660);if(S.p.every(c=>c.s))prox(1,()=>{S.step=1;S.fez=0;pop(880);});}return;}
  /* regar: dura enquanto o dedo estiver na tela; um toque simples rega um pouco e o que ja bebeu fica */
  if(S.step===1){aponta(p);S.off=dist(p,{x:S.can.x+190*S.lado,y:S.can.y})<260?p.x-S.can.x:0;S.dedo=p.x-S.off;S.vaza=1.5;return;}
  const c=perto(S.p.map(c=>({c,x:c.x,y:CY-210})),p,240,o=>!o.c.col);if(c){c.c.col=t;c.c.i=S.n;S.n++;conta(S.n,.7);certo(c.x,c.y,S.n);if(S.n>=3)prox(1.2,win);}},
 move(p){if(segue(p))S.dedo=p.x-S.off;},up:larga,
 dica(){if(S.step===0){const c=S.p.find(c=>!c.s);return c&&{de:{x:c.x,y:CY-30},mostra:(x,y,k)=>{if(k<.5)semente(c.x,mix(1690,CY-50,suave(k*2.4)));else fit('broto',c.x,CY-105,150*suave(k*4-2));}};}
  if(S.step===1){const c=horta.sede(S.can.x);return c&&!(S.vaza>0)?{de:{x:S.can.x+190*S.lado,y:S.can.y+10},gesto:'segura',mostra:(x,y,k)=>{for(let i=0;i<5;i++)oval(S.can.x+(i%3-1)*34,mix(1390,CY-150,(k*3+i*.2)%1),8,13,'#7cc8f2');gota(c.x,2105,62,Math.max(c.w,k));}}:null;}
  const c=S.p.find(c=>!c.col);return c&&{de:{x:c.x,y:CY-210},mostra:(x,y,k)=>{const q=arco({x0:c.x,y0:CY-225,x1:450,y1:1240,alto:220},k*1.5-.4);if(k>.27)fit(F.fruta,q.x,q.y,130);}};},
 draw(){cacaPe(190,1330,330);if(F.colhe){shadow(450,1330,110);spr('basket',450,1240,230);S.p.filter(c=>c.col&&t-c.col>.7).forEach(c=>fit(F.fruta,450+[0,-48,48][c.i],1242,86));cestaFrente(450,1240,230);}
  const planta=F.colhe?'planta':'flor',vez=S.step===0&&S.p.find(c=>!c.s);
  for(const c of S.p){if(c===vez)brilho(c.x,c.y-20,190+Math.sin(t*4)*10);spr('terra',c.x,c.y,330);if(!c.s){oval(c.x,c.y-38,54,24,'rgba(70,38,16,.55)');continue;}
   const e=(t-c.s-.15)/.4,w=c.w;if(e<1){if(e>0)semente(c.x,mix(c.y-300,c.y-40,e*e));continue;}
   if(w<=0){semente(c.x,c.y-24);continue;}
   if(w<.45){const s=60+w*300;fit('broto',c.x,c.y-40-s*.5,s);continue;}
   const s=(F.colhe?250:220)+(w-.45)*330,j=c.ok?Math.max(0,1-(t-c.ok)/.6)*Math.sin((t-c.ok)*18)*.06:0;fit(planta,c.x,c.y-34-pe(planta,s)-salto(c.x),s,j);
   if(F.colhe&&w>=1){const m=c.col?(t-c.col)/.7:0;if(m<1){const q=arco({x0:c.x,y0:c.y-225,x1:450,y1:1240,alto:220},m);fit(F.fruta,q.x,q.y,mix(165,90,m)+(c.col?0:Math.sin(t*3+c.x)*6));}}}
  if(S.step===0){/* o saquinho fica por cima da cova da vez e vira quando deita a semente */
   const b=S.sc,deita=S.cai&&t-S.cai.s<.55,a=deita?S.cai:vez;if(a){b.x+=(a.x+(deita?70:0)-b.x)*f_(deita?16:7);b.r+=((deita?-2:0)-b.r)*f_(14);saquinho(b.x,b.y+Math.sin(t*3)*12,F.colhe?F.fruta:'flor',b.r);}return;}
  if(S.step!==1)return;
  for(const c of S.p)gota(c.x,2105,62+(c.ok?Math.max(0,1-(t-c.ok)/.5)*24:0),c.w);
  const d=S.can,quer=!S.wait&&!winT&&(S.drag||S.vaza>0),c=quer&&t>S.calma?horta.sede(S.dedo):null,em=c&&Math.abs(c.x-d.x)<70;if(c)d.x+=(c.x-d.x)*f_(7);S.lado+=((d.x>560?-1:1)-S.lado)*f_(9);
  if(em){S.vaza=Math.max(0,S.vaza-dt);c.w+=dt*.5;S.idle=t;if(c.w>.3)S.fez=1;if(t>(S.tic||0)){S.tic=t+.35;tone(rnd(500,700),.08,.05,0,'sine');}
   if(c.w>=1){c.w=1;c.ok=t;S.reg++;S.vaza=0;S.calma=t+.6;certo(c.x,c.y-250,S.reg);if(S.p.every(c=>c.w>=1)){S.drag=null;prox(1,F.colhe?()=>{S.step=2;}:win);}}
   if(S.gota.length<26)S.gota.push({x:d.x+rnd(-55,55),y:d.y+40,v:rnd(500,700)});}
  for(const o of S.gota){o.y+=o.v*dt;oval(o.x,o.y,8,13,'#7cc8f2');}S.gota=S.gota.filter(o=>o.y<CY-50);
  S.incl=(S.incl||0)+((em?.32:0)-(S.incl||0))*f_(12);if(!quer&&!S.wait&&!winT)brilho(d.x+190*S.lado,d.y-10,215+Math.sin(t*4)*8);spr('regador',d.x+190*S.lado,d.y-20,400,S.lado,1,-S.incl*S.lado);}};

/* debaixo de qual balde? seguir com os olhos */
const copos={
 init(){S.n=0;S.ordem=sorteia(F.bichos);S.rodada=copos.rodada;copos.rodada();},
 rodada(){const n=F.n;S.err=0;S.t0=t;S.k=S.ordem[S.n];S.c=[...Array(n).keys()].map(i=>({s:i,tem:0,up:0,ab:0}));S.c[Math.random()*n|0].tem=1;S.feitas=0;S.par=null;S.achou=0;S.pronto=false;},
 x:s=>F.n===2?300+s*480:200+s*340,
 down(p){if(!S.pronto||S.achou)return;const c=perto(S.c.map(c=>({c,x:copos.x(c.s),y:1660})),p,F.n===2?250:200);if(!c)return;const q=c.c;if(q.ab>t)return;if(q.tem){S.achou=t;q.ab=t+9;certo(c.x,1600,S.n+1);S.n++;prox(1.9,()=>S.n>=F.troca.length?win():S.rodada());}else{q.ab=t+1;marca_(c,330);nega();}},
 dica(){const c=S.pronto&&!S.achou&&S.c.find(c=>c.tem);return c&&{de:{x:copos.x(c.s),y:1660}};},
 draw(){cacaPe(540,1290,500);/* quem se escondeu fica a vista o tempo todo */if(!winT)pensa(890,640,S.k,700,800,180);faixa(1230,5000,'#d99a5a','#b9743a');faixa(1230,1264,'#f0b878');g.strokeStyle='rgba(110,60,20,.22)';g.lineWidth=7;for(const y of[1560,1860,2140]){g.beginPath();g.moveTo(-3000,y);g.lineTo(4000,y);g.stroke();}
  const e=t-S.t0;if(!S.pronto){if(e<2.2){for(const c of S.c)if(c.tem)c.ab=t+.05;}
   else if(S.par){if(t-S.par.t0>1.1){const{a,b}=S.par;[a.s,b.s]=[b.s,a.s];S.par=null;S.feitas++;S.t0=t-2.55;}}
   else if(e>2.7){if(S.feitas<F.troca[S.n]){const a=S.c.find(c=>c.tem);S.par={a,b:sorteia(S.c.filter(c=>c!==a))[0],t0:t};tone(440,.12,.05,0,'sine');}else{S.pronto=true;S.idle=t;}}}
  const u=S.par?suave((t-S.par.t0)/1.1):0,w=F.n===2?400:320,L=S.c.map(c=>{let x=copos.x(c.s),y=1660;if(S.par&&(c===S.par.a||c===S.par.b)){const o=c===S.par.a?S.par.b:S.par.a;x=mix(x,copos.x(o.s),u);y+=Math.sin(u*3.14)*(c===S.par.a?110:-110);}return{c,x,y};}).sort((a,b)=>a.y-b.y);
  for(const{c,x,y}of L){c.up+=((c.ab>t?1:0)-c.up)*f_(9);shadow(x,y+w*.4,w*.46);if(c.tem&&c.up>.03){const j=Math.abs(Math.sin((t-(S.achou||S.t0))*5))*(S.achou?46:S.feitas||S.pronto?0:30);fit(S.k,x,y+w*.43-pe(S.k,w*.62)-j,w*.62);}
   const toca_=S.pronto&&!S.achou&&c.ab<t;/* na hora de escolher todos brilham e saltitam, um de cada vez */if(toca_){g.strokeStyle='rgba(255,236,120,.9)';g.lineWidth=16;g.beginPath();g.ellipse(x,y+w*.42,w*.56,w*.17,0,0,7);g.stroke();}
   if(S.err>1&&c.tem&&S.pronto&&!S.achou)brilho(x,y,w*.62);spr('copo',x+c.up*w*.1,y-c.up*w*.95-(toca_?Math.max(0,Math.sin(t*3.4-c.s*6.28/F.n))*38:0),w,1,1,c.up*.16);}
  if(winT)S.ordem.slice(0,2).forEach((k,i)=>fit(k,[150,930][i],1150-salto(i),200));}};

/* ======== LAGO ======== */
/* pescar com a rede; no fim os peixes voltam para a agua */
const PX=['peixe','peixe_azul','peixe_rosa'],BALDE={x:560,y:690};
const pesca={
 init(){S.n=0;S.r={x:540,y:2120};S.alvo=null;S.ca=[];S.quer=[];for(let i=0;i<F.r;i++)S.quer.push(F.cor?sorteia(PX.filter(k=>k!==S.quer[i-1]))[0]:PX[0]);
  const c=sorteia(PX);S.f=[0,1,2,3].map(i=>({i,k:F.cor?c[i%3]:PX[0],y:1130+i*290,x:[300,760,420,660][i],v:i%2?1:-1}));},
 /* entra outro peixe na mesma altura; o que a Caca pede nunca falta */
 novo(i){const v=i%2?1:-1,w=S.quer[S.n],k=!F.cor?PX[0]:S.f.some(f=>f.i!==i&&f.k===w)?PX[Math.random()*3|0]:w;S.f[S.f.findIndex(f=>f.i===i)]={i,k,y:1130+i*290,x:v>0?-180:1260,v};},
 down(p){aponta(p);S.alvo=perto(S.f,p,210)||{x:p.x,y:p.y};},
 move(p){if(segue(p))S.alvo={x:p.x,y:p.y};},up(){larga();S.fecha=t+1.5;},
 dica(){const f=S.f.find(f=>f.k===S.quer[S.n]&&f.x>140&&f.x<940);return f&&S.alvo!==f?{de:S.r,para:f,fant:{k:'rede',s:330}}:null;},
 draw(){agua(800);const r=S.r,B=BALDE;if(!S.drag&&t>S.fecha)S.alvo=null;if(S.alvo){r.x+=(S.alvo.x-r.x)*f_(8);r.y+=(Math.max(960,S.alvo.y)-r.y)*f_(8);}
  cacaPe(880,800,330);shadow(560,800,110);if(F.cor&&!winT&&S.n<F.r)pensa(560,395,S.quer[S.n],770,470,170);
  for(const f of[...S.f]){const q=dist(f,r);f.x+=f.v*90*dt*(q<300?.35:1);if(f.x>940&&f.v>0||f.x<140&&f.v<0)f.v*=-1;
   const y=f.y+Math.sin(t*1.5+f.i)*14;if(S.err>1&&f.k===S.quer[S.n])brilho(f.x,y,150);fit(f.k,f.x+(f.nao>t?Math.sin(t*24)*9:0),y,255,Math.sin(t*3+f.i)*.05,0,f.v>0?-1:1);
   if(!S.alvo||winT||S.wait||S.n>=F.r||q>150)continue;
   if(f.k===S.quer[S.n]){S.ca.push({k:f.k,t0:t,x0:f.x,y0:f.y,x1:B.x,y1:B.y-20,alto:260});S.n++;S.err=0;conta(S.n,.8);certo(f.x,f.y,S.n);S.alvo={x:r.x,y:r.y};
    if(S.n>=F.r){S.f=S.f.filter(o=>o!==f);S.drag=null;prox(1.3,()=>{S.solta=t;win();winT=t+3.6;});}else pesca.novo(f.i);}
   else if((f.nao||0)<t-1){f.nao=t+.6,marca_(f);S.err++;tone(tomDe(f.k),.25,.08,0,'sine');if(S.alvo===f)S.alvo={x:r.x,y:r.y};}}
  spr('balde',B.x,B.y,230);S.ca.forEach((c,i)=>{let q,s;if(S.solta){const u=(t-S.solta-i*.35)/.9,X=180+i*180,Y=1100+(i%2)*260;if(u>1)return fit(c.k,X+Math.sin(t+i)*30,Y,230);q=arco({x0:B.x,y0:B.y-40,x1:X,y1:Y,alto:300},u);s=mix(110,230,lim(u,0,1));}else{const u=(t-c.t0)/.8;if(u>=1)return fit(c.k,B.x+[-45,40,-15,20][i%4],B.y-95-(i>1?26:0),96,-.9+i*.5);q=arco(c,u);s=mix(255,100,u);}fit(c.k,q.x,q.y,s,-.6);});
  const bw=440,bh=bw*312/298;spr('rede',r.x+bw*(.5-.345),r.y+bh*(.5-.66),bw);}};

/* o sapo salta de folha em folha: contar, depois escolher a folha certa */
const pulo={
 init(){S.n=0;S.rodada=pulo.rodada;pulo.rodada();},
 rodada(){S.err=0;S.i=0;S.aqui=null;S.sapo={x:540,y:2120};const m=S.n%2;S.want=[];S.pd=[];
  if(F.escolhe)[1770,1420,1070].forEach((y,l)=>{const c=sorteia([F.fruta,F.outraf,'flor']).slice(0,2),w=Math.random()*2|0;S.want.push(c[w]);c.forEach((k,j)=>S.pd.push({x:285+j*510,y,l,k,ok:j===w}));});
  else S.pd=[[300,1900],[730,1760],[330,1500],[760,1330],[420,1090]].map(([x,y],l)=>({x:m?1080-x:x,y,l,ok:true}));S.tot=F.escolhe?3:5;},
 down(p){if(S.pula)return;const d=perto(S.pd,p,215,d=>d.l>=S.i);if(!d){if(dist(p,S.sapo)<190){S.coaxa=t;say('som_sapo',true);}return;}
  if(d.l===S.i&&d.ok){S.pula={x0:S.sapo.x,y0:S.sapo.y,x1:d.x,y1:d.y-60,t0:t,d};S.err=0;pop(nota(S.i));}else{d.nao=t+.6,marca_(d);nega();}},
 dica(){const d=!S.pula&&S.pd.find(d=>d.l===S.i&&d.ok);return d&&{de:d};},
 chega(d){S.aqui=d;d.com=1;S.i++;S.idle=t;say('count_'+S.i,true);if(d.k)S.joy=t+1;if(S.i>=S.tot)prox(.7,()=>{S.pula={x0:S.sapo.x,y0:S.sapo.y,x1:500,y1:740,t0:t};certo(500,740,5);S.joy=t+2;prox(1.5,()=>{S.n++;if(S.n>=F.r)win();else{praise();pulo.rodada();}});});},
 draw(){agua(860);cacaPe(860,850,300);const fim=S.i>=S.tot;
  for(const d of S.pd){const q=d.l===S.i&&!S.pula&&!fim,x=d.x+(d.nao>t?Math.sin(t*24)*9:0),y=d.y+Math.sin(t*1.4+d.x)*6+(S.aqui===d?8:0);oval(x,y+26,150,62,'rgba(10,60,90,.25)');if(q&&(!F.escolhe||S.err>1&&d.ok))brilho(x,y,172+Math.sin(t*4)*8);spr('nenufar',x,y,330,d.l%2?-1:1);if(d.k&&!d.com)fit(d.k,x,y-34,165);else if(!d.k&&d.l>=S.i&&!fim)fit('lotus',x+70,y-28,110);}
  let s=S.sapo;if(S.pula){const u=(t-S.pula.t0)/.6;s=arco({...S.pula,alto:190},u);if(u>=1){const d=S.pula.d;s=S.sapo={x:S.pula.x1,y:S.pula.y1};S.pula=null;if(d)pulo.chega(d);}}
  else if(S.coaxa>t-.5)s={x:s.x,y:s.y-Math.abs(Math.sin((t-S.coaxa)*6.28))*50};
  oval(s.x,s.y+84,90,26,'rgba(0,0,0,.16)');fit('sapo',s.x,s.y-salto(),225);
  if(F.escolhe&&!S.pula&&!fim&&!winT){const l=s.x<=540?1:-1;pensa(s.x+(Math.abs(s.x-540)<60?290:l*255),s.y-10,S.want[S.i],s.x+l*70,s.y-30,130);}}};

/* vidro embaciado: esfregar e descobrir quem esta la fora */
const vidro={
 init(){S.n=0;S.ordem=sorteia(F.bichos);S.rodada=vidro.rodada;vidro.rodada();},
 rodada(){S.err=0;const tres=F.janelas===3,P=tres?[[285,1010,430,520],[795,1010,430,520],[540,1660,500,520]]:[[540,1180,820,980]],ks=tres?sorteia(S.ordem.slice(0,3)):[S.ordem[S.n]];S.want=S.ordem[S.n];
  S.j=P.map(([x,y,w,h],i)=>({x,y,w,h,k:ks[i],R:raspa.nova(x,y,w,h),ab:0}));if(!tres)for(let i=0;i<7;i++)raspa.passa(S.j[0].R,{x:330+i*45,y:1000+Math.sin(i)*25},90);},
 down(p){aponta(p);S.ult=null;vidro.esf(p,150);},move(p){if(segue(p))vidro.esf(p,130);},up(){larga();S.ult=null;},
 esf(p,r){if(S.wait||S.fim)return;for(const j of S.j){if(j.ab||Math.abs(p.x-j.x)>j.w/2+80||Math.abs(p.y-j.y)>j.h/2+80)continue;raspa.linha(j.R,S.ult,p,F.janelas===3?r*.85:r);if(t>(S.tic||0)){S.tic=t+.22;tone(rnd(700,980),.07,.035,0,'sine');}
   if(raspa.limpo(j.R)>.5){j.ab=t;if(j.k===S.want){S.fim=t;S.n++;certo(j.x,j.y,S.n);prox(2,()=>{S.fim=0;if(S.n>=F.r)win();else vidro.rodada();});}else{S.err++;marca_(j,420);tone(tomDe(j.k),.35,.1,0,'sine');}}}S.ult={x:p.x,y:p.y};},
 dica(){const j=!S.fim&&S.j.find(j=>!j.ab&&j.k===S.want),o=j&&raspa.falta(j.R,S.ult||{x:j.x-100,y:j.y});return o&&{de:{x:lim(o.x-90,130,950),y:o.y},para:{x:lim(o.x+90,130,950),y:o.y},gesto:'esfrega'};},
 draw(){faixa(-1000,5000,'#f6dcb8','#e9c090');g.fillStyle='rgba(190,120,60,.10)';for(let x=-2960;x<4000;x+=180)g.fillRect(x,-1000,60,6000);faixa(2060,5000,'#b9743a','#9a5a2a');
  for(const j of S.j){const{x,y,w,h}=j;caixa(x,y,w+84,h+84,46,'#a9683a');g.save();g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,20);g.clip();const b=img.bg_lago,e=Math.max(w/b.width,h/b.height)*1.15;if(b.width)g.drawImage(b,x-b.width*e/2,y-b.height*e*.42,b.width*e,b.height*e);
   const s=Math.min(w,h)*.74,q=j.ab?Math.abs(Math.sin((t-j.ab)*4))*34*(j.k===S.want?1:.3):0;shadow(x,y+h/2-50,s*.35);fit(j.k,x,y+h/2-46-pe(j.k,s)-q,s);
   g.strokeStyle='rgba(225,245,255,.55)';g.lineWidth=5;for(let i=0;i<12;i++){const a=x-w/2+(i*137)%w,c=y-h/2+((t*260+i*211)%(h+80))-40;g.beginPath();g.moveTo(a,c);g.lineTo(a-6,c+34);g.stroke();}
   const al=j.ab?1-lim((t-j.ab)/.7,0,1):1;if(al>0){g.globalAlpha=al;raspa.desenha(j.R,'destination-out',q=>{q.fillStyle='rgba(206,226,236,.9)';q.fillRect(0,0,w/2,h/2);q.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<40;i++){q.beginPath();q.arc((i*71)%(w/2),(i*113)%(h/2),3+i%5,0,7);q.fill();}});g.globalAlpha=1;}
   g.restore();caixa(x,y+h/2+44,w+130,44,20,'#c98448');}
  if(F.janelas===3){if(!winT){const h=chama();caixa(540,440+h,330,300,90);fit(S.want,540,440+h,220);}cacaPe(930,2250,270);}else{cacaPe(880,2240,370);if(winT)S.ordem.slice(0,S.n).forEach((k,i)=>{shadow(160+i*200,2235,70);fit(k,160+i*200,2235-pe(k,210)-salto(i),210);});}}};

/* a pata junta os patinhos e leva-os ao ninho */
const NINHO={x:800,y:800},CAIS={x:700,y:990};
const patinhos={
 init(){S.n=0;S.m={x:300,y:2050,lado:1};S.alvo=null;S.rasto=[{x:300,y:2050}];const P=F.escondidos?[[220,1160],[560,1330],[880,1560],[250,1660],[640,1960]]:[[640,1830],[250,1560],[820,1330],[420,1180]];S.f=P.map(([x,y],i)=>({x,y,i:i+1,f:0,folha:F.escondidos&&i%2===0?1:0}));S.ordem=[];},
 vai(p){S.alvo=dist(p,NINHO)<230?CAIS:{x:p.x,y:Math.max(980,p.y)};},
 down(p){aponta(p);patinhos.vai(p);},move(p){if(segue(p))patinhos.vai(p);},up:larga,
 dica(){if(S.fim)return null;const f=S.f.filter(f=>!f.f).sort((a,b)=>dist(a,S.m)-dist(b,S.m))[0]||CAIS;return S.alvo&&dist(S.alvo,f)<100?null:{de:S.m,para:f,fant:{k:'pato',s:210}};},
 draw(){agua(860);cacaPe(300,850,290);const todos=S.n===S.f.length,m=S.m;if(todos&&!S.fim)brilho(NINHO.x,NINHO.y,230+Math.sin(t*4)*10);spr('ninho',NINHO.x,NINHO.y+30,430);
  if(S.alvo&&!S.fim){const d=dist(S.alvo,m),v=Math.min(d,470*dt);if(d>6){if(Math.abs(S.alvo.x-m.x)>20)m.lado=S.alvo.x>m.x?-1:1;m.x+=(S.alvo.x-m.x)/d*v;m.y+=(S.alvo.y-m.y)/d*v;}if(dist(S.rasto[S.rasto.length-1],m)>12)S.rasto.push({x:m.x,y:m.y});if(S.rasto.length>260)S.rasto.shift();}
  if(!S.fim){for(const f of S.f){const d=dist(f,m);if(f.folha&&d<300)f.folha=Math.max(.001,f.folha-dt*1.6);if(!f.f&&d<180){f.f=t;S.ordem.push(f);S.n++;say('count_'+S.n,true);certo(f.x,f.y,S.n);if(S.n===S.f.length)say('som_pato');}}
   S.ordem.forEach((f,j)=>{const q=S.rasto[Math.max(0,S.rasto.length-1-(j+1)*11)];f.x+=(q.x-f.x)*f_(6);f.y+=(q.y-f.y)*f_(6);});
   if(S.n===S.f.length&&dist(m,CAIS)<190){S.fim=t;S.drag=null;[m,...S.ordem].forEach((o,i)=>{o.a={x0:o.x,y0:o.y,x1:NINHO.x+[0,-130,130,-70,70,0][i],y1:NINHO.y+[-90,10,10,60,60,80][i],alto:140};});prox(1.7,win);}}
  for(const f of[...S.f,m].sort((a,b)=>a.y-b.y)){const mae=f===m,i=f.i||0,s=mae?270:155;
   if(f.a){const j=S.ordem.indexOf(f)+1,q=arco(f.a,(t-S.fim-j*.12)/.7);fit('pato',q.x,q.y-salto(j),s,0,!mae,m.lado);continue;}
   const x=f.x,y=f.y+Math.sin(t*2.2+i)*5,k=(t*.7+i*.3)%1;g.strokeStyle='rgba(255,255,255,'+(1-k)*.55+')';g.lineWidth=6;g.beginPath();g.ellipse(x,y+s*.36,s*(.3+k*.35),s*(.1+k*.1),0,0,7);g.stroke();
   /* as patas ficam debaixo de agua */
   g.save();g.beginPath();g.rect(x-300,y-400,600,400+s*.38);g.clip();fit('pato',x,y,s*(mae||f.f?1:1+Math.sin(t*3+i)*.04),Math.sin(t*2.6+i)*.05,!mae,mae?m.lado:1);g.restore();
   if(f.folha>.001&&!f.f)spr('nenufar',x+(1-f.folha)*200,y+54,260);}}};

/* ======== PRAIA ======== */
function mar(){faixa(-1000,5000,'#7fe0e8','#1d86b4');g.save();g.globalAlpha=.13;g.fillStyle='#fff';for(let i=0;i<4;i++){const x=120+i*290+Math.sin(t*.25+i)*40;g.beginPath();g.moveTo(x,-900);g.lineTo(x+130,-900);g.lineTo(x-60,2100);g.lineTo(x-330,2100);g.fill();}g.restore();faixa(2090,5000,'#f3dca4','#e0bf7c');for(let i=0;i<9;i++)oval(60+i*125,2200+(i*53)%80,16,8,'rgba(150,110,50,.25)');
 for(const[x,c]of[[70,'#3fae6a'],[1010,'#5cc06a']]){g.strokeStyle=c;g.lineWidth=26;g.lineCap='round';for(let i=0;i<3;i++){g.beginPath();g.moveTo(x+i*26-26,2150);g.quadraticCurveTo(x+i*26-26+Math.sin(t+i)*40,1960,x+i*30-30+Math.sin(t*.9+i)*50,1800-i*40);g.stroke();}g.lineCap='butt';}}
/* bolhas: soltar o que esta dentro */
const bolhas={
 init(){S.n=0;S.it=sorteia(['concha','estrela','peixe','concha','estrela']);S.prox=4;S.b=[0,1,2,3].map(i=>({k:S.it[i],x:[270,800,290,790][i],y:[1900,1500,1060,700][i],i}));S.fu=[];},
 down(p){const b=perto(S.b,p,215,b=>!b.ok);if(!b){tone(700,.06,.03,0,'sine');return;}b.ok=t;S.n++;S.fu.push({k:b.k,x:b.x,y:b.y,i:S.fu.length,t0:t});for(let i=0;i<6;i++)parts.push({x:b.x+rnd(-90,90),y:b.y+rnd(-90,90),vx:rnd(-160,160),vy:-rnd(150,420),life:.8,r:rnd(8,16),c:'rgba(255,255,255,.8)'});pop(nota(S.n));S.joy=t+1;say('count_'+S.n,true);
  if(S.n>=5)prox(1.8,win);else if(S.prox<5){b.ok=0;b.k=S.it[S.prox++];b.y=2500;}},
 dica(){const b=S.b.filter(b=>!b.ok&&b.y<2100&&b.y>450).sort((a,b)=>b.y-a.y)[0];return b&&{de:b};},
 draw(){mar();
  for(const f of S.fu){const e=t-f.t0;if(f.k==='peixe'){const x=f.x+e*260;if(x<1400)fit('peixe',x,f.y+Math.sin(e*4)*30,200,0,0,-1);continue;}f.y=Math.min(2100,f.y+300*dt);f.x+=(180+f.i*180-f.x)*f_(1.2);const cai=f.y<2100;fit(f.k,f.x+(cai?Math.sin(e*3)*24:0),f.y-(cai?0:salto(f.i)),150,cai?Math.sin(e*3)*.3:0);}
  if(winT)cacaPe(820,2180,420);
  for(const b of S.b){if(b.ok)continue;b.y-=110*dt;if(b.y<250)b.y=2480;const x=b.x+Math.sin(t*.9+b.i*2)*30;fit(b.k,x,b.y,165,Math.sin(t*1.1+b.i)*.15);bubble(x,b.y,178+Math.sin(t*2+b.i)*4);}}};
/* soprar: o dedo parado faz a bolha crescer a volta do amigo, e ela leva-o ao barco */
const BX=[290,590,800];
const sopra={
 init(){S.n=0;S.b=sorteia(F.bichos).slice(0,3).map((k,i)=>({k,x:200+i*340,y:1930,r:0,i}));},
 down(p){const b=perto(S.b,p,230,b=>!b.sobe);if(b){aponta(p);S.que=b;b.r=Math.min(1,b.r+.3);tone(300+b.r*300,.15,.06,0,'sine');}},
 move(p){if(segue(p)&&S.que&&dist(p,S.que)>330)sopra.up();},up(){larga();S.que=null;},
 dica(){const b=S.b.find(b=>!b.sobe);return b&&{de:b,gesto:'segura',mostra:(x,y,k)=>bubble(b.x,b.y+20,70+k*125)};},
 draw(){mar();const q=S.que,by=440+Math.sin(t*1.6)*8;if(S.drag&&q){q.r+=dt/1.5;if(t>(S.tic||0)){S.tic=t+.16;tone(300+q.r*320,.14,.05,0,'sine');}}
  for(const b of S.b)if(b.r>=1&&!b.sobe){b.sobe=t;b.r=1;if(q===b)sopra.up();pop(784);}
  faixa(-1000,560,'#bfe8f7','#e6f7fb');faixa(552,564,'rgba(255,255,255,.7)');
  barcoCom(540,by-40,820,1,c=>{for(const b of S.b)if(b.den)fit(b.k,BX[b.den-1],c-pe(b.k,230)*.75-salto(b.i),230);});
  for(const b of S.b){if(b.den)continue;let x=b.x,y=b.y,s=270;if(b.sobe){const e=t-b.sobe,u=suave(e/3.6);y-=e*330;x=mix(b.x,BX[S.n]||540,u)+Math.sin(e*2)*24;s=mix(270,210,u);if(y<640){S.n++;b.den=S.n;say('count_'+S.n,true);certo(x,600,S.n);if(S.n>=3)prox(1,win);continue;}}else{shadow(x,y+150,110);y+=20;}
   fit(b.k,x+(b===q?Math.sin(t*20)*3:0),y,s);if(b.r>0)bubble(x,y,(70+b.r*125)*(1+Math.sin(t*5)*.015));else{const k=(t*.5+b.i*.3)%1;oval(x+60,y-170-k*90,12*(1-k)+4,12*(1-k)+4,'rgba(255,255,255,.6)');}if(!b.sobe){/* anel: quanto falta soprar */g.lineWidth=18;g.strokeStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x,y,160,0,7);g.stroke();if(b.r>0){g.strokeStyle='#ffb300';g.lineCap='round';g.beginPath();g.arc(x,y,160,-1.571,-1.571+6.283*b.r);g.stroke();g.lineCap='butt';}}}}};

/* cavar na areia com a pazinha */
const cava={
 init(){S.n=0;S.R=raspa.nova(540,1530,1280,1640);const P=sorteia([[250,1010],[790,1080],[300,1480],[800,1560],[330,1960],[780,2010]]),k=F.acha||['concha','concha','concha','concha'];S.it=k.map((k,i)=>({k,x:P[i][0],y:P[i][1],r:rnd(-.3,.3),i}));S.pa={x:520,y:960};},
 down(p){aponta(p);S.ult=null;cava.cava(p,160);},move(p){if(segue(p))cava.cava(p,135);},up(){larga();S.ult=null;},
 cava(p,r){raspa.linha(S.R,S.ult,p,r);S.ult=S.pa={x:p.x,y:p.y};if(t>(S.tic||0)){S.tic=t+.2;tone(rnd(180,260),.07,.05);if(p.y>680)parts.push({x:p.x+rnd(-60,60),y:p.y,vx:rnd(-200,200),vy:-rnd(150,350),life:.7,r:rnd(7,14),c:'#e9cf95'});}
  for(const o of S.it)if(!o.ok&&raspa.limpo(S.R,o,120)>.6){o.ok=t;raspa.passa(S.R,o,190);S.n++;conta(S.n,.8);certo(o.x,o.y,S.n);if(S.n>=S.it.length){S.drag=null;prox(1.3,win);}}},
 dica(){const o=S.it.find(o=>!o.ok);if(!o)return null;const q=S.R.pts.find(a=>!a.v&&dist(a,o)<120)||o;return{de:{x:q.x-50,y:q.y},para:{x:q.x+50,y:q.y},gesto:'esfrega'};},
 draw(){const R=S.R,ox=R.x-R.w/2,oy=R.y-R.h/2,n=S.it.length;faixa(-1000,300,'#8fd6f5','#dff4fb');faixa(300,660,'#45bfe2','#2aa3cf');faixa(640,5000,'#f6e2b0','#e6c98c');faixa(632,660,'rgba(255,255,255,.8)');for(let i=0;i<46;i++)oval((i*233)%1080,720+(i*379)%1560,7+i%4*3,4+i%3*2,'rgba(160,115,55,.18)');
  raspa.desenha(R,'destination-in',q=>{q.fillStyle='#b98a4e';q.fillRect(0,0,R.w/2,R.h/2);q.fillStyle='rgba(90,55,20,.22)';for(let i=0;i<120;i++){q.beginPath();q.arc((i*67)%(R.w/2),(i*151)%(R.h/2),2+i%4,0,7);q.fill();}for(const o of S.it){const i=img[nomeSpr(o.k)];if(o.ok||!i.width)continue;const e=105/Math.max(i.width,i.height);q.save();q.translate((o.x-ox)/2,(o.y-oy)/2);q.rotate(o.r);q.drawImage(i,-i.width*e/2,-i.height*e/2,i.width*e,i.height*e);q.restore();}});
  /* um montinho com a ponta de fora diz onde cavar */
  for(const o of S.it)if(!o.ok&&raspa.limpo(R,o,120)<.25){oval(o.x,o.y+20,125,62,'rgba(120,80,30,.16)');g.save();g.beginPath();g.rect(o.x-150,o.y-170,300,170);g.clip();fit(o.k,o.x,o.y-6,200,o.r);g.restore();oval(o.x,o.y+4,118,50,'#ecd39a');oval(o.x-22,o.y-8,64,20,'rgba(255,246,214,.6)');}
  caixa(600,430,n*200+50,220,90,'rgba(255,248,231,.92)');S.it.forEach((o,i)=>{const x=600+(i-(n-1)/2)*200,y=430;if(!o.ok)sombraDe(o.k,x,y,140,.28);else{const u=(t-o.ok)/.8,q=arco({x0:o.x,y0:o.y,x1:x,y1:y},u);fit(o.k,q.x,q.y-(u>1?salto(i):0),mix(230,150,suave(u)));}});
  if(winT)cacaPe(540,2130,480);else spr('pazinha',S.pa.x+30,S.pa.y-170,120,1,1,S.drag?Math.sin(t*16)*.14+.2:.2);}};

/* sorvete: montar igual ao do cartao, de baixo para cima */
const SAB=['gelado_rosa','gelado_amarelo','gelado_azul'];
function casca(x,y,w,L){spr('casquinha',x,y+w*.52,w*.8);L.forEach((k,i)=>spr(k,x,y-w*.2-i*w*.47,w*(1-i*.06)));}
const sorvete={
 init(){S.n=0;S.ordem=sorteia(F.bichos);S.rodada=sorvete.rodada;sorvete.rodada();},
 rodada(){S.err=0;S.feito=[];S.fim=0;S.sab=SAB.slice(0,F.sab);S.want=[];for(let i=0;i<F.n[S.n];i++)S.want.push(sorteia(S.sab.filter(k=>k!==S.want[i-1]))[0]);},
 x:i=>F.sab===2?300+i*480:200+i*340,
 down(p){if(S.fim)return;const c=perto(S.sab.map((k,i)=>({k,x:sorvete.x(i),y:2010})),p,F.sab===2?250:200);if(!c)return;if(c.k!==S.want[S.feito.length]){marca_({x:c.x,y:1990});S.nao={k:c.k,t:t+.6};nega();return;}
  S.feito.push({k:c.k,t0:t,x0:c.x,y0:c.y-60});S.err=0;pop(nota(S.feito.length));if(S.feito.length===S.want.length){S.fim=t+.6;prox(.6,()=>{certo(540,1100,S.n+2);prox(2.2,()=>{S.n++;if(S.n>=F.n.length)win();else sorvete.rodada();});});}},
 dica(){return S.fim?null:{de:{x:sorvete.x(S.sab.indexOf(S.want[S.feito.length])),y:2000}};},
 draw(){const d=S.fim?suave((t-S.fim-.2)/.8):0,k=S.ordem[Math.min(S.n,F.n.length-1)];
  shadow(880,1680,150);fit(k,880,1690-pe(k,440)-(d>=1?Math.abs(Math.sin(t*5))*34:0),440);
  faixa(1720,5000,'#fff1d8','#f0c9a0');g.fillStyle='#ef7f86';for(let x=-3000;x<4000;x+=200)g.fillRect(x,1720,100,70);faixa(1790,1802,'rgba(120,70,30,.15)');
  if(!winT){const h=chama();caixa(215,680+h,300,520,80);casca(215,690+S.want.length*20+h,165,S.want);}
  const cx=mix(490,720,d),cy=mix(1390,1440,d),W=mix(300,170,d);spr('casquinha',cx,cy+W*.52,W*.8);
  S.want.forEach((q,i)=>{const y=cy-W*.2-i*W*.47,w=W*(1-i*.06),f=S.feito[i];if(f){const u=(t-f.t0)/.45,o=u<1?arco({x0:f.x0,y0:f.y0,x1:cx,y1:y,alto:200},u):{x:cx,y};spr(f.k,o.x,o.y,w*(1+(u>1&&u<1.5?Math.sin((u-1)*12)*.05:0)));}else if(i===S.feito.length){g.strokeStyle='rgba(150,95,50,.8)';g.lineWidth=8;g.setLineDash([20,16]);g.beginPath();g.ellipse(cx,y,w*.44,w*.34,0,0,7);g.stroke();g.setLineDash([]);if(S.err>1){g.globalAlpha=.45;spr(q,cx,y,w);g.globalAlpha=1;}}});
  S.sab.forEach((q,i)=>{const x=sorvete.x(i)+(S.nao&&S.nao.k===q&&S.nao.t>t?Math.sin(t*24)*9:0);if(S.err>1&&!S.fim&&q===S.want[S.feito.length])brilho(x,1990,190);spr('prato',x,2070,F.sab===2?400:330);spr(q,x,1990,F.sab===2?290:250);});}};

/* barco com gente: quem vai dentro fica a frente da vela e atras do casco. quem=[[x,k]] em fracoes da largura, ou uma funcao */
function barcoCom(x,y,w,v,quem){const i=img.barco,h=w*i.height/i.width,conves=y-h/2+h*.73;spr('barco',x,y,w,v);g.save();g.beginPath();g.rect(x-w,conves-3000,w*2,3000);g.clip();if(typeof quem==='function')quem(conves);else for(const[a,k,s]of quem)fit(k,x+a*w*v,conves-pe(k,s||w*.42)*.72,s||w*.42);g.restore();}
/* barco a vela: o dedo e o vento */
const barco={
 init(){S.n=0;S.ordem=sorteia(F.bichos);S.am=[];S.il=F.ilhas===2?[{x:265,y:800,k:F.fruta},{x:815,y:800,k:F.outraf}]:[{x:540,y:760}];S.w=F.ilhas===2?sorteia([0,1,Math.random()*2|0]):[0,0,0];S.vt=[];S.vl=1;barco.novo();S.b.y=1900;},
 novo(){S.b={x:540,y:2350,vx:0,vy:0,ent:t};S.err=0;},
 down(p){aponta(p);S.mexeu=0;},
 move(p){if(!S.drag)return;const dx=p.x-S.drag.x,dy=p.y-S.drag.y;segue(p);S.mexeu+=Math.hypot(dx,dy);barco.sopra(dx*2.1,dy*2.1,p);},
 up(){const d=S.drag,b=S.b;larga();if(d&&S.mexeu<60){const a=dist(d,b)||1;barco.sopra((d.x-b.x)/a*520,(d.y-b.y)/a*520,{x:b.x,y:b.y+160});}},
 sopra(vx,vy,p){const b=S.b;if(b.fim||S.wait)return;b.vx+=vx;b.vy+=vy;const v=Math.hypot(b.vx,b.vy);if(v>620){b.vx*=620/v;b.vy*=620/v;}if(t>(S.tic||0)){S.tic=t+.12;S.vt.push({x:p.x,y:p.y,a:Math.atan2(vy,vx),t0:t});tone(rnd(240,300),.2,.03,0,'sine');}},
 cais:i=>({x:S.il[i].x,y:1110}),
 dica(){const b=S.b;if(S.n>=3||b.fim||Math.hypot(b.vx,b.vy)>260)return null;const c=barco.cais(S.w[S.n]),a=dist(c,b)||1,y=Math.min(2050,b.y+60);return{de:{x:b.x,y},para:{x:b.x+(c.x-b.x)/a*330,y:y+(c.y-b.y)/a*330},fant:{k:'barco',s:330}};},
 draw(){faixa(-1000,660,'#8fd6f5','#dff4fb');oval(900,400,95,95,'#ffe27a');faixa(640,5000,'#45bfe2','#1d7fb2');ondas(900,16);
  const b=S.b,duas=F.ilhas===2,quer=S.w[S.n],mais=S.n<3&&!winT;
  S.il.forEach((l,i)=>{if(S.err>1&&i===quer&&mais)brilho(l.x,l.y+60,250);spr('ilha',l.x+(S.nao&&S.nao.i===i&&S.nao.t>t?Math.sin(t*24)*8:0),l.y,duas?480:640);if(l.k){spr('placa',l.x+110,l.y-130,190);fit(l.k,l.x+110,l.y-132,110);}});
  S.am.forEach((a,j)=>{const u=(t-a.t0)/.8,q=arco(a,u);fit(a.k,q.x,q.y-(u>=1?salto(j):0),mix(210,170,lim(u,0,1)));});
  if(mais&&!b.fim){const entra=t-b.ent<1.6;if(entra&&b.y>1900)b.y=Math.max(1900,b.y-380*dt);b.x=lim(b.x+b.vx*dt,190,890);b.y+=b.vy*dt;if(!entra||b.y<1900)b.y=lim(b.y,1060,2000);const e=Math.exp(-1.3*dt);b.vx*=e;b.vy*=e;
   const i=S.wait?-1:S.il.findIndex((l,i)=>dist(b,barco.cais(i))<(duas?180:230));
   if(i===quer){b.fim=t;const l=S.il[i],j=S.am.filter(a=>a.i===i).length;S.am.push({k:S.ordem[S.n],i,t0:t,x0:b.x+60,y0:b.y-90,x1:l.x+[60,-60,170][j]*(duas?.8:1),y1:l.y+40});S.n++;S.err=0;conta(S.n,.8);certo(l.x,l.y,S.n);prox(1.4,()=>S.n>=3?win():barco.novo());}
   else if(i>=0){marca_({x:S.il[i].x,y:S.il[i].y},330);S.nao={i,t:t+.6};b.vx=(540-b.x)*1.4;b.vy=420;nega();}}
  const y=b.y+Math.sin(t*2)*8;if(Math.abs(b.vx)>40)S.vl=b.vx<0?-1:1;if(!winT)oval(b.x,y+150,210,40,'rgba(10,70,110,.25)');g.save();g.translate(b.x,y);g.rotate(b.fim?0:lim(b.vx/620,-1,1)*.14+Math.sin(t*1.7)*.03);if(!winT)barcoCom(0,-30,420,S.vl,!b.fim&&mais?[[.17,S.ordem[S.n],205]]:[]);g.restore();if(!winT)for(const s of[-1,1])oval(b.x+s*170,y+158,54,13,'rgba(255,255,255,.6)');
  if(duas&&!b.fim&&mais){const l=b.x>540?-1:1;pensa(lim(b.x+l*340,190,890),b.y-60,S.il[quer].k,b.x+l*140,b.y-40,130);}
  g.strokeStyle='#fff';g.lineWidth=12;g.lineCap='round';for(const v of S.vt){const k=(t-v.t0)/.8;if(k>=1)continue;g.save();g.translate(v.x,v.y);g.rotate(v.a);g.globalAlpha=(1-k)*.8;g.beginPath();g.moveTo(k*120-70,0);g.lineTo(k*120+70,0);g.moveTo(k*120-30,-44);g.lineTo(k*120+50,-44);g.stroke();g.restore();}g.lineCap='butt';S.vt=S.vt.filter(v=>t-v.t0<.8);if(winT){const Y=1640+Math.sin(t*2)*8;oval(540,Y+310,390,60,'rgba(10,70,110,.25)');barcoCom(540,Y,780,1,c=>cap(620,c+50-300*.71,'happy',300));}}};

/* jogar a bola a quem chama; ela volta */
const AMB=[[200,1330],[540,1180],[880,1330]],BOLA={x:540,y:1940};
const bola={
 init(){S.n=0;S.ks=sorteia(F.bichos).slice(0,3);S.b={...BOLA};S.chama=1;},
 /* o amigo que fica mais na direcao do gesto */
 alvo(a){const v=Math.atan2(a.y-BOLA.y,a.x-BOLA.x),D=AMB.map(([x,y])=>{const u=Math.atan2(y-BOLA.y,x-BOLA.x)-v;return Math.abs(Math.atan2(Math.sin(u),Math.cos(u)));});return D.indexOf(Math.min(...D));},
 rola(i){S.vo={i,t0:t,x0:S.b.x,y0:S.b.y};S.drag=null;pop(620);},
 down(p){if(S.vo)return;const a=perto(AMB.map(([x,y],i)=>({x,y,i})),p,240);if(a)bola.rola(a.i);else if(dist(p,S.b)<260){aponta(p);S.p0={x:p.x,y:p.y};}},
 move(p){if(!segue(p))return;S.b.x=p.x;S.b.y=Math.max(1400,p.y);if(S.b.y<=1570)bola.rola(bola.alvo(p));},
 up(){const d=S.drag;S.drag=null;if(d&&S.p0.y-d.y>60)bola.rola(bola.alvo({x:BOLA.x+d.x-S.p0.x,y:BOLA.y+d.y-S.p0.y}));},
 dica(){if(S.vo)return null;const[x,y]=AMB[S.chama];return{de:S.b,para:{x:mix(S.b.x,x,.75),y:mix(S.b.y,y,.75)}};},
 draw(){const v=S.vo;AMB.forEach(([x,y],i)=>{const c=i===S.chama&&!winT&&!(v&&v.volta),s=i===1?300:330,nao=v&&v.volta&&v.i===i&&v.nao;if(S.err>1&&c)brilho(x,y,200);shadow(x,y+pe(S.ks[i],s),110);fit(S.ks[i],x+(nao?Math.sin(t*20)*7:0),y-(c?Math.abs(Math.sin(t*4.5))*46:0)-salto(i),s);if(c&&!v)pensa(x,y-330,'bola',x,y-150,105);});
  let gira=0;if(v){const u=(t-v.t0)/.9,w=suave(u),[ax,ay]=AMB[v.i];
   if(!v.volta){S.b.x=mix(v.x0,ax,w);S.b.y=mix(v.y0,ay+130,w);gira=u*7;if(u>=1){const ok=v.i===S.chama;v.volta=1;v.nao=!ok;v.t0=t+(ok?.6:.35);v.x0=S.b.x;v.y0=S.b.y;if(ok){S.n++;S.err=0;say('count_'+S.n,true);certo(ax,ay,S.n);if(S.n>=F.r)prox(1,win);}else{marca_({x:ax,y:ay},320);S.err++;tone(tomDe(S.ks[v.i]),.25,.08,0,'sine');}}}
   else if(u>0){S.b.x=mix(v.x0,BOLA.x,w);S.b.y=mix(v.y0,BOLA.y,w);gira=-u*7;if(u>=1){if(!v.nao)S.chama=sorteia([0,1,2].filter(i=>i!==S.chama))[0];S.vo=null;S.idle=t;}}}
  else if(!S.drag){S.b.x+=(BOLA.x-S.b.x)*f_(8);S.b.y+=(BOLA.y-S.b.y)*f_(8);}
  if(!winT){const s=mix(150,250,lim((S.b.y-1100)/850,0,1));if(!S.vo&&!S.drag)brilho(S.b.x,S.b.y,s*.6+Math.sin(t*4)*6);shadow(S.b.x,S.b.y+s*.45,s*.42);spr('bola',S.b.x,S.b.y,s,1,1,gira);}else cacaPe(540,2130,470);}};

/* castelo de areia: virar o balde e enfeitar onde quiser */
const PECAS=['bandeira','concha','estrela','flor'],LUGAR=[[540,960],[280,1480],[790,1480],[540,1380]];
const castelo={
 init(){S.n=0;S.step=0;S.to=[];S.p=PECAS.map((k,i)=>({k,i,x:165+i*250,y:2060,hx:165+i*250,hy:2060,ok:0}));},
 down(p){if(S.step===0){if(p.y>850){const n=S.to.push(t);S.bate=t;tone(200+n*40,.18,.12);if(n>=3)prox(.9,()=>{S.step=1;pop(880);});else S.lock=t+.7;}return;}
  const o=perto(S.p,p,175,o=>!o.ok);if(o){S.drag=o;S.off={x:o.x-p.x,y:o.y-p.y};S.p0={x:p.x,y:p.y};S.mexeu=false;pop(660);return;}
  /* tocar no castelo leva para ali o proximo enfeite */
  const q=S.p.find(o=>!o.ok);if(q&&castelo.dentro(p))castelo.poe(q,p.x,p.y);},
 dentro:p=>p.x>130&&p.x<950&&p.y>800&&p.y<1760,
 poe(o,x,y){o.a={x0:o.x,y0:o.y,x1:x,y1:y,t0:t};castelo.fica(o,x,y);},
 fica(o,x,y){o.ok=t;S.n++;certo(x,y,S.n);if(S.n>=4)prox(1.2,win);},
 move(p){const o=S.drag;if(!o)return;if(dist(p,S.p0)>50)S.mexeu=true;o.x=p.x+S.off.x;o.y=p.y+S.off.y;},
 up(){const o=S.drag;S.drag=null;if(!o)return;if(!S.mexeu)castelo.poe(o,...LUGAR[o.i]);else if(castelo.dentro(o))castelo.fica(o,o.x,o.y);},
 dica(){if(S.step===0)return{de:{x:540,y:1990}};const o=S.p.find(o=>!o.ok);return o&&{de:o,para:{x:LUGAR[o.i][0],y:LUGAR[o.i][1]},fant:{k:o.k,s:180}};},
 draw(){oval(540,1672,430,62,'rgba(120,80,30,.2)');const cai=(i,x,y,w,k)=>{if(S.to.length<=i)return;const q=S.to[i],u=lim((t-q)/.35,0,1),e=t-q-.35,a=e>0&&e<.35?Math.sin(e*18)*.05:0;spr(k,x,mix(y-500,y,u*u),w,1+a,1-a);};
  if(S.step===0&&!S.to.length){g.globalAlpha=.16;spr('castelo',540,1470,780);g.globalAlpha=1;}
  cai(1,215,1310,290,'torre');cai(1,865,1310,290,'torre');cai(2,540,1160,250,'torre');cai(0,540,1470,780,'castelo');
  if(S.step===0){const b=S.bate&&t-S.bate<.5?Math.sin((t-S.bate)*6.28):0;shadow(540,2150,170);spr('balde',540,2000-b*120,330+Math.sin(t*3)*6,1,1,b*2.6);}
  else{if(S.p.some(o=>!o.ok))caixa(540,2065,1040,270,110,'rgba(255,248,231,.85)');for(const o of[...S.p].sort((a,b)=>(a===S.drag)-(b===S.drag))){if(o.a){const q=arco(o.a,(t-o.a.t0)/.6);o.x=q.x;o.y=q.y;}else if(!o.ok&&o!==S.drag){o.x+=(o.hx-o.x)*f_(10);o.y+=(o.hy-o.y)*f_(10);}fit(o.k,o.x,o.y,o===S.drag?230:o.ok?190:180,o.ok?0:Math.sin(t*2+o.hx)*.04);}}
  if(winT)cacaPe(540,2180,430);}};

/* ======== NOITE ======== */
/* veu azul com buracos de luz; nunca fica preto */
let VEU=null;
function escuro(luzes,a){const E=8,X=-1500,Y=-700,W=4080,H=3740;if(!VEU){VEU=document.createElement('canvas');VEU.width=W/E;VEU.height=H/E;}const q=VEU.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,VEU.width,VEU.height);q.fillStyle='rgba(12,18,58,'+a+')';q.fillRect(0,0,VEU.width,VEU.height);q.globalCompositeOperation='destination-out';
 for(const l of luzes){if(l.r<1)continue;const x=(l.x-X)/E,y=(l.y-Y)/E,r=l.r/E,z=q.createRadialGradient(x,y,r*.55,x,y,r);z.addColorStop(0,'#000');z.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=z;q.beginPath();q.arc(x,y,r,0,7);q.fill();}g.drawImage(VEU,X,Y,W,H);}
function luz(x,y,r,a=.3,c='255,233,168'){const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,'rgba('+c+','+Math.min(.95,a)+')');z.addColorStop(1,'rgba('+c+',0)');g.fillStyle=z;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
const zzz=(x,y,i,s=1)=>{for(let j=0;j<2;j++){const k=(t*.3+j*.5+i*.2)%1;g.globalAlpha=Math.sin(k*3.14)*.8;oval(x+k*40*s,y-k*100*s,(9+k*10)*s,(9+k*10)*s,'#fff8e7');g.globalAlpha=1;}};
const ESC=[[240,1120],[800,1080],[290,1640],[810,1700]];
const lanterna={
 init(){S.n=0;S.l={x:500,y:1380};S.alvo={...S.l};const ks=F.cartao?sorteia(F.bichos).slice(0,3):[...sorteia(F.bichos).slice(0,2),'caca'],P=F.cartao?sorteia(ESC):sorteia([ESC[0],ESC[1],ESC[3]]);S.it=ks.map((k,i)=>({k,x:P[i][0],y:P[i][1],s:0}));S.ordem=ks.slice(0,3);},
 down(p){aponta(p);S.alvo={x:p.x,y:p.y};},move(p){if(segue(p))S.alvo={x:p.x,y:p.y};},up:larga,
 quer:()=>F.cartao?S.ordem[S.n]:null,
 dica(){const w=lanterna.quer(),o=S.it.find(o=>!o.ok&&(!w||o.k===w));return o&&dist(S.alvo,o)>100?{de:S.l,para:o,mostra:(x,y)=>luz(x,y,300,.6)}:null;},
 draw(){const l=S.l,w=lanterna.quer();l.x+=(S.alvo.x-l.x)*f_(10);l.y+=(Math.max(380,S.alvo.y)-l.y)*f_(10);
  for(const o of[...S.it].sort((a,b)=>a.y-b.y)){const e=o.ok?t-o.ok:0,j=o.ok?Math.abs(Math.sin(e*5))*50*Math.max(0,1-e/1.4):0,x=o.x+(o.nao>t?Math.sin(t*20)*6:0),lado=o.x<540?-1:1;
   if(o.k!=='caca'){shadow(x,o.y+130,100);fit(o.k,x,o.y-j-salto(o.x),290);}else if(o.ok)cacaPe(x,o.y+150,270);else{const i=img.caca_idle;if(i.width)g.drawImage(i,x-120,o.y-190,240,240*i.height/i.width);}
   fit('planta',o.x+lado*(40+suave(e/.6)*110),o.y+115,250);}
  escuro([{...l,r:360},...S.it.filter(o=>o.ok).map(o=>({x:o.x,y:o.y,r:280*suave((t-o.ok)/.5)}))],.62);luz(l.x,l.y,350,.24);if(S.err>1&&w)for(const o of S.it)if(!o.ok&&o.k===w)luz(o.x,o.y,300+Math.sin(t*3)*20,.55);
  for(const o of S.it){if(o.ok||winT||S.wait)continue;if(dist(o,l)>200){o.s=0;o.viu=0;continue;}o.s+=dt;if(o.s<.35)continue;if(!w||o.k===w){o.ok=t;S.n++;S.err=0;say('count_'+S.n,true);certo(o.x,o.y,S.n);prox(S.n>=3?1.3:.5,S.n>=3?win:()=>{});}else if(!o.viu){o.viu=1;S.err++;o.nao=t+.6,marca_(o);tone(tomDe(o.k),.3,.08,0,'sine');}}
  spr('lanterna',540,2150,170,1,1,Math.atan2(l.y-2230,l.x-540)+1.57);
  if(w&&!winT){const h=chama();caixa(540,390+h,310,290,90,'#fff3cf');fit(w,540,390+h,210);}}};

/* ligar as estrelas: aparece um desenho no ceu */
const CEU={barraca:{p:[[540,820],[880,1480],[200,1480]],s:690,y:1230},pipa:{p:[[540,650],[766,891],[540,1253],[314,891]],s:980,y:1130},casa:{p:[[250,1660],[250,1160],[540,820],[830,1160],[830,1660]],s:800,y:1260},estrela:{p:[[540,740],[750,1560],[190,1060],[890,1060],[330,1560]],s:860,y:1180}};
const liga={
 init(){S.n=0;S.rodada=liga.rodada;liga.rodada();},
 rodada(){S.err=0;S.k=F.des[S.n];S.c=CEU[S.k];S.p=S.c.p.map(([x,y])=>({x,y}));S.i=0;S.fim=0;},
 /* a estrela que pulsa; depois da ultima volta a primeira e fecha o desenho */
 falta:()=>S.fim?null:S.p[S.i%S.p.length],
 down(p){if(!S.fim){aponta(p);liga.ve(p,200);}},move(p){if(segue(p))liga.ve(p,140);},up:larga,
 ve(p,r){const a=liga.falta();if(!a||dist(p,a)>r)return;S.i++;tone(nota(S.i-1),.5,.13,0,'sine');if(S.i<=S.p.length)return;S.fim=t;S.drag=null;certo(540,1200,5);prox(2.6,()=>{S.n++;if(S.n>=F.des.length)win();else liga.rodada();});},
 dica(){const a=liga.falta();return a&&(S.i?{de:S.p[S.i-1],para:a}:{de:a});},
 draw(){escuro([],.35);for(let i=0;i<26;i++)oval(i*.7549%1*1060+10,i*.5698%1*1700+120,4+i%3*2,4+i%3*2,'rgba(255,244,200,'+(.35+Math.sin(t*1.2+i)*.2)+')');
  const e=S.fim?suave((t-S.fim)/.9):0,a=liga.falta();if(S.fim){luz(540,S.c.y,620,.35*e);g.globalAlpha=e;fit(S.k,540,S.c.y-salto(),S.c.s,0,1);g.globalAlpha=1;}
  g.lineCap=g.lineJoin='round';g.globalAlpha=1-e*.75;for(const[c,w]of[['rgba(255,233,168,.35)',34],['#ffe9a8',13]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<S.i;i++){const q=S.p[i%S.p.length];i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y);}if(S.i&&S.drag)g.lineTo(S.drag.x,S.drag.y);g.stroke();}g.globalAlpha=1;g.lineCap='butt';
  S.p.forEach((q,i)=>{const on=i<S.i,pr=q===a;if(pr)luz(q.x,q.y,210+Math.sin(t*3)*20,.6);g.globalAlpha=on||pr?1:.45;spr('estrela',q.x,q.y,(pr?185+Math.sin(t*3)*14:on?150:110)*(1-e*.35),1,1,Math.sin(t+i)*.06);g.globalAlpha=1;});
  cacaPe(540,2200,380);}};

/* a musica dos vaga-lumes: ver, ouvir e repetir */
const VG=[{x:270,y:1010,c:'255,224,92',n:392},{x:800,y:1230,c:'120,210,255',n:523},{x:330,y:1620,c:'255,150,190',n:659}];
const musica={
 init(){S.n=0;S.rodada=musica.rodada;S.luz=[0,0,0];musica.rodada();},
 rodada(){S.err=0;S.fim=0;S.seq=[];for(let i=0;i<F.n[S.n];i++)S.seq.push(sorteia([0,1,2].filter(k=>k!==S.seq[i-1]))[0]);musica.toca(.7);},
 toca(d){S.ini=t+d;S.pos=-1;S.ouve=true;S.i=0;},
 acende(k){S.luz[k]=1;tone(VG[k].n,.7,.16,0,'sine');},
 down(p){if(S.ouve||S.fim)return;const v=perto(VG.map((v,i)=>({i,x:v.x,y:v.y})),p,240);if(!v)return;musica.acende(v.i);if(v.i!==S.seq[S.i]){/* errar nao apaga o que ja foi repetido: o certo volta a brilhar */S.err++;marca_(v,300);prox(.9,()=>musica.acende(S.seq[S.i]));return;}
  if(++S.i>=S.seq.length){S.fim=t;prox(.8,()=>{certo(540,1300,4);prox(1.4,()=>{S.n++;if(S.n>=F.n.length)win();else musica.rodada();});});}},
 dica(){const v=!S.ouve&&!S.fim&&VG[S.seq[S.i]];return v&&{de:{x:v.x,y:v.y+60},mostra:(x,y,k)=>{if(k>.25)luz(v.x,v.y+50,330,1.3-k,v.c);}};},
 /* enquanto a musica toca o ceu escurece e so brilha quem canta; na vez da crianca clareia e todos ganham um anel */
 draw(){S.veu=(S.veu||.3)+((S.ouve?.58:.22)-(S.veu||.3))*f_(5);escuro([],S.veu);const vez=!S.ouve&&!S.fim&&!winT;if(S.ouve&&t>S.ini){const i=Math.floor(t-S.ini);if(i>S.pos){if(i<S.seq.length){S.pos=i;musica.acende(S.seq[i]);}else{S.ouve=false;S.idle=t;}}}
  VG.forEach((v,i)=>{S.luz[i]=Math.max(0,S.luz[i]-dt/.9);const l=suave(S.luz[i]*1.3),x=v.x+Math.sin(t*.9+i*2)*16,y=v.y+Math.sin(t*1.4+i)*18,a=S.err>1&&!S.ouve&&!S.fim&&S.seq[S.i]===i?.3+Math.sin(t*3)*.12:0;luz(x,y+50,270+l*90,.14+l*.8+a+(winT?.35:0),v.c);
   if(vez){g.strokeStyle='rgba('+v.c+',.9)';g.lineWidth=12;g.beginPath();g.arc(x,y,195+Math.sin(t*4)*9,0,7);g.stroke();}g.globalAlpha=S.ouve?.45+.55*Math.min(1,l*3):1;fit('vagalume',x,y-l*20-salto(i),300+l*70,Math.sin(t*1.4+i)*.05);g.globalAlpha=1;luz(x,y+70,105,S.ouve&&l<.05?.35:.95,v.c);});
  /* bolinhas: a musica que tocou fica como modelo (anel da cor) e enche-se com o que ja foi repetido; a da vez salta */
  S.seq.forEach((k,i)=>{const x=440+(i-(S.seq.length-1)/2)*150,viu=!S.ouve||i<=S.pos,feito=S.ouve?i<=S.pos:i<S.i,y=2110-(vez&&i===S.i?Math.abs(Math.sin(t*4))*26:0);oval(x,y,56,56,'rgba(255,248,231,.35)');if(viu){g.strokeStyle='rgb('+VG[k].c+')';g.lineWidth=13;g.beginPath();g.arc(x,y,50,0,7);g.stroke();}if(feito)oval(x,y,40,40,'rgb('+VG[k].c+')');});
  cacaPe(890,2190,330);}};

/* embalar na lua ate adormecer */
const NINA=[330,330,392,330,330,392,330,392,523,494,440,440,392],LAMP={x:880,y:1700};
const embala={
 init(){S.n=0;S.a=.06;S.v=0;S.no=0;S.ordem=sorteia(F.bichos).slice(0,F.r);S.ca=[];embala.novo();},
 novo(){S.sono=0;S.k=S.ordem[S.n];S.ent=t;},
 onde:()=>({x:540-Math.sin(S.a)*1330,y:-320+Math.cos(S.a)*1330}),
 down(p){if(!S.apaga){aponta(p);S.v+=(S.v<0?-1:1)*.15;}else if(dist(p,LAMP)<270){S.noite=t;S.apaga=0;tone(330,.6,.1,0,'sine');prox(1.8,win);}},
 move(p){if(!S.drag)return;S.v=lim(S.v-(p.x-S.drag.x)*.0016,-.9,.9);segue(p);},up:larga,
 dica(){if(S.apaga)return{de:LAMP};if(!S.k||Math.abs(S.v)>.2)return null;const d=S.a<0?-1:1;return{de:{x:540-d*170,y:1150},para:{x:540+d*170,y:1150},gesto:'embala'};},
 dorme(){const p=embala.onde();S.sono=1;S.n++;S.joy=t+1;S.drag=null;S.ca.push({k:S.k,t0:t,x0:p.x,y0:p.y,x1:180+(S.n-1)*(F.r>2?250:300),y1:2050,alto:80});S.k=null;tone(392,1,.1,0,'sine');prox(2,()=>{if(S.n<F.r)embala.novo();else if(F.luz)S.apaga=1;else win();});},
 draw(){escuro([],.25+(S.noite?suave((t-S.noite)/1.6)*.35:0));
  S.v=(S.v-S.a*5.2*dt)*Math.exp(-.28*dt);const a0=S.a,mexe=Math.abs(S.v);S.a=lim(S.a+S.v*dt,-.14,.14);if(Math.abs(S.a)>=.14)S.v*=.5;
  if(a0*S.a<0&&mexe>.07&&!winT&&!S.noite)tone(NINA[S.no++%NINA.length],.8,.11,0,'sine');
  if(S.k){S.sono+=mexe*dt*.55;if(S.sono>=1)embala.dorme();}
  const P=embala.onde();g.save();g.translate(540,-320);g.rotate(S.a);g.strokeStyle='#ffe9a8';g.lineWidth=9;for(const s of[-1,1]){g.beginPath();g.moveTo(s*120,-400);g.lineTo(s*345,1335);g.stroke();}
  if(S.k){const e=suave((t-S.ent)/.6);g.globalAlpha=e;fit(S.sono>.55?S.k+'_dorme':S.k,0,1330-(1-e)*200,350,0,1);g.globalAlpha=1;}spr('lua',0,1500,730);g.restore();
  if(S.k&&S.sono>.55)zzz(P.x+120,P.y-130,0,1.3);
  if(F.luz){if(!S.noite)luz(LAMP.x,LAMP.y-40,430,.5);shadow(880,1830,90);if(S.apaga){g.strokeStyle='rgba(255,233,168,.9)';g.lineWidth=14;g.beginPath();g.arc(880,1700,175+Math.sin(t*4)*10,0,7);g.stroke();}spr('lanterna',880,1700,130);}
  faixa(2130,5000,'rgba(70,90,160,.55)');
  S.ca.forEach((c,i)=>{const u=t-c.t0,q=arco(c,u);shadow(q.x,q.y+92,70);fit(c.k+'_dorme',q.x,q.y+Math.sin(t*1.3+i)*3,mix(350,215,suave(u)),0,1);if(u>1)zzz(q.x+70,q.y-80,i);});
  if(!F.luz)cacaPe(880,2200,340);}};

/* apagar as luzes: cada janela que se apaga, um amigo adormece */
const JAN=[[300,930],[780,930],[300,1470],[780,1470]];
const luzes={
 init(){S.n=0;S.j=sorteia(F.bichos).map((k,i)=>({k,x:JAN[i][0],y:JAN[i][1],off:0}));},
 down(p){const j=perto(S.j,p,270,j=>!j.off);if(!j)return;j.off=t;S.n++;pop([659,587,523,392][S.n-1]);S.joy=t+1;if(S.n>=4)prox(1.6,win);},
 dica(){const j=S.j.find(j=>!j.off);return j&&{de:{x:j.x,y:j.y+60}};},
 draw(){escuro([],.3);g.lineJoin='round';for(const[c,o]of[['#8a4a3a',0],['#b5644c',46]]){g.fillStyle=g.strokeStyle=c;g.lineWidth=50;g.beginPath();g.moveTo(40+o*1.7,620-o*.4);g.lineTo(540,300+o);g.lineTo(1040-o*1.7,620-o*.4);g.closePath();g.fill();g.stroke();}caixa(540,1340,980,1440,50,'#6468a4');
  for(const j of S.j){const e=j.off?suave((t-j.off)/.8):0,w=390,h=420;if(e<1)luz(j.x,j.y,360,.5*(1-e));caixa(j.x,j.y,w+50,h+50,40,'#f0e2c4');g.save();g.beginPath();g.roundRect(j.x-w/2,j.y-h/2,w,h,24);g.clip();g.fillStyle='#ffdf8a';g.fillRect(j.x-w/2,j.y-h/2,w,h);g.fillStyle='rgba(48,60,128,'+e+')';g.fillRect(j.x-w/2,j.y-h/2,w,h);fit(j.off&&e>.3?j.k+'_dorme':j.k,j.x,j.y+h/2-pe(j.k,330)+10-(j.off?0:Math.abs(Math.sin(t*1.6+j.x))*10),330,0,1);g.fillStyle='rgba(24,32,88,'+e*.34+')';g.fillRect(j.x-w/2,j.y-h/2,w,h);g.restore();if(e>=1)zzz(j.x+90,j.y-60,j.x);}
  cacaPe(540,2240,270);}};

const novas={cesto,toca,horta,copos,pesca,pulo,vidro,patinhos,bolhas,sopra,cava,sorvete,barco,bola,castelo,lanterna,liga,musica,embala,luzes};

/* ---- figura no mapa: mostra o gesto, nao so um bicho ---- */
function iconeNovo(F,x,y){const P=(k,a,b,s,r=0,v=1)=>fit(k,x+a,y+b,s,r,0,v),B=F.bichos,ceu=()=>oval(x,y-4,76,76,'#2a3566');switch(F.g){
 case'cesto':P(F.fruta,0,-52,64);if(F.dois)P(F.outraf,-60,-34,50);P('basket',0,34,120);break;
 case'toca':P('toca',0,40,160);P(B[F.escolhe?1:0],0,-22,92);if(F.escolhe)P(B[2],62,-34,50);break;
 case'horta':P('terra',0,62,130);P(F.colhe?'planta':'flor',-22,6,104);if(F.colhe)P(F.fruta,-22,-4,44);P('regador',44,-34,92);break;
 case'copos':P(B[F.n-2],F.n===2?-38:0,40,70);P('copo',F.n===2?-34:0,-26,80,.2);P('copo',50,26,F.n===2?84:66);if(F.n===3)P('copo',-52,26,66);break;
 case'pesca':P('balde',46,26,84);P('rede',-22,-16,112);P(F.cor?'peixe_azul':'peixe',-42,14,62);if(F.cor)P('peixe_rosa',42,-34,52);break;
 case'pulo':P('nenufar',-34,46,84);P('nenufar',46,10,76);P('sapo',-34,14,80);if(F.escolhe)P(F.fruta,48,-6,48);else P('lotus',50,0,46);break;
 case'vidro':{const n=F.janelas===3;caixa(x,y-4,136,142,16,'#a9683a');g.fillStyle='#8fd0ec';g.fillRect(x-56,y-62,112,116);P(B[n?2:0],0,6,96);g.fillStyle='rgba(214,232,240,.85)';g.fillRect(x-56,y-62,n?60:40,116);g.fillRect(x-56,y-62,112,24);if(n){g.fillStyle='#a9683a';g.fillRect(x-5,y-62,10,116);}break;}
 case'patinhos':P('pato',-28,-10,112);P('pato',34,32,54);P('pato',66,44,42);if(F.escondidos)P('nenufar',52,62,70);break;
 case'bolhas':P('concha',-28,20,58);bubble(x-28,y+20,46);P('estrela',36,-32,44);bubble(x+36,y-32,37);break;
 case'sopra':P(B[0],0,0,92);bubble(x,y-4,70);P('mao',48,48,52);break;
 case'cava':oval(x,y+46,72,26,'#d9b271');P(F.acha?'estrela':'concha',-16,20,70);P('pazinha',42,-10,112,.35);break;
 case'sorvete':casca(x,y+(F.sab===3?12:0),F.sab===3?78:88,SAB.slice(0,F.sab));break;
 case'barco':if(F.ilhas===2){P('ilha',-46,-40,66);P('ilha',46,-40,66);P('barco',0,26,92);}else{P('ilha',44,-34,80);P('barco',-18,16,104);}break;
 case'bola':P(B[0],-34,-28,86);P(B[3],44,-28,74);P('bola',6,42,64);break;
 case'castelo':P('torre',-34,-14,74);P('torre',34,-14,74);P('castelo',0,22,124);P('bandeira',2,-46,54);break;
 case'lanterna':ceu();oval(x+14,y-18,52,52,'#ffe9a8');P(B[F.cartao?3:0],14,-14,72);P('lanterna',-40,46,70,.7);break;
 case'liga':{ceu();const q=CEU[F.des[0]].p.map(([a,b])=>[x+(a-540)*.15,y-4+(b-1200)*.13]);g.strokeStyle='#ffe9a8';g.lineWidth=5;g.beginPath();q.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.stroke();q.forEach(([a,b])=>spr('estrela',a,b,30));break;}
 case'musica':ceu();luz(x,y+14,76,.8);P('vagalume',0,-8,108);if(F.n[1]>1)for(const[a,c]of[[-44,'#78d2ff'],[44,'#ff96be']])oval(x+a,y+38,13,13,c);break;
 case'embala':ceu();P(F.luz?'gato_dorme':'urso_dorme',0,-18,84);P('lua',0,28,126);break;
 case'luzes':ceu();for(const[a,b,k]of[[-32,-34,0],[32,-34,1],[-32,30,1],[32,30,0]]){caixa(x+a,y+b,54,56,10,k?'#ffdf8a':'#46508c');P(B[(a>0)+(b>0?2:0)]+(k?'':'_dorme'),a,b+2,44);}break;}}
