if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h);return this;};
const cv=document.getElementById('c'),g=cv.getContext('2d'),note=document.getElementById('err');
/* erro: a crianca nunca ve texto tecnico; o detalhe fica na consola */
let rodou=false;
const aviso=(m='O jogo parou. Toque aqui para recomeçar.',fn=()=>location.reload())=>{note.textContent=m;note.hidden=false;note.onclick=fn;};
/* so na pagina oficial: la o jogo nao abre dentro do site de outra pessoa */
const OFICIAL=/\.github\.io$/.test(location.hostname),ALHEIA=OFICIAL&&top!==self;
onerror=()=>{if(!rodou)aviso();};
const img={};for(const k in ART){img[k]=new Image();img[k].src=ART[k];}
/* ---- som ---- */
let ac,buf={},src=null,queue=[],beat=0,nextT=0;
function audio(){if(navigator.audioSession)navigator.audioSession.type='playback';if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return;}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();
 for(const k in VOICE){const b=atob(VOICE[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const q=ac.decodeAudioData(u.buffer,d=>buf[k]=d,()=>{});if(q)q.catch(()=>{});}
}
function tone(f,dur,vol,when,type){if(!ac)return;const w=when||ac.currentTime,o=ac.createOscillator(),a=ac.createGain();o.type=type||'triangle';o.frequency.value=f;
 a.gain.setValueAtTime(0,w);a.gain.linearRampToValueAtTime(vol,w+.02);a.gain.exponentialRampToValueAtTime(.001,w+dur);o.connect(a).connect(ac.destination);o.start(w);o.stop(w+dur+.05);}
const pop=(f=700)=>{tone(f,.14,.18,0,'sine');if(ac)tone(f*1.5,.16,.12,ac.currentTime+.06,'sine');};
function hush(){queue=[];if(src){src.onended=null;src.stop();src=null;}}
let praiseN=0;const praise=()=>say(['parabens','muito','yes'][praiseN++%3]);
/* fala: o pedido novo corta a fila velha; o que envelheceu na fila nao e dito fora de hora */
function say(k,now){if(now)hush();if(k in VOICE)queue.push({k,t});}
/* com o som parado pelo telemóvel ninguém espera pela voz */
const calado=()=>!src&&!queue.length||!ac||ac.state!=='running';
function pump(){while(queue.length&&(t-queue[0].t>8||(ac&&!(queue[0].k in VOICE))))queue.shift();if(src&&ac.currentTime>src.end){src.onended=null;src=null;}
 if(src||!queue.length||!ac||ac.state!=='running'||!buf[queue[0].k])return;const s=ac.createBufferSource(),k=queue.shift().k;s.k=k;s.buffer=buf[k];s.connect(ac.destination);s.onended=()=>src=null;s.start();s.end=ac.currentTime+s.buffer.duration+.5;src=s;}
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
function cap(x,y,pose,w=560,nua){const e=Math.min(1,(t-enterT)/.5);y+=(1-e)*200-(t-hopT<.6?Math.abs(Math.sin((t-hopT)*10))*55:0);
 const pes=y+w*.71,c=viva(),festa=pose==='happy'&&winT;capAt={x,pes,w,t};
 const bn=boneco();if(bn&&!nua&&!(scene==='jogo'&&F.g==='banho')){desenhaBoneco(bn,x,pes-(festa?Math.abs(Math.sin(t*7))*40:0),w*1.34);return;}
 if(c&&!festa){if(pose==='happy'||pose==='eat')c.humor(pose==='eat'?'mastiga':'ri',.15);if(!nua)veste('atras',x,pes,w,c.P);c.desenha(g,x,pes,w);if(!nua)veste('frente',x,pes,w,c.P);return;}
 const k=festa?'happy':'idle',i=img['caca_'+k];if(!i.width)return;const ww=w*(festa?1.26:1),h=ww*i.height/i.width;
 if(!nua)veste('atras',x,pes,w,null,festa);spr('caca_'+k,x,pes-h/2,ww);if(!nua)veste('frente',x,pes,w,null,festa);}
function star(x,y,r,c){spr('estrela',x,y,r*2.1);}
function card(x,y,w,h){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.roundRect(x-w/2,y-h/2+10,w,h,h/2);g.fill();g.fillStyle='#fff8e7';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h/2);g.fill();}
let parts=[],voa=[];
function burst(x,y,n,cs,up=800){n=Math.min(n,6);up=Math.min(up,350);for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-400,400),vy:-rnd(0,up),life:1.3,r:rnd(9,22),c:cs[i%cs.length]});}
const CONF=['#ffd54f','#ef5350','#42a5f5','#66bb6a','#ab47bc'];
function bubble(x,y,r){spr('bolha',x,y,r*2.15);}
function balloon(x,y,c,s=1){g.strokeStyle='#8a7560';g.lineWidth=5*s;g.beginPath();g.moveTo(x,y+140*s);g.quadraticCurveTo(x+25*Math.sin(t*3+x),y+200*s,x,y+270*s);g.stroke();
 spr('balao_'+c,x,y,236*s);}
/* ---- medidas e ajudantes ---- */
const HOME={x:120,y:170},NAMES=['maca','banana'],BICHOS=['vaca','sapo','pato','porco'];
const f_=k=>1-Math.exp(-dt*k),mix=(a,b,k)=>a+(b-a)*k,sorteia=L=>{L=[...L];for(let i=L.length;i>1;){const j=Math.random()*i--|0;[L[i],L[j]]=[L[j],L[i]];}return L;};
/* o toque sempre pega o item MAIS PERTO do dedo, nunca o primeiro da lista */
function perto(L,p,r,ok){let m=null,d=r;for(const a of L){if(ok&&!ok(a))continue;const q=dist(p,a);if(q<d){d=q;m=a;}}return m;}
const num=(n,x,y,s,c='#7a4a22')=>{g.fillStyle=c;g.textAlign='center';g.font='bold '+s+'px ui-rounded,"SF Pro Rounded",system-ui,sans-serif';g.fillText(n,x,y+s*.36);g.textAlign='left';};
const TROCA={maca:'apple'},nomeSpr=k=>TROCA[k]||k;
/* desenha qualquer coisa cabendo num quadrado de lado s */
function fit(k,x,y,s,rot=0,nu,vira=1){if(k==='turma'){const q=quadro('turma',600,840);g.drawImage(q,x-s*.36,y-s*.5,s*.72,s);return;}
 const i=img[nomeSpr(k)];if(!i||!i.width)return;const e=s/Math.max(i.width,i.height),w=i.width*e,h=i.height*e;g.save();g.translate(x,y);g.rotate(rot);g.scale(vira,1);g.drawImage(i,-w/2,-h/2,w,h);
 const a=!nu&&AMIGO[k];if(a&&uso(a.id))spr(a.k,(a.x-.5)*w,(a.y-.5)*h,a.w*w,1,1,a.r||0);g.restore();}
function caixa(x,y,w,h,r=60,c='#fff8e7',b){g.fillStyle='rgba(60,35,15,.18)';g.beginPath();g.roundRect(x-w/2,y-h/2+12,w,h,r);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fill();if(b){g.strokeStyle=b;g.lineWidth=12;g.stroke();}}
const pe=(k,s)=>{const i=img[nomeSpr(k)];return i&&i.width?s*.5*i.height/Math.max(i.width,i.height):s*.5;};
function brilho(x,y,r){oval(x,y,r,r,'rgba(255,236,120,.6)');}
/* ---- o que fica guardado no aparelho ---- */
const CHAVE='passeio-caca-1';
let SAVE={f:[],itens:[],uso:[]};
/* ---- loja: 20 itens, 39 estrelas (loja.md) ---- */
const LOJA=[
 {id:'laco',p:0,e:1,g:'cabeca',k:'laco'},{id:'bone',p:0,e:1,g:'cabeca',k:'bone'},{id:'palha',p:0,e:2,g:'cabeca',k:'palha'},{id:'coroa',p:0,e:3,g:'cabeca',k:'coroa'},
 {id:'lenco',p:1,e:1,g:'pescoco',k:'lenco'},{id:'oculos',p:1,e:2,g:'rosto',k:'oculos'},{id:'cachecol',p:1,e:2,g:'pescoco',k:'cachecol'},{id:'capa',p:1,e:3,g:'costas',k:'capa'},
 {id:'azul',p:2,e:1,g:'cor',k:'carro_azul'},{id:'amarelo',p:2,e:2,g:'cor',k:'carro_amarelo'},{id:'baloes',p:2,e:2,g:'baloes',k:'balao_vermelho'},{id:'bandeira',p:2,e:2,g:'bandeira',k:'bandeira'},
 {id:'bola',p:3,e:1,g:'bola',k:'bola'},{id:'toalha',p:3,e:2,g:'toalha',k:'toalha_azul'},{id:'pipa',p:3,e:3,g:'pipa',k:'pipa'},{id:'barraca',p:3,e:3,g:'barraca',k:'barraca'},
 {id:'flor',p:4,e:2,g:'vaca',k:'florcabeca'},{id:'chapeu',p:4,e:2,g:'pato',k:'chapeu_pato'},{id:'gravata',p:4,e:2,g:'sapo',k:'gravata'},{id:'lencop',p:4,e:2,g:'porco',k:'lenco_porco'},
 /* bonecos: quem estiver escolhido passeia no lugar da Caca */
 {id:'coelho',p:5,e:2,g:'boneco',k:'coelho'},{id:'gato',p:5,e:2,g:'boneco',k:'gato'},{id:'urso',p:5,e:3,g:'boneco',k:'urso'},{id:'panda',p:5,e:3,g:'boneco',k:'panda'}];
const ITEM=Object.assign(Object.create(null),Object.fromEntries(LOJA.map(i=>[i.id,i])));/* sem prototipo: 'constructor' nao e item */
/* le o guardado; serve tambem para trazer o que outra aba gravou. Estrela ganha nunca diminui. Devolve se algo mudou */
let gravou=true;
const lista=v=>Array.isArray(v)?v:[];/* save editado a mao: o que nao for lista conta como vazio */
function le(){if(!gravou)return false;try{const s=JSON.parse(localStorage.getItem(CHAVE)||'null');if(!s)return false;const antes=JSON.stringify(SAVE);
 const n=new Set(lista(s.f).filter(i=>Number.isInteger(i)&&i>=0&&i<50));let ok=[];for(let i=0;i<50&&n.has(i);i++)ok.push(i);const falta=ok.length<SAVE.f.length;if(falta)ok=SAVE.f;
 let e=ok.length;const it=[...new Set(lista(s.itens))].filter(i=>typeof i==='string'&&ITEM[i]&&(e-=ITEM[i].e)>=0),gs={},us=[...new Set(lista(s.uso))].filter(i=>it.includes(i)&&!gs[ITEM[i].g]&&(gs[ITEM[i].g]=1));
 SAVE={f:ok,itens:it,uso:us};if(falta)guarda();return JSON.stringify(SAVE)!==antes;}catch(_){return false;}}
le();
function guarda(){try{localStorage.setItem(CHAVE,JSON.stringify(SAVE));gravou=true;}catch(_){gravou=false;}}
/* PROVA: item que a crianca esta experimentando e ainda NAO comprou */
let PROVA=null;
const uso=id=>PROVA?id===PROVA||SAVE.uso.includes(id)&&ITEM[id].g!==ITEM[PROVA].g:SAVE.uso.includes(id),tem=id=>SAVE.itens.includes(id),feita=n=>SAVE.f.includes(n),livre=n=>n===0||feita(n-1),saldo=()=>SAVE.f.length-SAVE.itens.reduce((a,i)=>a+ITEM[i].e,0);
function usa(id){SAVE.uso=SAVE.uso.filter(i=>ITEM[i].g!==ITEM[id].g);SAVE.uso.push(id);guarda();}
function tira(id){SAVE.uso=SAVE.uso.filter(i=>i!==id);guarda();}
function compra(id){if(tem(id)||saldo()<ITEM[id].e)return false;SAVE.itens.push(id);usa(id);return true;}
function vende(id){if(!tem(id))return false;SAVE.itens=SAVE.itens.filter(i=>i!==id);tira(id);return true;}
/* ---- roupa: acompanha a malha viva (cabeca gira, corpo respira) ---- */
const PECA={laco:{t:1,x:330,y:52,w:176,r:.28},bone:{t:1,x:220,y:14,w:236,r:-.1},palha:{t:1,x:224,y:34,w:380,r:-.1},coroa:{t:1,x:222,y:50,w:290,r:-.12},oculos:{t:1,x:240,y:150,w:372,r:-.135},
 lenco:{x:248,y:415,w:366},cachecol:{x:248,y:432,w:372},capa_no:{x:248,y:392,w:352}};
function veste(camada,x,pes,w,P,festa){if(!SAVE.uso.length&&!PROVA)return;P=P||{sy:1,inc:0,gira:0,cx:0,cy:0};const s=w/492;
 const poe=(k,cab)=>{const p=PECA[k];g.save();
  if(cab){if(festa){g.translate(292,145);g.rotate(-.126);g.translate(-240,-152);}else{g.translate(P.cx+246,P.cy+372);g.rotate(P.gira);g.translate(-246,-372);}}
  else if(festa)g.translate(70,-6);else g.translate(P.cx*.35,P.cy*.35);
  spr(k,p.x,p.y,p.w,1,1,p.r||0);g.restore();};
 g.save();g.translate(x,pes);
 if(festa){const e=w*1.26/605;g.scale(e,e);g.translate(-302.5,-715);}else{g.scale(s,s);g.transform(1/P.sy,0,-P.sy*P.inc,P.sy,0,0);g.translate(-246,-696);}
 if(camada==='atras'){if(uso('capa'))spr('capa',festa?318:248,528,festa?600:610);}
 else{if(uso('capa'))poe('capa_no');for(const k of['lenco','cachecol'])if(uso(k))poe(k);if(uso('oculos'))poe('oculos',1);for(const k of['laco','bone','palha','coroa'])if(uso(k))poe(k,1);}
 g.restore();}
/* onde vestir cada boneco (fracoes da arte): x e largura da cabeca, topo, olhos, pescoco */
const BONECO={coelho:{x:.5,w:.80,topo:.29,olho:.47,pesc:.63},gato:{x:.41,w:.70,topo:.14,olho:.32,pesc:.54},urso:{x:.5,w:.88,topo:.09,olho:.31,pesc:.53},panda:{x:.5,w:.88,topo:.09,olho:.31,pesc:.53}};
const boneco=()=>Object.keys(BONECO).find(uso);
function desenhaBoneco(id,x,pes,h){const i=img[id],b=BONECO[id];if(!i||!i.width)return;const w=h*i.width/i.height,hw=w*b.w,k=hw/330,cx=(b.x-.5)*w;
 g.save();g.translate(x,pes);const r=1+Math.sin(t*2.2)*.012;g.scale(2-r,r);
 if(uso('capa'))spr('capa',cx,(b.pesc-1)*h+hw*.55,hw*1.55);
 g.drawImage(i,-w/2,-h,w,h);
 for(const n of['lenco','cachecol'])if(uso(n))spr(n,cx,(b.pesc-1)*h+18*k,PECA[n].w*k*.92);
 if(uso('oculos'))spr('oculos',cx,(b.olho-1)*h,hw*1.08);
 for(const n of['laco','bone','palha','coroa'])if(uso(n)){const p=PECA[n];spr(n,cx+(p.x-232)*k,(b.topo-1)*h+(p.y-26)*k,p.w*k,1,1,p.r);}
 g.restore();}
const AMIGO={vaca:{id:'flor',k:'florcabeca',x:.74,y:.13,w:.27},pato:{id:'chapeu',k:'chapeu_pato',x:.47,y:.035,w:.46},sapo:{id:'gravata',k:'gravata',x:.5,y:.575,w:.36},porco:{id:'lencop',k:'lenco_porco',x:.44,y:.63,w:.6}};
/* ---- estado e passagem de cena ---- */
let scene='start',S={},F={},N=0,winT=0,carPos=null,ultima=null;
/* sair no meio do banho nao pode deixar a lama grudada nas outras fases */
function secaCaca(){const c=VIVA;if(!c)return;c.pele.getContext('2d').clearRect(0,0,492,702);c.sujou();c.molhado=0;}
function go(id,x){PROVA=null;if(scene==='jogo'&&F.g==='banho')secaCaca();hush();Voz.para();parts=[];MARCAS=[];voa=[];scene=id;enterT=t;winT=0;pid=null;S={idle:t,err:0,nag:0,lock:0,ev:0,er:0,tq:0};
 if(id==='jogo'){N=x;F=FASES[x];SC[F.g].init();}else if(id==='map')mapInit(x);else if(id==='loja')lojaInit();else if(id==='fim')say('parabens');else if(id==='letras')letras.init(x);else if(id==='licao')licao.init(x);}
/* a estrela e guardada na hora em que a fase acaba, antes de qualquer animacao */
function win(){if(winT)return;winT=t+2.6;S.wt=t;S.drag=null;S.nova=!feita(N);if(S.nova){SAVE.f.push(N);guarda();}ultima=N;say('done');burst(540,900,6,CONF);[523,659,784,1047].forEach((q,i)=>ac&&tone(q,.4,.1,ac.currentTime+i*.12));}
/* proxima rodada so depois que a voz terminou: pedido e figura chegam juntos */
const prox=(s,fn)=>{S.wait={t:t+s,fn};};
const nomeia=k=>{k=k.replace('balao_','');return 'is_'+k in VOICE?'is_'+k:null;},cade=k=>'find_'+k.replace('balao_','');
const TOM={},tomDe=k=>TOM[k]||(TOM[k]=[523,659,784,587,698,880,440][Object.keys(TOM).length%7]);
const diz=k=>{const v=nomeia(k);if(v)say(v,true);else tone(tomDe(k),.3,.14,0,'sine');};
function errou(k){S.err++;S.lock=t+.3;tone(294,.28,.09,0,'sine');if(k){const v=nomeia(k);if(v)say(v,true);}}
const capM=pose=>{shadow(540,882,150);cap(540,624,pose||(winT||S.joy>t?'happy':'idle'),360);},capG=pose=>{shadow(540,1100,210);cap(540,750,pose||(winT||S.joy>t?'happy':'idle'),500);};
const fimRodada=n=>{S.n++;S.joy=t+1.6;if(S.n>=n)win();else{praise();prox(1.4,S.rodada);}};
const pos=n=>({2:[[290,1520],[790,1520]],3:[[270,1390],[810,1390],[540,1870]],4:[[280,1370],[800,1370],[280,1880],[800,1880]],6:[[210,1370],[540,1370],[870,1370],[210,1870],[540,1870],[870,1870]]})[n];

/* ==== MESA: arrastar com justica (serve a 9 brincadeiras) ====
   pega o mais perto; ao soltar vale o alvo mais perto da peca, certo ou errado; fora de todos, a peca volta para casa.
   Tambem funciona com dois toques: toca na peca, toca no lugar. */
const aberto=a=>(a.n||0)<(a.cap||1);
const mesa={
 poe(it,al,o={}){S.it=it.map(i=>({s:230,hx:i.x,hy:i.y,em:null,...i}));S.al=al.map(a=>({n:0,cap:1,...a}));S.sel=null;S.drag=null;S.err=0;S.ra=o.ra||270;S.rp=o.rp||185;S.um=o.um;S.t0=t;},
 down(p){const i=perto(S.it,p,S.rp,i=>!i.em);if(i){S.drag=i;S.off={x:i.x-p.x,y:i.y-p.y};S.p0=p;S.mexeu=false;S.ts=t;if(S.pega)S.pega(i);else pop(660);return;}
  const a=perto(S.al,p,S.ra,aberto);if(a&&S.sel){const s=S.sel;S.sel=null;mesa.solta(s,a);}else if(S.toca)S.toca(p);},
 move(p){if(!S.drag)return;if(dist(p,S.p0)>50)S.mexeu=true;S.drag.x=p.x+S.off.x;S.drag.y=p.y+S.off.y;},
 up(){const i=S.drag;S.drag=null;if(!i)return;if(!S.mexeu){if(S.um)mesa.solta(i,S.al[0]);else S.sel=S.sel===i?null:i;return;}S.sel=null;const a=perto(S.al,i,S.ra,aberto);if(a)mesa.solta(i,a);},
 solta(i,a){if(!aberto(a))return;if(i.q===a.q){i.ord=a.n++;i.em=a;i.tin=t;pop(880);S.certo(i,a);}else{a.nao=t+.6;marca_(i);S.sel=null;if(S.errado)S.errado(i,a);else errou(i.k);}},
 anda(){for(const i of S.it)if(i!==S.drag){const d=i.em?i.em.lugar?i.em.lugar(i):i.em:{x:i.hx,y:i.hy};i.x+=(d.x-i.x)*f_(11);i.y+=(d.y-i.y)*f_(11);i.z=mix(i.z||1,i.em&&i.em.zoom||1,f_(10));}else i.z=mix(i.z||1,1.12,f_(12));},
 itens(des,frente){const den=i=>frente&&i.em&&t-i.tin>.3,L=S.it.filter(i=>i!==S.drag&&den(i)),k=L.length;L.push(...S.it.filter(i=>i!==S.drag&&!den(i)));if(S.drag)L.push(S.drag);if(frente&&!k)frente();for(const[n,i]of L.entries()){if(frente&&k&&n===k){frente();}const e=Math.min(1,Math.max(0,(t-S.t0-S.it.indexOf(i)*.07)/.3)),b=S.sel===i?1.1+Math.sin(t*8)*.05:1;if(S.sel===i)brilho(i.x,i.y,i.s*.68);if(!i.em&&i.e===undefined)shadow(i.x,i.y+pe(i.k,i.s),i.s*.36);(des||mesa.um)(i,i.s*i.z*b*e);}if(frente&&k&&k===L.length)frente();},
 um(i,s){fit(i.k,i.x,i.y,s,0,i.nu);},
 dica(){const i=S.it.find(i=>!i.em&&S.al.some(a=>aberto(a)&&a.q===i.q));return i&&{de:i,para:S.al.find(a=>aberto(a)&&a.q===i.q),fant:F.g==='puzzle'?null:{k:i.k,s:i.s*.85}};},
 treme:a=>a.nao>t?Math.sin(t*26)*9:0};
const BORDA=[[-.52,-.02],[-.44,.07],[0,.18],[.3,.1],[.5,-.05],[.52,.6],[-.52,.6]];
function cestaFrente(x,y,w){g.save();g.beginPath();BORDA.forEach(([a,b],i)=>i?g.lineTo(x+a*w,y+b*w):g.moveTo(x+a*w,y+b*w));g.clip();spr('basket',x,y,w);g.restore();}
const daMesa=o=>({down:mesa.down,move:mesa.move,up:mesa.up,dica:mesa.dica,...o});

/* 1. achar o bicho pela voz (nome ou som) */
const bicho={
 init(){S.n=0;S.ordem=sorteia(F.bichos||BICHOS).slice(0,F.r);S.amigos=[];S.rodada=bicho.rodada;bicho.rodada();},
 pede(now){say((F.som?'som_':'find_')+S.want,now);},
 rodada(){S.want=S.ordem[S.n];S.err=S.nag=0;S.idle=t;const ks=sorteia([S.want,...sorteia((F.bichos||BICHOS).filter(k=>k!==S.want)).slice(0,F.op-1)]),P=sorteia(pos(F.op));S.b=ks.map((k,i)=>({k,x:P[i][0],y:P[i][1],t0:t+i*.08,ok:0,nao:0}));bicho.pede(true);},
 down(p){const b=perto(S.b,p,235);if(!b){if(p.y<1100)bicho.pede(true);return;}
  if(b.k===S.want){b.ok=t;S.joy=t+2.4;S.ganhou=b;burst(b.x,b.y,6,CONF);say('som_'+b.k,true);say('is_'+b.k);if(!('is_'+b.k in VOICE))pop(1175);prox(1.4,()=>{S.amigos.push({k:b.k,x:b.x,y:b.y});S.n++;S.b=[];if(S.n>=F.r)win();else{if(S.n%2===0)praise();bicho.rodada2();}});}
  else{b.nao=t+.6,marca_(b,F.g==='intruso'?300:370);S.err++;S.lock=t+.3;if(!nomeia(b.k))tone(294,.28,.09,0,'sine');say('is_'+b.k,true);bicho.pede();}},
 rodada2(){if(calado())bicho.rodada();else prox(.1,bicho.rodada);},
 dica(){const b=S.b.find(b=>b.k===S.want);return b&&{de:b};},
 draw(){const A=[[170,960],[910,960],[330,1060],[750,1060]];capG();
  if(F.ve||S.nag||S.err){const h=chama('ve');caixa(540,250+h,230,210,90);fit(S.want,540,250+h,160);}else if(F.som){caixa(540,250,230,210,90);num('?',540,250,150,'#c62828');}
  S.amigos.forEach((a,i)=>{a.x+=(A[i][0]-a.x)*f_(4);a.y+=(A[i][1]-a.y)*f_(4);shadow(a.x,a.y+95,70);fit(a.k,a.x,a.y-(winT?Math.abs(Math.sin(t*7+i))*30:0),200);});
  for(const b of S.b){const e=Math.max(0,Math.min(1,(t-b.t0)/.3)),j=b.ok?Math.abs(Math.sin((t-b.ok)*5))*70*Math.max(0,1-(t-b.ok)/2.2):0,x=b.x+(b.nao>t?Math.sin(t*22)*9:0);
   if(S.err>1&&b.k===S.want)brilho(x,b.y,215);shadow(b.x,b.y+175,130);g.globalAlpha=S.ganhou===b||!S.wait?1:.45;fit(b.k,x,b.y-j,370*e);g.globalAlpha=1;}}};

/* 2. dar a fruta que a Caca pede */
const BOCA={x:540,y:880},dar=daMesa({
 init(){const L=F.frutas||NAMES;S.n=0;S.ordem=[];while(S.ordem.length<F.r){const k=L[Math.random()*2|0],n=S.ordem.length;if(n>1&&S.ordem[n-1]===k&&S.ordem[n-2]===k)continue;S.ordem.push(k);}if(new Set(S.ordem).size<2)S.ordem[F.r-1]=L.find(k=>k!==S.ordem[0]);S.rodada=dar.rodada;dar.rodada();},
 rodada(){S.want=S.ordem[S.n];S.nag=0;S.idle=t;S.come=null;const ks=sorteia(F.extra?[...(F.frutas||NAMES),F.extra]:F.frutas||NAMES),x=ks.length===3?[210,540,870]:[290,790];mesa.poe(ks.map((k,i)=>({k,q:k,x:x[i],y:1800,s:ks.length===3?270:330})),[{q:S.want,...BOCA,zoom:.35}],{ra:470,rp:215,um:true});
  S.toca=p=>{if(p.y<1300)say(cade(S.want),true);};say(cade(S.want),true);
  S.certo=()=>{S.come=t;say('yum',true);prox(1.9,()=>fimRodada(F.r));};S.errado=i=>{errou(i.k);say(cade(S.want));};},
 draw(){mesa.anda();shadow(540,1220,240);cap(540,850,S.come&&t-S.come<2?'eat':winT||S.joy>t?'happy':'idle',600);
  if(!F.ouvir||S.nag||S.err){const h=chama();caixa(540,250+h,270,220,100);fit(S.want,540,250+h,165);}
  mesa.itens((i,s)=>{if(i.em&&t-i.tin>1)return;if(S.err>1&&i.q===S.want&&!i.em)brilho(i.x,i.y,s*.62);fit(i.k,i.x,i.y,s*(i.em?Math.max(0,1-(t-i.tin)):1),Math.sin(t*2+i.hx)*.05);});}});

/* 3. contar para dentro da cesta */
const contar=daMesa({
 init(){S.n=0;S.rodada=contar.rodada;contar.rodada();},
 pede(now){const w=S.want,n=S.al[0].n;if(F.fruta){say('count_'+w,now);return;}if(n&&n<w&&w<4)say('more_'+w,now);else if(w<4)say('ask_'+w,now);else{say('find_maca',now);say('count_'+w);}},
 rodada(){S.want=F.r[S.n];S.nag=0;S.idle=t;const m=F.maca,P=sorteia([[170,1690],[420,1760],[670,1690],[910,1770],[190,2040],[440,2110],[690,2040],[920,2120]].slice(0,m+F.outra));
  mesa.poe(P.map(([x,y],i)=>({k:i<m?F.fruta||'maca':F.outraf||'banana',q:i<m?'maca':'banana',x,y,s:205})),[{q:'maca',x:540,y:1340,cap:S.want,zoom:.72,lugar:i=>({x:540+[0,-82,82,-42,42][i.ord],y:1378-(i.ord>2?72:0)})}],{ra:400,rp:150,um:true});
  S.certo=(i,a)=>{say('count_'+a.n,true);if(a.n===S.want)prox(.8,()=>fimRodada(F.r.length));};S.errado=i=>{errou(i.k);if(!F.fruta)say('find_maca');};S.toca=p=>{if(p.y<1150)contar.pede(true);};contar.pede(true);},
 draw(){mesa.anda();capM();const w=S.want,n=S.al[0].n,W=w*112+190,x=540-W/2;caixa(540,190,W,170,80);for(let i=0;i<w;i++){g.globalAlpha=i<n?1:.38;fit(F.fruta||'maca',x+85+i*112,190,100);}g.globalAlpha=1;num(w,x+W-85,192,130,'#c62828');
  shadow(540,1500,220);spr('basket',540,1340,470);mesa.itens(null,()=>cestaFrente(540,1340,470));}});

/* 4. baloes: um por cor, todos de uma cor, ou na ordem do cartao */
const CORES=['azul','vermelho','amarelo'],RESPINGO={azul:['#1565c0','#90caf9'],vermelho:['#c62828','#ff8a80'],amarelo:['#f9a825','#fff59d']};
const balao={
 init(){S.n=0;S.ordem=sorteia(CORES).concat(sorteia(CORES));if(S.ordem[2]===S.ordem[3])S.ordem.push(S.ordem.splice(3,1)[0]);S.rodada=balao.rodada;balao.rodada();},
 rodada(){S.err=S.nag=0;S.idle=t;S.i=0;let cs;if(F.modo==='ordem'){S.seq=sorteia(CORES).slice(0,F.op[S.n]);cs=sorteia(CORES);if(S.n)cs=sorteia([...CORES,...CORES]);}else{S.seq=[S.ordem[S.n]];const o=sorteia(CORES.filter(c=>c!==S.seq[0]));cs=F.modo==='todos'?sorteia([...CORES,...CORES]):sorteia([S.seq[0],...o.slice(0,F.op-1)]);}
  S.b=cs.map((c,i)=>{const P=pos(cs.length)[i];return{c,x:P[0],hy:P[1]-60,y:2500+i*50,nao:0};});balao.quer();},
 quer(){S.want=S.seq[S.i];say(cade(S.want),true);},
 down(p){const b=perto(S.b,p,215);if(!b){if(p.y<1100)say(cade(S.want),true);return;}
  if(b.c===S.want){S.b=S.b.filter(q=>q!==b);burst(b.x,b.y,6,RESPINGO[b.c]);pop(1050);S.joy=t+1.4;say('is_'+b.c,true);if(F.modo==='todos'&&S.b.some(q=>q.c===S.want))return;S.i++;if(S.i<S.seq.length)prox(.5,balao.quer);else prox(.6,()=>fimRodada(F.r));}
  else{b.nao=t+.6,marca_(b,F.g==='intruso'?300:370);S.err++;S.lock=t+.3;say('is_'+b.c,true);say(cade(S.want));}},
 dica(){const b=S.b.find(b=>b.c===S.want);return b&&{de:b};},
 draw(){capG();const q=S.seq,W=q.length*170+90;const h=chama();caixa(540,240+h,W,250,100);q.forEach((c,i)=>{const x=540+(i-(q.length-1)/2)*170;if(i===S.i&&q.length>1)brilho(x,240,95);g.globalAlpha=i<S.i?.25:1;balloon(x,210+h,c,.55);g.globalAlpha=1;});
  for(const b of S.b){b.y+=(b.hy-b.y)*f_(3);const x=b.x+(b.nao>t?Math.sin(t*22)*10:Math.sin(t*1.3+b.x)*5),y=b.y+Math.sin(t*1.8+b.x)*7;if(S.err>1&&b.c===S.want)oval(x,y,165,185,'rgba(255,255,255,.55)');balloon(x,y,b.c,1.08);}}};

/* 5. memoria */
const memo={
 init(){const ks=F.k||sorteia(F.bichos||BICHOS).slice(0,F.p),P={2:[[290,1290],[790,1290],[290,1790],[790,1790]],3:[[290,1170],[790,1170],[290,1570],[790,1570],[290,1970],[790,1970]],4:[[210,1190],[540,1190],[870,1190],[375,1560],[705,1560],[210,1930],[540,1930],[870,1930]]}[ks.length];S.s=[0,0,440,380,320][ks.length];
  S.c=sorteia([...ks,...ks]).map((k,i)=>({k,x:P[i][0],y:P[i][1],up:true,done:false,f:1}));S.open=[];S.espia=t+2.4;S.back=0;},
 down(p){if(S.espia&&t-enterT>.8)S.espia=t-.01;if(S.back||S.espia)return;if(S.demo){S.demo=0;for(const c of S.par)c.up=false;}const c=perto(S.c,p,S.s*.62,c=>!c.up);if(!c)return;c.up=true;S.open.push(c);pop(700);const som=k=>'som_'+k in VOICE?say('som_'+k,true):diz(k);
  if(S.open.length<2){som(c.k);return;}const[a,b]=S.open;if(a.k===b.k){a.done=b.done=true;a.ok=b.ok=t;S.open=[];burst(b.x,b.y,6,CONF);diz(b.k);S.joy=t+1.5;if(S.c.every(q=>q.done))prox(.6,win);}else{som(c.k);S.err++;marca_(a,S.s);marca_(b,S.s);S.back=t+1.7;}},
 /* depois de espreitar, duas cartas iguais viram sozinhas e voltam: e isto que se procura. Um toque salta a mostra */
 mostra(){const e=t-S.demo,[a,b]=S.par;a.up=e>.5&&e<2.6;b.up=e>1.2&&e<2.6;const s=(e>.5)+(e>1.2)+(e>2.6);if(s>(S.ds||0)){S.ds=s;tone([600,760,480][s-1],.14,.12,0,'sine');}if(e>2.9){S.demo=0;S.idle=t;}},
 dica(){if(S.espia||S.back||S.demo)return null;const o=S.open[0],c=o?S.c.find(c=>!c.up&&c.k===o.k):S.c.find(c=>!c.up);return c&&{de:c};},
 draw(){capM();if(S.espia&&t>S.espia){S.espia=0;for(const c of S.c)c.up=false;pop(500);const a=S.c[0];S.par=[a,S.c.find(c=>c!==a&&c.k===a.k)];S.demo=t;}if(S.demo)memo.mostra();
  for(const c of S.c){c.f+=((c.up?1:0)-c.f)*f_(9);const w=Math.max(.05,Math.abs(c.f*2-1)),j=c.ok&&t-c.ok<.8?Math.sin((t-c.ok)*8)*14:0;if(S.demo&&S.par.every(q=>q.up)&&c.up)brilho(c.x,c.y,S.s*.6);shadow(c.x,c.y+S.s*.47,S.s*.36);g.save();g.translate(c.x,c.y-Math.abs(j));g.scale(w,1);spr('placa',0,0,S.s);if(c.f>.5)fit(c.k,0,0,S.s*.62);else num('?',0,0,S.s*.42,'#c62828');g.restore();}
  if(S.back&&t>S.back){S.back=0;for(const c of S.open)c.up=false;S.open=[];}}};

/* 6. cada um na sua sombra */
const SIL={};function sil(k){k=nomeSpr(k);const i=img[k];if(!SIL[k]&&i.width){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const q=c.getContext('2d');q.drawImage(i,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#4a3426';q.fillRect(0,0,c.width,c.height);SIL[k]=c;}return SIL[k];}
function sombraDe(k,x,y,s,a=.62){const c=sil(k);if(!c)return;const e=s/Math.max(c.width,c.height);g.globalAlpha=a;g.drawImage(c,x-c.width*e/2,y-c.height*e/2,c.width*e,c.height*e);g.globalAlpha=1;}
const sombra=daMesa({
 init(){S.n=0;S.rodada=sombra.rodada;sombra.rodada();},
 rodada(){S.nag=0;S.idle=t;const ks=sorteia(F.r[S.n]),n=ks.length,A={2:[[290,1220],[790,1220]],3:[[205,1210],[540,1210],[875,1210]],4:[[290,1090],[790,1090],[290,1470],[790,1470]]}[n],B={2:[[290,1860],[790,1860]],3:[[205,1840],[540,1900],[875,1840]],4:[[290,1850],[790,1850],[290,2130],[790,2130]]}[n];S.s={2:400,3:320,4:340}[n];
  mesa.poe(sorteia(ks).map((k,i)=>({k,q:k,x:B[i][0],y:B[i][1],s:S.s*(n===4?.7:.74)})),ks.map((k,i)=>({q:k,x:A[i][0],y:A[i][1],zoom:n===4?1:.95})),{ra:S.s*.68});
  S.pega=i=>{if('som_'+i.k in VOICE)say('som_'+i.k,true);else tone(tomDe(i.k),.25,.12,0,'sine');};S.certo=i=>{diz(i.k);S.joy=t+1;if(S.it.every(i=>i.em))prox(.7,()=>fimRodada(F.r.length));};},
 draw(){mesa.anda();capM();for(const a of S.al){const x=a.x+mesa.treme(a);if(S.err>1&&S.drag&&S.drag.q===a.q)brilho(x,a.y,S.s*.56);spr('placa',x,a.y,S.s);if(!a.n)sombraDe(a.q,x,a.y,S.s*.66);}mesa.itens();}});

/* 7. cada amigo quer uma fruta */
const feira=daMesa({
 init(){S.n=0;S.rodada=feira.rodada;feira.rodada();},
 rodada(){S.nag=0;S.idle=t;const L=F.frutas||NAMES,w=sorteia(L),b=sorteia(F.bichos||BICHOS).slice(0,2),f=sorteia(L);mesa.poe(f.map((k,i)=>({k,q:k,x:290+i*500,y:1930,s:270})),b.map((k,i)=>({k,q:w[i],x:270+i*540,y:1400,zoom:.6,lugar:()=>({x:270+i*540,y:1520})})),{ra:330});
  S.certo=(i,a)=>{a.feliz=t+2;say('yum',true);if(S.it.every(i=>i.em))prox(1.2,()=>fimRodada(F.r));};S.pega=i=>diz(i.k);S.toca=p=>{const a=perto(S.al,p,300,aberto);if(a){if(cade(a.q)in VOICE)say(cade(a.q),true);else diz(a.q);}};say(cade(w[0]),true);},
 draw(){mesa.anda();capM();for(const a of S.al){const x=a.x+mesa.treme(a);shadow(a.x,a.y+190,150);fit(a.k,x,a.y-(a.feliz>t?Math.abs(Math.sin(t*7))*40:0),390);if(!a.n){const h=chama();caixa(a.x,a.y-330+h,220,190,85);oval(a.x,a.y-215,20,16,'#fff8e7');fit(a.q,a.x,a.y-330+h,135);}}mesa.itens((i,s)=>{if(!i.em||i.em.feliz>t)fit(i.k,i.x,i.y,s*(i.em?Math.min(1,(i.em.feliz-t)/1.2):1));});}});

/* 8. separar: por fruta, cor ou tamanho */
const separa=daMesa({
 init(){S.n=0;S.rodada=separa.rodada;separa.rodada();},
 rodada(){S.nag=0;S.idle=t;const c=F.cestos,n=c.length,xs=n===3?[195,540,885]:[285,795],P=sorteia([[190,1740],[540,1700],[890,1740],[190,2080],[540,2060],[890,2080]]);
  mesa.poe(F.it.map((o,i)=>({...o,s:o.s||(n===3?230:215),x:P[i][0],y:P[i][1]})),c.map((o,i)=>({...o,x:xs[i],y:1290,cap:9,zoom:o.z||.62,lugar:q=>({x:xs[i]+[0,-62,62][q.ord%3]*(o.w||1),y:1300-(q.ord%3?0:26)})})),{ra:n===3?230:330,rp:170});
  S.pega=i=>diz(i.k);S.certo=i=>{S.joy=t+.8;pop(i.q==='P'?1100:i.q==='G'?520:880);if(S.it.every(i=>i.em))prox(.7,()=>fimRodada(1));};},
 draw(){mesa.anda();capM();const n=S.al.length;for(const a of S.al){const w=(n===3?300:400)*(a.w||1),x=a.x+mesa.treme(a);shadow(a.x,1290+w*.43,w*.45);spr('basket',x,1290,w);}
  mesa.itens(null,()=>{for(const a of S.al)cestaFrente(a.x+mesa.treme(a),1290,(n===3?300:400)*(a.w||1));});if(F.rotulo)for(const a of S.al){const h=chama();caixa(a.x,1470+h,n===3?150:180,140,60);fit(a.rot,a.x,1470+h,105);}}});

/* 9. quebra-cabeca */
const QUAD={};function quadro(k,W,H){const id=k+W+'x'+H;if(QUAD[id])return QUAD[id];const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),gr=q.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#aee0f7');gr.addColorStop(.6,'#e6f6ee');gr.addColorStop(.61,'#a9d874');gr.addColorStop(1,'#86c257');q.fillStyle=gr;q.fillRect(0,0,W,H);
 let ok=true;const d=(k,x,y,s)=>{const i=img[nomeSpr(k)];if(!i.width){ok=false;return;}const e=s/Math.max(i.width,i.height);q.fillStyle='rgba(40,60,20,.18)';q.beginPath();q.ellipse(x,y+i.height*e*.48,i.width*e*.42,s*.07,0,0,7);q.fill();q.drawImage(i,x-i.width*e/2,y-i.height*e/2,i.width*e,i.height*e);};
 if(k==='turma'){d('caca_happy',300,300,460);d('vaca',125,520,250);d('sapo',478,530,230);d('pato',185,705,200);d('porco',420,705,230);}else if(H>W){q.fillStyle='#ffd94a';q.beginPath();q.arc(125,130,70,0,7);q.fill();d('pipa',455,150,250);d(k,W/2,H*.6,580);d('joaninha',95,770,95);d('flor',505,755,130);}else d(k,W/2,H*.52,Math.min(W,H)*.9);if(ok)QUAD[id]=c;return c;}
const puzzle=daMesa({
 init(){S.n=0;S.rodada=puzzle.rodada;puzzle.rodada();},
 rodada(){S.nag=0;S.idle=t;const r=F.r[S.n],[k,c,l]=r,W=600,H=l*c===6?840:600;S.q={k,c,l,W,H,cx:540,cy:H===840?1300:1240};S.fim=0;const w=W/c,h=H/l,n=c*l,e=n>4?.7:n===4?.74:c===1?.72:l===1&&c===2?.62:n===3&&c===1?.72:.6,cel=[];
  for(let i=0;i<n;i++)cel.push({q:i,x:540-W/2+w*(i%c+.5),y:S.q.cy-H/2+h*(Math.floor(i/c)+.5),zoom:1/e});
  const T=n===2?[[290,1900],[790,1900]]:n===3?[[210,1900],[540,1900],[870,1900]]:n===4?[[165,1880],[415,1880],[665,1880],[915,1880]]:[[210,1870],[540,1870],[870,1870],[210,2110],[540,2110],[870,2110]];let o=sorteia([...Array(n).keys()]);if(o.every((v,i)=>v===i))o.reverse();
  mesa.poe(o.map((q,i)=>({q,k,x:T[i][0],y:T[i][1],s:Math.max(w,h)*e,e})),cel,{ra:Math.max(210,Math.max(w,h)*.8),rp:n===4?135:190});
  S.errado=()=>errou();S.certo=()=>{if(S.it.every(i=>i.em)){S.fim=t;S.joy=t+2;diz(k);prox(1.1,()=>fimRodada(F.r.length));}};if(cade(k)in VOICE)say(cade(k),true);},
 draw(){mesa.anda();capM();const{k,c,l,W,H,cx,cy}=S.q,q=quadro(k,W,H),w=W/c,h=H/l;caixa(cx,cy,W+56,H+56,44,'#d9964a');caixa(cx,cy-4,W+16,H+16,24,'#fff3d6');g.globalAlpha=F.guia||.28;g.drawImage(q,cx-W/2,cy-H/2);g.globalAlpha=1;
  g.strokeStyle='rgba(120,80,40,.45)';g.lineWidth=5;g.setLineDash([18,14]);for(const a of S.al)if(!a.n){g.strokeRect(a.x-w/2+5+mesa.treme(a),a.y-h/2+5,w-10,h-10);if(S.err>1&&S.drag&&S.drag.q===a.q){g.fillStyle='rgba(255,236,120,.6)';g.fillRect(a.x-w/2,a.y-h/2,w,h);}}g.setLineDash([]);
  mesa.itens((i,s)=>{const e=s/Math.max(w,h),pw=w*e,ph=h*e,r=i.em&&Math.abs(i.x-i.em.x)<4?4:26;g.save();if(!i.em){g.fillStyle='rgba(60,35,15,.22)';g.beginPath();g.roundRect(i.x-pw/2,i.y-ph/2+10,pw,ph,r);g.fill();}g.beginPath();g.roundRect(i.x-pw/2,i.y-ph/2,pw,ph,r);g.save();g.clip();g.drawImage(q,(i.q%c)*w,Math.floor(i.q/c)*h,w,h,i.x-pw/2,i.y-ph/2,pw,ph);g.restore();if(!(S.fim&&t-S.fim>.3)){g.strokeStyle='#fff8e7';g.lineWidth=i.em?5:9;g.stroke();}g.restore();});
  if(S.fim&&k!=='turma'){const j=Math.abs(Math.sin((t-S.fim)*5))*26;g.drawImage(q,cx-W/2,cy-H/2);if(H===W)fit(k,cx,cy+H*.02-j,W*.9,0,true);}}});

/* 10. que vem depois? o padrao toca como musica */
const padrao=daMesa({
 init(){S.n=0;S.rodada=padrao.rodada;padrao.rodada();},
 rodada(){S.nag=0;S.idle=t;const r=F.r[S.n],L=r.p.length,W=980/L,seq=[...r.p].map(c=>r.k['ABC'.indexOf(c)]);S.seq=seq;S.W=W;const falta=r.f,ops=sorteia([...falta.map(i=>seq[i]),...(r.x?[r.x]:[seq.find(k=>k!==seq[falta[0]])])]),n=ops.length,s=Math.min(250,900/n);
  mesa.poe(ops.map((k,i)=>({k,q:k,x:540+(i-(n-1)/2)*(n===2?460:320),y:1830,s})),falta.map(i=>({q:seq[i],i,x:50+W*(i+.5),y:1270,zoom:W*.86/s})),{ra:300});S.falta=falta;S.mel=t+.5;S.tocou=-1;S.rep=0;
  S.pega=i=>tone(tomDe(i.k),.3,.14,0,'sine');S.certo=i=>{if(S.it.filter(i=>i.em).length===falta.length){S.joy=t+3;S.mel=t+.45;S.tocou=-1;prox(L*.42+.9,()=>fimRodada(F.r.length));}};S.toca=p=>{if(p.y<1450){S.mel=t+.1;S.tocou=-1;}};},
 toca(){if(t>S.mel+S.seq.length*.42+5&&!S.drag&&!S.wait&&!winT&&S.nag<1&&!S.rep){S.rep=1;S.mel=t;S.tocou=-1;}const i=Math.floor((t-S.mel)/.42);if(i>S.tocou&&i>=0&&i<S.seq.length){S.tocou=i;const vazio=S.al.some(a=>a.i===i&&!a.n);if(!vazio)tone(tomDe(S.seq[i]),.36,.15,0,'sine');}return(t-S.mel)/.42-i<1&&i<S.seq.length?i:-1;},
 draw(){const viv=padrao.toca();mesa.anda();capM();const W=S.W;caixa(540,1270,1040,W*1.06+50,60);
  S.seq.forEach((k,i)=>{const x=50+W*(i+.5),a=S.al.find(a=>a.i===i),j=viv===i?Math.sin(((t-S.mel)/.42-i)*3.14)*34:0;if(a&&!a.n){const u=x+mesa.treme(a);if(S.err>1&&S.drag&&S.drag.q===a.q)brilho(u,1270,W*.55);g.strokeStyle='#d9964a';g.lineWidth=8;g.setLineDash([16,13]);g.beginPath();g.arc(u,1270-j,W*.4,0,7);g.stroke();g.setLineDash([]);num('?',u,1270-j,W*.5,'#c62828');}else if(!a)fit(k,x,1270-j,W*.86);});
  mesa.itens((i,s)=>fit(i.k,i.x,i.y-(i.em&&viv===i.em.i?Math.sin(((t-S.mel)/.42-viv)*3.14)*34:0),s));}});

/* 11. quantos? achar o prato com a mesma quantidade */
const DADO={1:[[0,0]],2:[[-.5,0],[.5,0]],3:[[0,-.48],[-.5,.4],[.5,.4]],4:[[-.48,-.45],[.48,-.45],[-.48,.45],[.48,.45]],5:[[-.58,-.5],[.58,-.5],[0,0],[-.58,.5],[.58,.5]]};
function grupo(k,n,x,y,s,luz=-1,alt=.42){DADO[n].forEach(([a,b],i)=>fit(k,x+a*s*.5,y+b*s*alt-(luz===i?18:0),s*(n>3?.27:.32)*(luz===i?1.25:1)));}
const quant={
 init(){S.n=0;S.ordem=sorteia([...Array(F.max).keys()].map(i=>i+1)).slice(0,F.r);if(!S.ordem.includes(F.max))S.ordem[F.r-1]=F.max;S.rodada=quant.rodada;quant.rodada();},
 rodada(){S.err=S.nag=0;S.idle=t;S.want=S.ordem[S.n];S.conta=null;S.k=F.k[S.n%F.k.length];const o=sorteia([...Array(F.max).keys()].map(i=>i+1).filter(n=>n!==S.want)).slice(0,F.op-1),ns=sorteia([S.want,...o]),P=pos(F.op);S.b=ns.map((n,i)=>({n,x:P[i][0],y:P[i][1]+(F.op===2?80:20),nao:0}));say('count_'+S.want,true);},
 down(p){const b=perto(S.b,p,250);if(!b){if(p.y<1100)say('count_'+S.want,true);return;}if(b.n===S.want){S.conta=b;S.joy=t+3;hush();for(let i=1;i<=b.n;i++)say('count_'+i);prox(b.n*.5+.6,()=>fimRodada(F.r));}else{b.nao=t+.6,marca_(b,F.g==='intruso'?300:370);S.err++;S.lock=t+.3;say('count_'+b.n,true);say('count_'+S.want);}},
 dica(){const b=S.b.find(b=>b.n===S.want);return b&&{de:b};},
 draw(){capM();const h=chama();caixa(540,205+h,F.num?330:260,240,80);if(F.num){num(S.want,540,205+h,200,'#c62828');}else grupo(S.k,S.want,540,205+h,250);
  for(const b of S.b){const x=b.x+(b.nao>t?Math.sin(t*22)*9:0),c=S.conta===b,m=c&&src&&/^count_/.test(src.k)?+src.k[6]-1:-1;if(S.err>1&&b.n===S.want)brilho(x,b.y,260);shadow(x,b.y+100,200);g.globalAlpha=S.conta&&!c?.4:1;spr('prato',x,b.y,450);grupo(S.k,b.n,x,b.y-14,360,m,.31);g.globalAlpha=1;}}};

/* 12. qual e diferente? */
const intruso={
 init(){S.n=0;S.rodada=intruso.rodada;intruso.rodada();},
 rodada(){S.err=S.nag=0;S.idle=t;const r=F.r[S.n],n=F.op,m=Math.random()*n|0,P=pos(n);S.r=r;S.ok=null;S.b=P.map(([x,y],i)=>({x,y,m:i===m,k:i===m?r[1]:r[0],s:i===m&&r[2]==='menor'?.5:1,v:i===m&&r[2]==='vira'?-1:1,nao:0}));S.mel=t+.5;S.fase=0;},
 down(p){const b=perto(S.b,p,F.op===6?190:240);if(!b){if(p.y<1100){S.mel=t;S.fase=0;}return;}if(b.m){S.ok=t;S.joy=t+1.8;burst(b.x,b.y,6,CONF);pop(1000);diz(b.k);prox(1.2,()=>fimRodada(F.r.length));}else{b.nao=t+.6,marca_(b,F.g==='intruso'?300:370);S.err++;S.lock=t+.3;diz(b.k);}},
 dica(){const b=S.b.find(b=>b.m);return b&&{de:b};},
 draw(){capG();const e=t-S.mel;if(e>0&&S.fase===0){S.fase=1;tone(523,.3,.12,0,'sine');}if(e>.7&&S.fase===1){S.fase=2;if(F.mostra)tone(784,.35,.13,0,'sine');}const s=F.op===6?270:350;
  for(const b of S.b){const h=!b.m||!F.mostra?e>0&&e<.5?Math.sin(e*6.28)*40:0:e>.7&&e<1.2?Math.sin((e-.7)*6.28)*55:0,j=b.m&&S.ok?Math.abs(Math.sin((t-S.ok)*5))*60:0;if(S.err>1&&b.m)brilho(b.x,b.y,s*.62);shadow(b.x,b.y+pe(b.k,s*b.s),s*.36*b.s);g.globalAlpha=S.ok&&!b.m?.4:1;fit(b.k,b.x+(b.nao>t?Math.sin(t*22)*9:0),b.y-Math.max(0,h)-j,s*b.s,0,false,b.v);g.globalAlpha=1;}}};

/* 13. tamanhos: cada um no seu buraco, ou a fruta do tamanho do amigo */
const tam=daMesa({
 init(){S.n=0;S.rodada=tam.rodada;tam.rodada();},
 rodada(){S.nag=0;S.idle=t;const r=F.r[S.n],k=r[0],n=F.n,T=n===2?[380,190]:[370,250,145],o=sorteia([...T.keys()]),X=q=>n===2?[300,800][q]:[215,580,885][q],base=1430;
  /* n=3: buracos sempre do maior para o menor na primeira rodada, depois misturados */
  const ord=S.n?o:[...T.keys()],W=T.reduce((a,b)=>a+b+60,0);let x=540-W/2;S.t=T;S.k=k;S.f=r[1];
  const al=ord.map(q=>{const w=T[q]+60,c=x+w/2;x+=w;return{q,x:c,y:base-T[q]/2,s:T[q],zoom:1,lugar:()=>S.f?{x:c,y:base-T[q]*.2}:{x:c,y:base-T[q]/2}};});let p=sorteia([...T.keys()]);
  mesa.poe(p.map((q,i)=>({q,k:S.f||k,x:n===2?[290,790][i]:[200,540,880][i],y:1890,s:T[q]*(S.f?.52:.84),nu:true})),al,{ra:n===2?300:230,rp:200});
  S.pega=i=>tone([330,494,740][i.q+(n===2&&i.q?1:0)],.35,.15,0,'sine');S.errado=()=>errou();S.certo=i=>{S.joy=t+.8;tone([330,494,740][i.q],.4,.15,0,'sine');if(S.it.every(i=>i.em))prox(.8,()=>fimRodada(F.r.length));};},
 draw(){mesa.anda();capM();for(const a of S.al){const x=a.x+mesa.treme(a);if(S.err>1&&S.drag&&S.drag.q===a.q)brilho(x,a.y,a.s*.7);if(S.f){shadow(a.x,1430,a.s*.4);fit(S.k,x,a.y-(a.n?Math.abs(Math.sin(t*5+a.q))*18:0),a.s);}else{spr('placa',x,a.y,a.s*1.12);if(!a.n)sombraDe(S.k,x,a.y,a.s*.76);}}
  mesa.itens();}});

/* 14. um para cada um */
const cadaum=daMesa({
 init(){S.n=0;S.rodada=cadaum.rodada;cadaum.rodada();},
 rodada(){S.nag=0;S.idle=t;S.dados=0;const r=F.r[S.n],b=sorteia(F.bichos||BICHOS).slice(0,r.a),A={2:[[290,1330],[790,1330]],3:[[205,1330],[540,1330],[875,1330]],4:[[290,1150],[790,1150],[290,1520],[790,1520]]}[r.a],m=r.i;
  mesa.poe([...Array(m).keys()].map(i=>({k:r.k,q:1,x:540+(i-(m-1)/2)*Math.min(230,960/m),y:1980+(i%2)*60,s:180})),b.map((k,i)=>({k,q:1,x:A[i][0],y:A[i][1],lugar:()=>({x:A[i][0]+(r.a===4?125:0),y:A[i][1]+(r.a===4?70:155)}),zoom:.8})),{ra:r.a===4?215:260,rp:140});
  S.certo=(i,a)=>{S.dados++;a.feliz=t+1;say('count_'+S.dados,true);if(S.al.every(a=>a.n))prox(.7,()=>fimRodada(F.r.length));};S.toca=()=>{};},
 draw(){mesa.anda();capM();const s=S.al.length===4?300:330;for(const a of S.al){shadow(a.x,a.y+s*.48,s*.36);fit(a.k,a.x,a.y-(a.feliz>t?Math.abs(Math.sin(t*7))*30:0),s);if(!a.n){const x=a.x+s*.4,y=a.y-s*.42;oval(x,y,58,58,'#fff8e7');g.globalAlpha=.55;fit(F.r[S.n>=F.r.length?F.r.length-1:S.n].k,x,y,72);g.globalAlpha=1;}}mesa.itens();}});

/* 15. levar pelo caminho */
const TRILHA=[[[230,2130],[560,2110],[850,1930],[700,1700],[360,1650],[230,1400],[520,1240],[840,1180]],[[850,2150],[480,2170],[200,1990],[360,1800],[720,1830],[890,1620],[620,1440],[270,1480],[220,1230],[540,1150],[850,1150]],[[190,2170],[560,2200],[890,2060],[920,1700],[830,1310],[540,1170],[230,1290],[180,1690],[380,1910],[640,1800],[620,1520]]];
const curva=P=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;for(let j=0;j<24;j++){const u=j/24,q=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u);o.push({x:q(0),y:q(1)});}}o.push({x:P[P.length-1][0],y:P[P.length-1][1]});return o;};
const trilha={
 init(){S.c=curva(TRILHA[F.p]);S.s=0;S.v=0;S.fl=[...Array(F.n).keys()].map(i=>({i:Math.round(S.c.length*(i+1)/(F.n+1)),ok:0}));S.pegos=0;S.vis={...S.c[0]};if(cade(F.k)in VOICE)say(cade(F.k),true);},
 down(p){if(dist(p,S.vis)<230){S.drag={x:p.x,y:p.y};pop(600);trilha.segue(p);return;}
  /* so com toques tambem da: toca no caminho mais a frente e o amigo anda ate la */
  let m=0,d=190;for(let i=S.s;i<Math.min(S.c.length,S.s+60);i++){const q=dist(p,S.c[i]);if(q<d){d=q;m=i;}}if(m)S.ate=m;else tone(392,.2,.06,0,'sine');},
 move(p){if(S.drag){S.drag.x=p.x;S.drag.y=p.y;S.ate=0;trilha.segue(p);}},up(){S.drag=null;},
 segue(p){let m=S.s,d=1e9;for(let i=S.s;i<Math.min(S.c.length,S.s+16);i++){const q=dist(p,S.c[i]);if(q<d){d=q;m=i;}}if(d<200)S.s=m;trilha.apanha();},
 apanha(){for(const f of S.fl)if(!f.ok&&S.s>=f.i-2){f.ok=t;S.pegos++;say('count_'+S.pegos,true);}
  if(S.s>=S.c.length-4&&!S.chegou){S.chegou=t;S.s=S.c.length-1;S.drag=null;S.joy=t+3;pop(1000);if(F.k==='carro'){}else say('som_'+F.k);prox(.8,win);}},
 dica(){return S.chegou?null:{de:S.vis,para:S.c[Math.min(S.c.length-1,S.s+26)],fant:{k:F.k,s:200}};},
 draw(){capM();if(S.ate>S.s&&!S.chegou&&!winT){S.s=Math.min(S.ate,S.s+Math.ceil(dt*45));trilha.apanha();}const c=S.c;for(let i=0;i<c.length;i+=5){const o=i<=S.s;g.globalAlpha=o?1:.72;spr('pedra',c[i].x,c[i].y+40,o?112:98,1,1,(i%3-1)*.25);g.globalAlpha=1;}
  const z=c[c.length-1];if(F.meta==='lama')spr('lama',z.x,z.y+30,360);else if(F.meta==='lago'){oval(z.x,z.y+50,205,105,'#c9bfa8');oval(z.x,z.y+46,185,90,'#5bb9ea');oval(z.x-40,z.y+25,70,16,'rgba(255,255,255,.4)');}else fit(F.meta,z.x,z.y-30,330);
  for(const f of S.fl){const q=c[f.i],e=f.ok?Math.min(1,(t-f.ok)/.5):0;if(e<1){g.globalAlpha=1-e;fit(F.f,q.x,q.y-e*120,130*(1+e*.4),Math.sin(t*2+f.i)*.06);g.globalAlpha=1;}}
  const a=c[S.s],d=S.drag?14:7;S.vis.x+=(a.x-S.vis.x)*f_(d);S.vis.y+=(a.y-S.vis.y)*f_(d);const v=S.vis,b=S.drag?Math.abs(Math.sin(t*11))*14:0,mov=a.x-v.x;S.lado=Math.abs(mov)>3?Math.sign(mov):S.lado||1;shadow(v.x,v.y+75,90);if(!S.drag&&!S.chegou)oval(v.x,v.y,140+Math.sin(t*4)*6,140+Math.sin(t*4)*6,'rgba(255,236,120,.5)');
  if(F.k==='carro')carro(v.x,v.y-20-b*.4,S.lado,.95);else fit(F.k,v.x,v.y-30+(S.chegou&&F.meta==='casa'?140:0)-b-(S.chegou?Math.abs(Math.sin((t-S.chegou)*6))*50:0),245);
  for(let i=0;i<F.n;i++){const x=540+(i-(F.n-1)/2)*105;oval(x,190,46,46,'#fff8e7');g.globalAlpha=i<S.pegos?1:.25;fit(F.f,x,190,70);g.globalAlpha=1;}}};
/* banho: a lama fica no corpo e sai onde o dedo passa; depois chuveiro e toalha */
const SPONGE={x:540,y:1800};
const AW=492,AH=702,BS=600/AW,PES=1270,OLHOS=[[122,168],[360,136]],ROSTO_P=[[137,307],[273,307],[216,382]],rosto=()=>F.porco?ROSTO_P:OLHOS;
const FERR=[{i:1,x:200,y:1900},{i:0,x:540,y:1960},{i:2,x:880,y:1900}];
const paraArte=p=>[(p.x-540)/BS+246,(p.y-PES)/BS+696],paraTela=(x,y)=>({x:540+(x-246)*BS,y:PES+(y-696)*BS});
const tela=()=>{const c=document.createElement('canvas');c.width=AW;c.height=AH;return c;};
const banho={
 init(){S.step=0;S.sp={...SPONGE};S.drag=false;S.foam=[];S.drops=[];S.wipe=0;S.jig=-9;S.pause=0;S.tick=0;S.L=tela();S.P=tela();S.suja=true;S.pick=!!F.pick;S.bal=-9;
  const q=S.L.getContext('2d');S.pts=[];
  for(const[mx,my,rx,ry]of F.porco?[[216,490,120,40],[216,580,130,60],[120,645,60,35],[312,645,60,35]]:[[262,300,85,55],[246,440,125,75],[246,555,150,70],[170,640,70,45],[325,640,70,45]])
   for(let y=-ry;y<=ry;y+=34)for(let x=-rx;x<=rx;x+=34){if((x/rx)**2+(y/ry)**2>1.05)continue;const px=mx+x+rnd(-9,9),py=my+y+rnd(-9,9);
    if(rosto().some(o=>Math.hypot(px-o[0],py-o[1])<85))continue;S.pts.push({x:px,y:py,hp:1});}
  for(const m of S.pts)if(img.lama.width){const r=rnd(36,48);q.save();q.translate(m.x,m.y);q.rotate(rnd(0,6));q.drawImage(img.lama,-r,-r,r*2,r*2*img.lama.height/img.lama.width);q.restore();}
  const c=viva();if(c){c.molhado=0;}say(F.porco?'som_porco':'bath');if(F.porco)say('is_porco');},
 resta(){return S.pts.reduce((a,m)=>a+m.hp,0)/S.pts.length;},
 alvo(){const m=S.pts.reduce((a,m)=>m.hp>a.hp?m:a,S.pts[0]);return paraTela(m.x,m.y);},
 next(){S.step++;S.drag=false;S.sp={...SPONGE};S.pause=t+1.2;S.lock=t+1.2;S.pick=!!F.pick;S.err=0;hush();praise();pop(880);const c=viva();if(c){c.pula();c.humor('ri',1.2);}},
 fim(){S.step=3;S.drag=false;hush();praise();win();winT=t+5.5;const c=viva();if(c){c.molhado=0;c.sacode();c.humor('ri',3);}},
 laugh(){S.jig=t;if(t>S.tick){S.tick=t+.45;pop(rnd(620,900));}},
 /* forca: 0 a 1 ; toque limpa mais largo que a esfregada */
 apaga(p,raio,forca){const[x,y]=paraArte(p);if(forca<=0)return;let hit=false;
  for(const m of S.pts){const d=Math.hypot(m.x-x,m.y-y);if(m.hp>0&&d<raio){m.hp*=1-forca*(d<raio*.7?1:.5);if(m.hp<.12)m.hp=0;hit=true;}}
  if(!hit)return;const q=S.L.getContext('2d'),gr=q.createRadialGradient(x,y,raio*.55,x,y,raio);gr.addColorStop(0,'rgba(0,0,0,'+forca+')');gr.addColorStop(1,'rgba(0,0,0,0)');
  q.globalCompositeOperation='destination-out';q.fillStyle=gr;q.beginPath();q.arc(x,y,raio,0,7);q.fill();q.globalCompositeOperation='source-over';S.suja=true;banho.laugh();
  if(Math.random()<.4&&S.foam.length<36&&rosto().every(o=>Math.hypot(x-o[0],y-o[1])>90))S.foam.push({x:p.x+rnd(-50,50),y:p.y+rnd(-40,40),r:rnd(20,38),hp:1});
  if(banho.resta()<=.3){for(const m of S.pts)m.hp=0;S.esc=.7;burst(540,950,6,['#e1f5fe','#fff'],300);banho.next();}},
 down(p){if(winT||t<S.pause)return;if(S.pick){const m=perto(FERR,p,190);if(!m)return;if(m.i===S.step){S.pick=false;S.sp={x:m.x,y:m.y};S.pause=t+.35;pop(880);}else{S.err++;S.bal=t;S.qual=m.i;tone(300,.25,.1,0,'sine');}return;}S.drag=true;Object.assign(S.sp,p);pop(500);if(S.step===0)banho.apaga(p,100,.85);if(S.step===1){S.wet=(S.wet||0)+.55;for(const b of S.foam)if(Math.abs(b.x-p.x)<190)b.hp-=.5;S.foam=S.foam.filter(b=>b.hp>0);for(let i=0;i<8;i++)S.drops.push({x:p.x+rnd(-150,150),y:p.y+rnd(40,110),v:rnd(800,1200),life:.8});const c=viva();if(c)c.molhado=Math.min(1,c.molhado+.3);}
  if(S.step===2){S.wipe+=.08;banho.laugh();if(S.wipe>=1)banho.fim();}},
 move(p){if(t<S.pause||winT||S.pick)return;if(!S.drag){S.drag=true;Object.assign(S.sp,p);}const d=Math.min(80,dist(p,S.sp));Object.assign(S.sp,p);
  if(S.step===0)banho.apaga(p,80,Math.min(.4,d/280));
  else if(S.step===2&&Math.abs(p.x-540)<330&&p.y>500&&p.y<1350){S.wipe+=d/1800;if(d>4)banho.laugh();const c=viva();if(c)c.molhado=Math.max(0,1-S.wipe);if(S.wipe>=1)banho.fim();}},
 up(){S.drag=false;},
 draw(){const st=S.step,x=S.sp.x,y=S.sp.y,pig=F.porco,c=pig?null:viva(),some=S.esc>0;
  if(some){S.esc-=dt;const q=S.L.getContext('2d');if(S.esc<=0)q.clearRect(0,0,AW,AH);else{q.globalCompositeOperation='destination-out';q.fillStyle='rgba(0,0,0,'+Math.min(1,dt*5)+')';q.fillRect(0,0,AW,AH);q.globalCompositeOperation='source-over';}S.suja=true;}
  spr('bacia',540,1245,820);shadow(540,1200,240);
  if(pig)spr('porco',540+(t-S.jig<.35?Math.sin(t*28)*8:0),940,600);else cap(540,PES-600*.71,winT?'happy':'idle',600,!winT);
  if(c&&!winT){if(S.suja){const q=c.pele.getContext('2d');q.clearRect(0,0,AW,AH);q.drawImage(S.L,0,0);c.sujou();S.suja=false;}}
  else if(st===0||some){const q=S.P.getContext('2d');q.clearRect(0,0,AW,AH);q.drawImage(S.L,0,0);const i=pig?img.porco:img.caca_idle;
   if(i.width){q.globalCompositeOperation='destination-in';const w=pig?600:600,h=w*i.height/i.width,cy=pig?940:PES-h/2,a=paraArte({x:540-w/2,y:cy-h/2});q.drawImage(i,a[0],a[1],w/BS,h/BS);q.globalCompositeOperation='source-over';}
   const o=paraTela(0,0);g.drawImage(S.P,o.x,o.y,AW*BS,AH*BS);}
  for(const b of S.foam){g.globalAlpha=b.hp;spr('espuma',b.x,b.y+Math.sin(t*3+b.x)*3,b.r*2.4);g.globalAlpha=1;}
  g.save();g.beginPath();g.rect(0,1262,1080,500);g.clip();spr('bacia',540,1245,820);g.restore();
  if(st===1&&t>S.pause){if(S.drag){for(let i=0;i<4;i++)S.drops.push({x:x+rnd(-150,150),y:y+70,v:rnd(800,1200),life:.8});if(Math.random()<.12)tone(rnd(300,500),.06,.03,0,'sine');
     if(c)c.molhado=Math.min(1,c.molhado+dt*.8);for(const b of S.foam)if(Math.abs(b.x-x)<150&&b.y>y-300){b.hp-=dt*.45;b.y+=dt*90;S.jig=t;}if(S.wet>2.5)for(const b of S.foam)b.hp-=dt*.5;/* a água espalha-se: nenhum resto de espuma prende a fase */S.foam=S.foam.filter(b=>b.hp>0);S.wet=(S.wet||0)+dt;}
   if(!S.foam.length){S.vazio=S.vazio||t;if((S.wet||0)>2||((S.wet||0)>0&&t-S.vazio>1.2)){S.wet=0;S.vazio=0;banho.next();}}}
  for(const d of S.drops){d.y+=d.v*dt;d.life-=dt;spr('bolha',d.x,d.y,30);}S.drops=S.drops.filter(d=>d.life>0);
  for(let i=0;i<3;i++){const x0=540+(i-1)*90;oval(x0,155,30,30,'#fff8e7');oval(x0,155,20,20,i<st?'#ffca28':i===st?'#90caf9':'#d7ccc8');}
  if(winT){toalha(540,1290,260);card(540,310,640,140);g.fillStyle='#1565c0';g.textAlign='center';g.font='bold 62px ui-rounded,system-ui,sans-serif';g.fillText(pig?'Porquinho limpinho!':'Cacá limpinha!',540,332);g.textAlign='left';return;}
  if(S.pick){for(const m of FERR){const k=S.bal>t-.6&&S.qual===m.i?Math.sin(t*22)*10:0,certo=S.err&&m.i===st?1+Math.sin(t*5)*.06:1;spr('placa',m.x+k,m.y,320*certo);if(m.i===2)toalha(m.x+k,m.y,190);else spr(['sponge','shower'][m.i],m.x+k,m.y,[200,130][m.i]);}return;}
  card(540,330,240,230);if(st===2)toalha(540,330,170);else spr(['sponge','shower'][st],540,330,[190,120][st]);
  if(!S.drag){S.sp.x+=(SPONGE.x-S.sp.x)*.1;S.sp.y+=(SPONGE.y-S.sp.y)*.1;oval(x,y,190,160,'rgba(255,255,255,.5)');}
  if(st===2){g.globalAlpha=S.drag?.92:1;toalha(x,y,S.drag?330:300);g.globalAlpha=1;}else spr(['sponge','shower'][st],x,y,[300,240][st]);}};
const noCorpo=p=>Math.abs(p.x-540)<300&&p.y>480&&p.y<1290;
function toalha(x,y,w){if(img.toalha&&img.toalha.width){spr('toalha',x,y,w);return;}
 const h=w*.7;g.save();g.translate(x,y);g.fillStyle='#4fc3f7';g.beginPath();g.roundRect(-w/2,-h/2,w,h,w*.14);g.fill();g.fillStyle='#e1f5fe';g.fillRect(-w/2,-h*.22,w,h*.1);g.fillRect(-w/2,h*.12,w,h*.1);g.restore();}
banho.dica=()=>{if(S.pick)return{de:FERR.find(m=>m.i===S.step)};if(t<S.pause)return null;const a={x:S.sp.x,y:S.sp.y};if(S.step===0)return{de:a,para:banho.alvo(),fant:{k:'sponge',s:210}};if(S.step===1)return{de:a,para:S.foam[0]?{x:S.foam[0].x,y:S.foam[0].y-170}:{x:540,y:620},fant:{k:'shower',s:230}};return{de:a,para:{x:540,y:950},fant:{k:'toalha',s:230}};};
const SC={bicho,dar,contar,balao,memo,sombra,feira,separa,puzzle,padrao,quant,intruso,tam,cadaum,trilha,banho,...novas};
/* ---- as 50 fases: 5 mundos de 10 ---- */
const MUNDOS=['bg','bg_fazenda','bg_lago','bg_praia','bg_noite'];
const FASES=[
 /* piquenique: conhecer cada brincadeira */
 {g:'bicho',op:2,r:3,ve:1},{g:'dar',r:4},{g:'sombra',r:[['pato','vaca'],['sapo','porco']]},{g:'balao',op:2,r:3},{g:'puzzle',r:[['pato',1,2],['sapo',2,1]]},
 {g:'contar',r:[1,2],maca:4,outra:0},{g:'tam',n:2,r:[['maca'],['pato']]},{g:'banho'},{g:'memo',k:['pato','sapo']},{g:'intruso',op:4,mostra:1,r:[['maca','banana'],['balao_azul','balao_vermelho'],['vaca','pato']]},
 /* fazenda: cai, sai da terra, cresce, esconde-se */
 {g:'cesto',n:5},{g:'toca',r:4},{g:'horta'},{g:'copos',n:2,troca:[0,1,1]},{g:'feira',r:3},
 {g:'cesto',n:4,dois:1},{g:'toca',r:4,escolhe:1},{g:'copos',n:3,troca:[0,1,1]},{g:'separa',cestos:[{q:'m',rot:'maca'},{q:'b',rot:'banana'}],rotulo:1,it:['maca','banana','maca','banana','maca','banana'].map(k=>({k,q:k[0]}))},{g:'horta',colhe:1},
 /* lago: tudo na agua, e a janela com chuva */
 {g:'pesca',r:5},{g:'pulo',r:2},{g:'vidro',r:3},{g:'patinhos'},{g:'trilha',p:1,k:'pato',meta:'lago',f:'peixe',n:4},
 {g:'pesca',r:4,cor:1},{g:'pulo',r:2,escolhe:1},{g:'vidro',r:2,janelas:3},{g:'quant',max:3,op:3,r:3,k:['peixe','borboleta','joaninha']},{g:'patinhos',escondidos:1},
 /* praia: fundo do mar, areia e vento */
 {g:'bolhas'},{g:'cava'},{g:'sorvete',sab:2,n:[1,2,2]},{g:'barco',ilhas:1},{g:'bola',r:5},
 {g:'sopra'},{g:'castelo'},{g:'sorvete',sab:3,n:[1,2,2]},{g:'cava',acha:['estrela','concha','bola']},{g:'barco',ilhas:2},
 /* noite: procurar com luz e acalmar ate dormir */
 {g:'lanterna'},{g:'liga',des:['barraca','pipa']},{g:'musica',n:[1,1,2]},{g:'embala',r:2},{g:'trilha',p:2,k:'vaca',meta:'casa',f:'estrela',n:4},
 {g:'lanterna',cartao:1},{g:'liga',des:['casa','estrela']},{g:'luzes'},{g:'musica',n:[1,2,2]},{g:'embala',r:3,luz:1}];
/* ---- cada mapa tem o seu elenco: o primeiro (fases 1 a 10) fica como esta ---- */
const ELENCO=[null,
 {b:['cachorro','gato','coelho','urso'],f:['laranja','uva','morango']},
 {b:['elefante','leao','macaco','panda'],f:['pera','melancia','laranja']},
 {b:['macaco','cachorro','panda','leao'],f:['melancia','uva','pera']},
 {b:['urso','coelho','elefante','gato'],f:['morango','laranja','melancia']}];
FASES.forEach((F,i)=>{const E=ELENCO[i/10|0];if(!E)return;const de={vaca:E.b[0],sapo:E.b[1],pato:E.b[2],porco:E.b[3],maca:E.f[0],banana:E.f[1],morango:E.f[2]};
 /* troca os nomes dos desenhos; 'q' e 'g' sao regras e nao mudam */
 const troca=(v,c)=>c==='q'||c==='g'?v:typeof v==='string'?de[v]||v:Array.isArray(v)?v.map(x=>troca(x)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,troca(x,k)])):v;
 const n=troca(F);if(n.porco)n.porco=F.porco;Object.assign(n,{de,bichos:E.b,frutas:E.f.slice(0,2),fruta:E.f[0],outraf:E.f[1]});
 /* quem ainda nao tem voz aparece no cartao: a crianca procura o igual */
 if(n.g==='bicho'){n.som=0;n.ve=1;}if(n.g==='dar')n.ouvir=0;FASES[i]=n;});
/* ---- figura de cada fase no mapa ---- */
function icone(F,x,y){const r=F.r&&F.r[0],F2=(k,a,b,s,rot)=>fit(F.de&&F.de[k]||k,x+a,y+b,s,rot);switch(F.g){
 case'bicho':if(F.som){F2('vaca',-42,8,110);F2('sapo',42,8,110);num('?',x,y-52,62,'#c62828');}else{F2('vaca',-44,-18,104);F2('pato',44,-18,104);if(F.op>2)F2('sapo',0,42,92);}break;
 case'dar':F2('caca_idle',-26,4,150);F2(F.extra||'maca',52,34,78);break;
 case'sombra':sombraDe(r[0],x-42,y,108,.8);F2(r[0],44,8,108);break;
 case'balao':{const c=F.modo==='ordem'?['azul','vermelho','amarelo']:F.modo?['amarelo','amarelo','azul']:F.op===2?['azul','vermelho']:CORES;c.forEach((k,i)=>F2('balao_'+k,(i-(c.length-1)/2)*56,F.modo==='ordem'?0:(i%2?-14:10),92));break;}
 case'puzzle':{const[k,c,l]=F.r[F.r.length-1],W=600,H=c*l===6?840:600,q=quadro(k,W,H),e=150/H,w=W/c,h=H/l;for(let i=0;i<c*l;i++){const a=i%c,b=Math.floor(i/c),gx=(a-(c-1)/2)*10,gy=(b-(l-1)/2)*10;g.drawImage(q,a*w,b*h,w,h,x-W*e/2+a*w*e+gx,y-H*e/2+b*h*e+gy,w*e,h*e);}break;}
 case'contar':F2('basket',0,14,140);num(Math.max(...F.r),x+2,y+34,78,'#c62828');F2('maca',-50,-52,56);F2('maca',50,-52,56);break;
 case'tam':F2(r[0],-34,-2,F.n===2?130:120);F2(r[0],F.n===2?56:36,26,F.n===2?64:76);if(F.n===3)F2(r[0],76,40,46);break;
 case'banho':if(F.porco){fit('porco',x,y-10,120);F2('bacia',0,46,150);}else if(F.pick){F2('sponge',-40,24,86);F2('shower',38,-26,82);F2('toalha',40,48,76);}else{F2('bacia',0,46,150);F2('caca_idle',0,-22,128);F2('bolha',56,-44,46);}break;
 case'memo':spr('placa',x-42,y-6,100);num('?',x-42,y-6,58,'#c62828');F2(F.k[F.k.length-1],44,6,108);break;
 case'intruso':[[-40,-36],[40,-36],[-40,40],[40,40]].forEach(([a,b],i)=>fit(i===3?r[1]:r[0],x+a,y+b,72*(i===3&&r[2]==='menor'?.55:1),0,0,i===3&&r[2]==='vira'?-1:1));break;
 case'feira':F2('vaca',-32,12,124);F2('banana',52,-30,72);break;
 case'separa':if(F.cestos.length===3){[-56,0,56].forEach((a,i)=>{F2('basket',a,34,64);F2(F.cestos[i].rot,a,-26,54);});}else{const p=!F.rotulo;F2('basket',-40,24,p?100:84);F2('basket',48,p?38:24,p?54:84);F2('maca',-40,-40,p?66:54);F2(p?'maca':'banana',48,p?-12:-40,p?32:58);}break;
 case'padrao':[...r.p].slice(0,3).forEach((c,i)=>F2(r.k['ABC'.indexOf(c)],(i-1)*58,-16,58));[0,1,2].forEach(i=>oval(x+(i-1)*36,y+48,10,10,i===2?'#c62828':'#d9b98a'));break;
 case'quant':F2('prato',0,8,170);grupo(F.k[0],F.max,x,y+2,150);break;
 case'cadaum':F2('porco',-42,18,96);F2('sapo',42,18,96);F2('morango',-42,-50,46);F2('morango',42,-50,46);break;
 case'trilha':for(let i=0;i<5;i++)F2('pedra',-62+i*31,52-Math.abs(i-2)*-8-i*18,36);if(F.k==='carro')F2(carroSpr(),-12,-14,120);else F2(F.k,-30,-6,100);F2(F.f,54,-40,48);break;
 default:iconeNovo(F,x,y);}}
/* ---- carro ---- */
const carroSpr=()=>uso('azul')?'carro_azul':uso('amarelo')?'carro_amarelo':'carro';
function carro(x,y,dir=1,s=1){g.save();g.translate(x,y);g.scale(dir*s,s);shadow(0,82,130);
 if(uso('baloes')){[['azul',-150,-190,-.22],['vermelho',-105,-235,.02],['amarelo',-60,-195,.2]].forEach(([c,a,b,r],i)=>{const u=a+Math.sin(t*1.5+i)*5;g.strokeStyle='#8a7560';g.lineWidth=3;g.beginPath();g.moveTo(-118,-5);g.quadraticCurveTo(-118,-60,u,b+48);g.stroke();spr('balao_'+c,u,b,72,1,1,r*.4);});}
 if(uso('bandeira'))spr('bandeira',-96,-78,78,-1,1,-.06);
 const bn=boneco(),i=img.caca_idle,e=.325;if(bn){g.save();g.beginPath();g.rect(-200,-330,370,338);g.clip();desenhaBoneco(bn,-15,-150+(BONECO[bn].pesc)*250,250);g.restore();}else if(i.width){g.save();g.translate(-95,-125);g.scale(e,e);g.save();g.beginPath();g.rect(-100,-250,800,660);g.clip();g.drawImage(i,0,0);g.restore();
  for(const k of['laco','bone','palha','coroa','oculos'])if(uso(k)){const p=PECA[k];spr(k,p.x,p.y,p.w,1,1,p.r);}for(const k of['lenco','cachecol'])if(uso(k)){const p=PECA[k];spr(k,p.x,p.y-14,p.w);}g.restore();}
 spr(carroSpr(),0,20,300);g.restore();}
/* ---- piquenique ---- */
function piquenique(grande){if(grande){if(uso('pipa')){const a=Math.sin(t*.8)*.08;g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;g.beginPath();g.moveTo(790,1010);g.quadraticCurveTo(800,640,868,440);g.stroke();spr('pipa',880+Math.sin(t*.8)*14,390,150,1,1,.2+a);}
  if(uso('barraca'))spr('barraca',220,890,400);if(uso('toalha'))spr('toalha_azul',540,1180,860);if(uso('bola')){shadow(905,1190,70);spr('bola',905,1130,160);}}
 else{if(uso('barraca'))spr('barraca',905,2200,250);if(uso('toalha'))spr('toalha_azul',610,2255,330);if(uso('bola')){shadow(520,2272,40);spr('bola',520,2232,92);}if(uso('pipa'))spr('pipa',330+Math.sin(t*.8)*12,400,110,1,1,.15+Math.sin(t*.8)*.08);}}
function pote(x,y,w,n){const s=w*.23,m=Math.min(n,16);oval(x,y+w*.5,w*.45,w*.1,'rgba(0,0,0,.18)');spr('pote',x,y,w);for(let i=0;i<m;i++){const l=Math.floor(i/4),c=i%4;spr('estrela',x+(c-1.5)*s*.86+(l%2?s*.14:-s*.1),y+w*.34-l*s*.74,s,1,1,((i*7)%5-2)*.16);}oval(x-w*.3,y+w*.08,w*.045,w*.24,'rgba(255,255,255,.45)');caixa(x,y+w*.66,w*.62,w*.34,w*.17);num(n,x,y+w*.665,w*.27);}
function flecha(x,y,d,s,c){g.save();g.translate(x,y);g.scale(d*s/100,s/100);g.strokeStyle=c;g.lineWidth=18;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-30,0);g.lineTo(28,0);g.moveTo(2,-28);g.lineTo(30,0);g.lineTo(2,28);g.stroke();g.restore();}
function seta(x,y,d,s){spr('placa',x,y,s);flecha(x,y,d,s*.62,'#7a4a22');}
/* ---- mapa ---- */
const LOJ={x:925,y:200},POT={x:150,y:175},ANT={x:125,y:2215},PROX={x:930,y:425};
/* cada mapa tem o seu caminho: canteiros, a volta do lago, onda e constelacao; o primeiro fica como estava */
const LAGO=[[846,1566],[743,1859],[463,1990],[280,1737],[216,1435],[221,1122],[297,820],[506,594],[761,772],[852,1069]];
const CAMINHO=[null,
 [[240,1960],[540,2030],[840,1960],[840,1560],[540,1630],[240,1560],[240,1160],[540,1230],[840,1160],[620,790]],
 LAGO,
 [[540,2040],[215,1880],[540,1720],[865,1560],[540,1400],[215,1240],[540,1080],[865,920],[540,760],[225,600]],
 [[330,2010],[690,2050],[880,1760],[560,1690],[210,1600],[400,1310],[760,1400],[860,1030],[500,960],[210,720]]];
const NO=n=>{const c=CAMINHO[n/10|0];if(c){const[x,y]=c[n%10];return{x,y};}const i=n%10,l=Math.floor(i/2),d=l%2?1-i%2:i%2;return{x:d?775:305,y:2005-l*322-(i%2?26:0)};};
const proxima=()=>{for(let i=0;i<50;i++)if(!feita(i))return i;return 49;};
/* a casinha volta ao mapa onde a crianca estava, e nao ao da ultima estrela */
let mundoAberto=null;
function mapInit(o={}){if(o.mundo===undefined&&o.novo===undefined&&!o.inicio&&mundoAberto!==null)o={...o,mundo:mundoAberto};S.novo=o.novo;S.vai=null;S.m=o.mundo!==undefined?o.mundo:Math.floor((o.novo!==undefined?o.novo:ultima!==null&&!o.inicio?ultima:proxima())/10);mundoAberto=S.m;S.bal=null;S.t0=t;S.passo=0;
 const p=proxima(),em=o.novo!==undefined?o.novo:o.inicio||Math.floor(p/10)===S.m?(Math.floor(p/10)===S.m?p:S.m*10):ultima!==null&&Math.floor(ultima/10)===S.m?ultima:S.m*10+(o.volta?9:0);S.no=em;const q=NO(em);carPos={x:q.x,y:q.y+128};if(o.entra){carPos={x:-200,y:q.y+128};vai(em,false);}
 if(o.novo!==undefined){const q=NO(o.novo);voa.push({k:'estrela',x0:540,y0:1250,x1:q.x+82,y1:q.y-80,t0:t+.35,d:.9,s0:300,s1:96,arco:0,fim(){pop(1175);voa.push({k:'estrela',x0:q.x+82,y0:q.y-80,x1:POT.x,y1:POT.y,t0:t+.1,d:.8,s0:96,s1:46,arco:-120,fim(){S.caiu=1;pop(988);}});}});}else if(o.inicio)say('menu');}
function vai(n,entra){const q=NO(n);S.vai={de:{...carPos},para:{x:q.x,y:q.y+128},t0:t,d:entra?Math.min(.5,.15+dist(carPos,{x:q.x,y:q.y+128})/1600):Math.min(1.5,.35+dist(carPos,{x:q.x,y:q.y+128})/620),n,entra};S.no=n;}
const TA=2.0,TB=3.1;/* pedrinhas acendem, cadeado abre */
/* a fase que falta jogar: anel verde que pulsa e seta que pula em cima */
function aqui(q){const w=Math.sin(t*4),y=q.y-205-Math.abs(Math.sin(t*3.5))*42;g.save();g.lineCap='round';g.lineJoin='round';
 for(const[r,c,l]of[[128+w*8,'#fff',30],[128+w*8,'#3fae2a',18]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(q.x,q.y,r,0,7);g.stroke();}
 g.beginPath();g.moveTo(q.x-36,y-50);g.lineTo(q.x+36,y-50);g.lineTo(q.x+36,y);g.lineTo(q.x+74,y);g.lineTo(q.x,y+76);g.lineTo(q.x-74,y);g.lineTo(q.x-36,y);g.closePath();g.fillStyle='#3fae2a';g.strokeStyle='#fff';g.lineWidth=14;g.stroke();g.fill();g.restore();}
function chaoMapa(){if(S.m===1)for(const y of[2010,1610,1210]){for(let i=0;i<3;i++)spr('terra',240+i*300,y+46,330);}
 else if(S.m===2){g.save();g.globalAlpha=.9;oval(540,1400,420,745,'#c9bfa8');oval(540,1396,398,722,'#5bb9ea');g.restore();for(const[x,y]of[[470,1180],[640,1500],[430,1700]])spr('nenufar',x+Math.sin(t*.6+y)*8,y,150);fit('pato',560+Math.sin(t*.25)*90,1340+Math.sin(t*2)*5,140,0,true,Math.cos(t*.25)<0?1:-1);}
 else if(S.m===4){g.strokeStyle='rgba(255,233,168,.45)';g.lineWidth=8;g.beginPath();CAMINHO[4].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}}
function mapDraw(){const base=S.m*10,nv=S.novo,e=t-S.t0,abre=nv!==undefined&&nv<49&&nv%10<9?nv+1:-1,abreM=nv!==undefined&&nv%10===9&&nv<49,cheio=S.m<4&&feita(base+9);
 chaoMapa();piquenique(false);
 for(let i=0;i<10;i++){const A=NO(base+i),B=i<9?NO(base+i+1):PROX,n=Math.max(3,Math.round(dist(A,B)/(i%2?62:80))),lig=feita(base+i);if(i===9&&S.m===4)break;for(let j=1;j<n;j++){const k=j/n,novo=nv===base+i,ac=lig&&(!novo||e>TA+(TB-TA)*k),u=novo&&ac?Math.max(0,1-(e-TA-(TB-TA)*k)*2):0;g.globalAlpha=ac?1:.55;spr('pedra',mix(A.x,B.x,k),mix(A.y,B.y,k)+(i%2?0:18),72*(1+u*.35),1,1,(j%3-1)*.25);g.globalAlpha=1;}}
 if(nv!==undefined&&e>TA&&e<TB){const s=Math.floor((e-TA)/.28);if(s>=S.passo){S.passo=s+1;tone(440*Math.pow(1.122,s*2),.18,.09,0,'sine');}}
 const sug=proxima();
 for(let i=0;i<10;i++){const n=base+i,q=NO(n),abrindo=n===abre,k=abrindo?Math.max(0,Math.min(1,(e-TB)/.8)):1,fech=!livre(n)||(abrindo&&k<1),pul=n===sug&&!fech&&!S.vai&&(nv===undefined||e>TB+1),r=218*(pul?1+Math.sin(t*3.2)*.025:abrindo&&k>.4&&k<1?1+Math.sin((k-.4)*5.2)*.12:1);
  shadow(q.x,q.y+92,84);if(pul||(abrindo&&k>.4))brilho(q.x,q.y,r*.55+6);const tr=S.bal&&S.bal.n===n&&S.bal.t>t?Math.sin(t*26)*8:0;
  g.save();if(fech&&!(abrindo&&k>.4))g.filter='none';spr('placa',q.x+tr,q.y,r);g.translate(q.x+tr,q.y-6);g.scale(.86,.86);if(fech&&!(abrindo&&k>.4)){g.globalAlpha=.3;icone(FASES[n],0,0);g.globalAlpha=1;}else icone(FASES[n],0,0);g.restore();
  const nb=!fech||k>.4;oval(q.x+tr,q.y+98,34,30,nb&&!(!livre(n))?'#e8a54b':'#b9a58c');num(n+1,q.x+tr,q.y+98,37,'#fff');
  if(!livre(n)||(abrindo&&k<1)){const a=abrindo?Math.max(0,Math.min(1,(k-.35)/.65)):0,ch=abrindo&&k>0&&k<.35?Math.sin(e*45)*9:0;g.globalAlpha=1-a;fit('cadeado',q.x+tr+ch,q.y-4+a*a*150,118*(1+(abrindo&&k>.2?.12:0)),a*.7);g.globalAlpha=1;if(abrindo&&k>.36&&!S.clic){S.clic=1;pop(784);burst(q.x,q.y,6,CONF);}}
  if(feita(n)&&!(n===nv&&!S.caiuNo&&voa.some(v=>v.x1===q.x+82&&v.t0+v.d>t&&v.s0===300)))fit('estrela',q.x+82,q.y-80,96);}
 if(Math.floor(sug/10)===S.m&&!feita(sug)&&!S.vai&&(nv===undefined||e>TB+1))aqui(NO(sug));
 /* passagem para o proximo mundo */
 if(S.m<4){const k=abreM?Math.max(0,Math.min(1,(e-TB)/.8)):cheio?1:0,ok=cheio&&k===1,tr=S.bal&&S.bal.n==='p'&&S.bal.t>t?Math.sin(t*26)*8:0;if(ok)brilho(PROX.x,PROX.y,112+Math.sin(t*3.2)*4);spr('placa',PROX.x+tr,PROX.y,190);g.globalAlpha=ok?1:.35;flecha(PROX.x+tr,PROX.y,1,118,'#7a4a22');g.globalAlpha=1;if(!ok){const a=Math.max(0,(k-.35)/.65);g.globalAlpha=1-a;fit('cadeado',PROX.x+tr+(k>0&&k<.35?Math.sin(e*45)*8:0),PROX.y+a*a*120,96,a*.7);g.globalAlpha=1;}else if(abreM&&!S.clic){S.clic=1;pop(784);}}
 if(S.m>0)seta(ANT.x,ANT.y,-1,170);
 /* carro */
 if(S.vai){const v=S.vai,k=Math.min(1,(t-v.t0)/v.d),u=k*k*(3-2*k);carPos={x:mix(v.de.x,v.para.x,u),y:mix(v.de.y,v.para.y,u)};if(k>=1){S.vai=null;if(v.entra)go('jogo',v.n);}}
 else if(abre>=0&&e>TB+.9&&S.no!==abre)vai(abre,false);
 carro(carPos.x,carPos.y+(S.vai?Math.sin(t*22)*3:0),S.vai&&S.vai.para.x<S.vai.de.x-5?-1:1,.62);
 /* loja e pote */
 shadow(LOJ.x,LOJ.y+115,110);spr('lojinha',LOJ.x,LOJ.y,250);pote(POT.x,POT.y,170,saldo()-(S.novo!==undefined&&!S.caiu?1:0));
 /* mundos: cinco bolinhas */
 for(let i=0;i<5;i++){const x=540+(i-2)*58,on=i===S.m;oval(x,70,on?22:15,on?22:15,'#fff8e7');oval(x,70,on?15:10,on?15:10,feita(i*10+9)?'#ffc21a':on?'#e8a54b':livre(i*10)?'#d7c3a0':'#c9c2b8');}}
function mapDown(p){if(S.vai&&S.vai.entra)return;
 if(dist(p,LOJ)<140||dist(p,POT)<120){pop(700);go('loja');return;}
 if(S.m>0&&dist(p,ANT)<115){pop(500);go('map',{mundo:S.m-1,volta:1});return;}
 const n0=S.m*10,L=[...Array(10).keys()].map(i=>({n:n0+i,...NO(n0+i)}));if(S.m<4)L.push({n:'p',...PROX});const q=perto(L,p,165);if(!q)return;/* um toque salta a festa da estrela nova */
 if(q.n==='p'){if(feita(n0+9)){pop(600);go('map',{mundo:S.m+1,entra:1});}else{S.bal={n:'p',t:t+.5};tone(262,.25,.09,0,'sine');}return;}
 if(!livre(q.n)){S.bal={n:q.n,t:t+.5};tone(262,.25,.09,0,'sine');return;}pop(500);S.novo=undefined;vai(q.n,true);}
/* ---- lojinha ---- */
const CEL=[[290,1270],[790,1270],[290,1760],[790,1760]],PL=[150,2215],PR=[930,2215],COFRE={x:925,y:235},ABAS=['laco','lenco','carro','barraca','porco','urso'],NAO={x:290,y:1880},SIM={x:790,y:1880},abaX=i=>540+(i-2.5)*106;
let prat=0;
function lojaInit(){S.itens=LOJA.filter(i=>i.p===prat);S.itens.forEach((i,j)=>{i.x=CEL[j][0];i.y=CEL[j][1]-45;});S.ocupa=0;S.mostra=saldo();}
function trocaPrat(d){PROVA=null;S.prova=null;prat=(d+6)%6;pop(560);const o=S.ocupa;enterT=t-1;lojaInit();S.ocupa=o;S.drag=null;}
function paga(){const{i,j}=S.prova,[cx,cy]=CEL[j];
 if(!compra(i.id)){S.nao={j,t:t+.9};tone(330,.3,.1,0,'sine');return;}
 PROVA=null;S.prova=null;
  S.ocupa=t+i.e*.75+.9;S.oculto=i.id;for(let n=0;n<i.e;n++)voa.push({k:'estrela',x0:COFRE.x,y0:COFRE.y,x1:cx+(n-(i.e-1)/2)*84,y1:cy+150,t0:t+n*.75,d:.6,s0:60,s1:78,arco:-60,sai(){S.mostra--;},fim(){pop(880+n*110);say('count_'+(n+1),true);}});
  voa.push({k:i.k,x0:cx,y0:cy-45,x1:540,y1:640,t0:t+i.e*.75+.1,d:.75,s0:270,s1:230,arco:-80,fim(){S.oculto=null;pop(1047);alegra();}});}
const loja={
 down(p){if(t<S.ocupa)return;
  if(S.prova){if(dist(p,NAO)<170){PROVA=null;S.prova=null;pop(420);}else if(dist(p,SIM)<170&&t>S.prova.t+1)paga();return;}
  if(SAVE.uso.length&&dist(p,LIMPA)<115){SAVE.uso=[];guarda();pop(520);alegra();return;}
  if(dist(p,{x:PL[0],y:PL[1]})<120)return trocaPrat(prat-1);if(dist(p,{x:PR[0],y:PR[1]})<120)return trocaPrat(prat+1);
  const a=perto(ABAS.map((k,i)=>({i,x:abaX(i),y:2215})),p,60);if(a)return trocaPrat(a.i);
  const j=perto(CEL.map(([x,y],j)=>({j,x,y})),p,250);if(j){const i=S.itens[j.j];S.drag={x:p.x,y:p.y,i,j:j.j};S.p0=p;S.mexeu=false;}},
 move(p){if(!S.drag)return;if(dist(p,S.p0)>60)S.mexeu=true;S.drag.x=p.x;S.drag.y=p.y;},
 up(){const d=S.drag;S.drag=null;if(!d)return;const i=d.i,[cx,cy]=CEL[d.j];
  if(S.mexeu){if(tem(i.id)&&dist(d,COFRE)<300){vende(i.id);S.ocupa=t+i.e*.75+.3;for(let n=0;n<i.e;n++)voa.push({k:'estrela',x0:COFRE.x-90,y0:COFRE.y+230,x1:COFRE.x,y1:COFRE.y,t0:t+n*.75,d:.6,s0:110,s1:60,arco:-60,fim(){S.mostra++;pop(880+n*110);say('count_'+(n+1),true);}});}return;}
  if(tem(i.id)){if(uso(i.id)){tira(i.id);pop(480);}else{usa(i.id);pop(820);alegra();}return;}
  /* item que ainda nao e dela: so experimenta; comprar pede o toque no visto */
  S.prova={i,j:d.j,t};PROVA=i.id;pop(660);alegra();say('count_'+i.e,true);},
 draw(){const p=prat;
  if(p<2||p===5){shadow(540,890,185);cap(540,607,S.ri>t?'happy':'idle',385);}
  else if(p===2)carro(560,720,1,1.9);
  else if(p===3){g.save();g.translate(110,60);g.scale(.8,.8);piquenique(true);shadow(540,1100,190);cap(540,830,S.ri>t?'happy':'idle',400);g.restore();}
  else ['vaca','pato','sapo','porco'].forEach((k,i)=>{const x=[230,430,650,860][i],y=[760,840,840,770][i]+(i%3?40:0)-(S.ri>t?Math.abs(Math.sin(t*7+i))*26:0);shadow(x,y+125,95);fit(k,x,y,260);});
  pote(COFRE.x,COFRE.y,S.drag&&S.mexeu&&tem(S.drag.i.id)?235+Math.sin(t*7)*10:210,Math.max(0,S.mostra));
  if(S.prova){provaDraw();return;}
  limpaDraw();
  S.itens.forEach((i,j)=>{const[cx,cy]=CEL[j],m=tem(i.id),u=uso(i.id),no=S.nao&&S.nao.j===j&&S.nao.t>t,x=cx+(no?Math.sin(t*22)*9:0),pega=S.drag&&S.drag.i===i&&S.mexeu&&m;
   caixa(x,cy,450,450,70,m?'#fff1c4':'#fff8e7',u&&S.oculto!==i.id?'#6cbf4a':null);g.globalAlpha=pega?.25:S.oculto===i.id?.25:1;fit(i.k,x,cy-(m?10:45),m?300:265);g.globalAlpha=1;
   if(!m||S.oculto===i.id){const s=saldo(),fal=!m;for(let n=0;n<i.e;n++){const X=x+(n-(i.e-1)/2)*84;if(fal){const tem_=n<s;g.globalAlpha=tem_?1:.22;fit('estrela',X,cy+150,tem_?78:74);g.globalAlpha=1;}else{g.globalAlpha=.22;fit('estrela',X,cy+150,74);g.globalAlpha=1;}}}
   if(u&&S.oculto!==i.id){oval(x+185,cy-185,40,40,'#6cbf4a');g.strokeStyle='#fff';g.lineWidth=11;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x+168,cy-185);g.lineTo(x+181,cy-171);g.lineTo(x+203,cy-199);g.stroke();g.lineCap='butt';}});
  seta(PL[0],PL[1],-1,180);seta(PR[0],PR[1],1,180);
  ABAS.forEach((k,i)=>{const x=abaX(i),on=i===p;oval(x,2215,on?52:44,on?52:44,on?'#ffe08a':'rgba(255,248,231,.85)');fit(i===2?carroSpr():k,x,2215,on?78:60);});
  if(S.drag&&S.mexeu&&tem(S.drag.i.id))fit(S.drag.i.k,S.drag.x,S.drag.y-30,240);}};
/* a Caca sem nada: tira boneco e enfeites; o que foi comprado continua dela */
const LIMPA={x:135,y:420};
function limpaDraw(){if(!SAVE.uso.length)return;const i=img.caca_idle;spr('placa',LIMPA.x,LIMPA.y,210);if(!i.width)return;g.save();g.beginPath();g.arc(LIMPA.x,LIMPA.y-6,74,0,7);g.clip();const w=240;g.drawImage(i,LIMPA.x-w/2,LIMPA.y-86,w,w*i.height/i.width);g.restore();}
/* experimentando: o boneco em cima ja veste o item; embaixo, voltar ou levar */
function provaDraw(){const{i,j,t:t0}=S.prova,s=saldo(),da=s>=i.e,no=S.nao&&S.nao.j===j&&S.nao.t>t,dx=no?Math.sin(t*22)*12:0;
 caixa(540,1610,960,940,90);fit(i.k,540,1400,330);
 for(let n=0;n<i.e;n++){g.globalAlpha=n<s?1:.22;fit('estrela',540+(n-(i.e-1)/2)*104+dx,1660,94);g.globalAlpha=1;}
 oval(NAO.x,NAO.y+12,140,140,'rgba(60,35,15,.2)');oval(NAO.x,NAO.y,140,140,'#f2a23c');flecha(NAO.x,NAO.y,-1,150,'#fff');
 const pronto=t>t0+1,r=140+(da&&pronto?Math.sin(t*4)*6:0);g.globalAlpha=da&&pronto?1:.35;oval(SIM.x+dx,SIM.y+12,r,r,'rgba(60,35,15,.2)');oval(SIM.x+dx,SIM.y,r,r,da?'#4fae3a':'#a9a39b');
 g.strokeStyle='#fff';g.lineWidth=38;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(SIM.x+dx-62,SIM.y+4);g.lineTo(SIM.x+dx-16,SIM.y+52);g.lineTo(SIM.x+dx+70,SIM.y-46);g.stroke();g.lineCap='butt';g.globalAlpha=1;}
function alegra(){S.ri=t+1.3;hopT=t;const c=viva();if(c){c.pula();c.humor('ri',1.3);}}
/* ---- fim: despedida; nada e apagado ---- */
const JUNTOS=['Façam juntos o som de um bicho.','No lanche, digam o nome de uma fruta.','Contem juntos dois sapatos.','No banho, digam as partes do corpo.','Procurem em casa uma coisa azul.','Achem duas meias iguais.','Brinquem de sombra com as mãos.','Achem uma colher grande e uma pequena.'];
function fimDraw(){for(let i=0;i<14;i++)spr('estrela',(i*263)%1000+40,(i*431)%560+260,34+Math.sin(t*2+i)*8);
 if(uso('barraca'))spr('barraca',540,1010,620);shadow(540,1490,250);cap(540,1140,'happy',500);[['vaca',170,1330],['pato',905,1340],['sapo',235,1620],['porco',850,1630]].forEach(([k,x,y],i)=>{shadow(x,y+130,100);fit(k,x,y-Math.abs(Math.sin(t*2.2+i))*14,280);});
 caixa(540,1990,1000,220,80);g.fillStyle='#3b2a20';g.textAlign='center';g.font='bold 44px ui-rounded,system-ui,sans-serif';g.fillText('Agora juntos (para o adulto)',540,1955);g.font='46px ui-rounded,system-ui,sans-serif';g.fillText(JUNTOS[S.j===undefined?S.j=Math.random()*JUNTOS.length|0:S.j],540,2035);g.textAlign='left';}
/* ---- ajuda ---- */
function repete(){const g_=F.g;if(g_==='bicho')bicho.pede(true);else if(g_==='dar'||g_==='balao')say(cade(S.want),true);else if(g_==='contar')contar.pede(true);else if(g_==='quant')say('count_'+S.want,true);else if(g_==='banho')say(F.porco?'is_porco':'bath',true);
 else if(g_==='feira'){const a=S.al.find(aberto);if(a)say(cade(a.q),true);}else if(g_==='padrao'||g_==='intruso'){S.mel=t;S.tocou=-1;S.fase=0;}else if(g_==='puzzle'&&cade(S.q.k)in VOICE)say(cade(S.q.k),true);}
/* A MAO. So nas fases de ABRE ela mostra o gesto ao abrir, uma vez; PASSO: passo novo com gesto novo dentro da fase.
   Nas outras nada aparece ao abrir: ela vem quando a crianca para (6 s; 5 s nas de CEDO) ou erra duas vezes, mostra e vai embora.
   Some ao primeiro toque. Numeros de fase como no mapa (1 a 50). */
const ABRE=[2,3,8,11,13,21,23,24,25,34,36,41,43,44],PASSO={8:[1,2],13:[1],20:[2],37:[1],50:[9]},CEDO=[32,37,48];
function ajuda(){const ps=S.apaga?9:S.step||0;if(S.ps!==ps){S.ps=ps;S.pt=t;S.er=S.viu=0;S.abre=ps?(PASSO[N+1]||[]).includes(ps):ABRE.includes(N+1);}
 if(S.err!==S.ev){if(S.err>S.ev)S.er++;else S.er=S.viu=0;S.ev=S.err;}
 const ocupa=S.wait||winT||S.drag&&(F.g!=='banho'||t-lastMove<3);
 if(S.maoT&&(ocupa||S.tq>S.maoT||t-S.maoT>S.maoD)){S.maoT=0;S.maoF=t;}
 if(ocupa)return;const d=SC[F.g].dica();if(!d)return;
 if(!S.maoT){if(S.fez||S.n&&!S.ps)S.abre=0;const q=t-Math.max(S.idle,S.maoF||0,S.pt),erro=S.er>=(S.viu?1:2);if(q<(S.abre?1:erro?.8:CEDO.includes(N+1)?5:6))return;
  if(erro)S.viu=1;else if(!S.abre&&S.nag<4){S.nag++;repete();}
  S.abre=S.er=0;S.maoT=t;S.maoD=d.gesto==='segura'?4:d.gesto?3.8:d.para?4.4:3;}
 mao(d,t-S.maoT,S.maoD);}
/* fant: a peca vai com a mao, meio transparente, ate ao lugar; mostra: desenho proprio do resultado (k de 0 a 1 em cada volta) */
function mao(d,e,D){const a=d.de,b=d.para;let x=a.x,y=a.y,w=150,k,al=Math.max(0,Math.min(1,e*3,(D-e)*3));
 if(d.gesto==='esfrega'||d.gesto==='embala'){k=Math.sin(e*(d.gesto==='embala'?2.4:5))*.5+.5;x=mix(a.x,b.x,k);y=mix(a.y,b.y,k);}
 else if(b){k=(e/2.2)%1;const u=suave(k*1.5-.2);x=mix(a.x,b.x,u);y=mix(a.y,b.y,u);al=Math.min(al,Math.sin(k*3.14)*2.5);if(d.fant){g.globalAlpha=al*.6;if(u===1)brilho(x,y,d.fant.s*.6);fit(d.fant.k,x,y,d.fant.s);}}
 else{const seg=d.gesto==='segura',q=seg?2:1.5;k=(e/q)%1;const u=suave(k*5);y+=(1-u)*44;w=150-u*12;if(k>.2){const c=(k-.2)/.8;g.strokeStyle='rgba(255,255,255,'+(seg?.9:1-c)+')';g.lineWidth=12;g.beginPath();g.arc(a.x,a.y,seg?60+c*60:40+c*90,0,7);g.stroke();}}
 if(d.mostra){g.globalAlpha=al*.8;d.mostra(x,y,k);}
 /* perto do fundo a mao entra de lado, para caber na tela */
 g.globalAlpha=al;g.save();g.translate(x,y);g.rotate(lim((y-1960)/160,0,1)*(x>600?1.3:-1.3));spr('mao',36,130,w);g.restore();g.globalAlpha=1;}
/* ---- toque ---- */
let SCALE=1,OX=0,OY=0,pid=null;
const pt=e=>({x:(e.clientX-OX)/SCALE,y:(e.clientY-OY)/SCALE});
const PARTIDA={x:540,y:1560};
/* ---- a pagina inicial e viva: nuvens, passaros, pato no lago, borboletas e sapo ---- */
function vida(){
 g.save();g.globalAlpha=.55;for(const[y,v,s,f]of[[190,22,1,0],[400,14,.7,600],[90,31,.55,1200]]){const x=((f+t*v)%1600)-260;for(const[a,b,r]of[[0,0,70],[75,-22,92],[165,0,68],[82,22,80]])oval(x+a*s,y+b*s,r*s,r*s*.62,'#fff');}g.restore();
 g.strokeStyle='#5a4a42';g.lineWidth=7;g.lineCap='round';for(let i=0;i<3;i++){const x=((t*70+i*95+200)%1900)-300,y=560+i*34+Math.sin(t*1.3+i)*26,a=Math.sin(t*7+i*2)*20;g.beginPath();g.moveTo(x-30,y-a);g.quadraticCurveTo(x-12,y-18,x,y);g.quadraticCurveTo(x+12,y-18,x+30,y-a);g.stroke();}g.lineCap='butt';
 for(let i=0;i<7;i++){const k=(t*.5+i*.37)%1;oval(40+(i*149)%280,715+(i*71)%120,16*(1-k)+4,3,'rgba(255,255,255,'+Math.sin(k*3.14)*.8+')');}
 const u=Math.sin(t*.22),px=150+u*85,py=785+Math.sin(t*2.4)*5;for(let i=0;i<2;i++){const k=(t*.8+i*.5)%1;g.strokeStyle='rgba(255,255,255,'+(1-k)*.7+')';g.lineWidth=5;g.beginPath();g.ellipse(px,py+52,40+k*70,8+k*14,0,0,7);g.stroke();}fit('pato',px,py,165,Math.sin(t*2.4)*.05,true,Math.cos(t*.22)<0?-1:1);
 for(const[i,x,y]of[[0,230,760],[1,860,980],[2,150,1900]]){const bx=x+Math.sin(t*.6+i*2)*130+Math.sin(t*1.9+i)*30,by=y+Math.sin(t*.9+i)*90;spr('borboleta',bx,by,i===2?130:110,.55+Math.abs(Math.sin(t*9+i))*.45,1,Math.sin(t*.6+i)*.3);}
 const h=(t%4)/4,pulo=h<.2?Math.sin(h/.2*3.14)*110:0;shadow(910,2140,70);fit('sapo',910,2070-pulo,170,0,true);}
cv.addEventListener('pointerdown',e=>{audio();const p=pt(e),j=scene==='jogo',ban=j&&F.g==='banho';S.tq=t;
 if(!ban&&pid!==null&&S.drag&&t-lastMove<1.5&&!(dist(p,HOME)<130))return;lastMove=t;rings.push({x:p.x,y:p.y,t0:t});tone(520,.09,.04,0,'sine');
 if((scene==='start'||scene==='map'||scene==='letras')&&tocaAba(p))return;
 if(scene==='start'){if(dist(p,PARTIDA)<300)go('map',{inicio:1});else carinho(p);return;}
 if(scene==='map'){if(t-enterT>.25)mapDown(p);return;}
 if(scene==='letras'){if(t-enterT>.25)letras.down(p);return;}
 if(dist(p,HOME)<130){pop(400);go(scene==='licao'?'letras':'map',{});return;}
 if(scene==='fim'){carinho(p);return;}
 if(pid!==null&&S.drag&&!ban)(j?SC[F.g]:scene==='licao'?licao:loja).up();pid=e.pointerId;try{cv.setPointerCapture(pid);}catch(_){}
 if(scene==='licao'){carinho(p);licao.down(p);return;}
 if(scene==='loja'){if((prat<2||prat===5)&&p.y<960)carinho(p);loja.down(p);return;}
 if(!S.drag&&capAt&&dist(p,{x:capAt.x,y:capAt.pes-capAt.w*.9})<capAt.w*.5&&!ban)hopT=t;carinho(p);if(!ban||noCorpo(p)||S.pick)S.idle=t;if(!winT&&!S.wait&&t>S.lock){SC[F.g].down(p);return;}
 /* ainda não é a vez: um toque apressa o que só espera a voz; o dedo que já começou a arrastar é lembrado */
 if(winT){if(t>S.wt+1.2){hush();winT=Math.min(winT,t-.01);}}else{if(S.wait&&t>S.wait.t)hush();S.cedo=p;}});
cv.addEventListener('pointermove',e=>{const ban=scene==='jogo'&&F.g==='banho';if(pid===null&&ban&&e.buttons)pid=e.pointerId;if(e.pointerId!==pid)return;const p=pt(e);if(scene==='loja'||scene==='licao'){lastMove=t;(scene==='loja'?loja:licao).move(p);return;}
 if(scene!=='jogo'||winT)return;lastMove=S.tq=t;if(!ban||noCorpo(p))S.idle=t;if(S.cedo&&!S.drag&&!ban&&!S.wait&&t>S.lock&&SC[F.g].move&&dist(p,S.cedo)>30){const q=S.cedo;S.cedo=null;SC[F.g].down(q);}if(ban&&S.drag)carinho(p,p.x-S.sp.x,p.y-S.sp.y);if(SC[F.g].move)SC[F.g].move(p);});
function end(e){if(e.pointerId!==pid)return;pid=null;S.cedo=null;if(scene==='loja')loja.up();else if(scene==='licao')licao.up();else if(scene==='jogo'&&!winT&&SC[F.g].up)SC[F.g].up();}
for(const n of ['touchend','pointerup','click'])addEventListener(n,audio,true);
for(const n of ['touchstart','touchmove','touchend','gesturestart'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
/* duas abas abertas: cada uma traz o que a outra gravou, para nenhuma apagar estrelas */
function traz(){if(le()&&(scene==='loja'||scene==='map'))go(scene,{});}
addEventListener('storage',e=>{if(e.key===CHAVE)traz();else if(e.key===CHAVE_LETRAS)leLetras();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)traz();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(pid!==null)end({pointerId:pid});if(ac)ac.suspend();}else if(ac)ac.resume().catch(()=>{});});
cv.addEventListener('lostpointercapture',end);cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
function anima(){const c=viva();/* fora da tela não se desenha: na trilha e no mapa os quadros acumulavam-se e a lição demorava segundos a abrir */if(!c||capAt&&t-capAt.t>.3)return;c.voz=(src&&!/^som_/.test(src.k)||Voz.falando())&&Math.sin(t*14)>-.2?.8:0;const d=S.drag,ban=scene==='jogo'&&F.g==='banho';
 if(d&&capAt&&d.x!==undefined)c.olha(...c.local(d.x,d.y,capAt.x,capAt.pes,capAt.w));else if(ban&&d&&capAt)c.olha(...c.local(S.sp.x,S.sp.y,capAt.x,capAt.pes,capAt.w));else c.olha(null);c.passo(dt);}
function carinho(p,dx=0,dy=0){const c=VIVA;if(!c||!capAt||t-capAt.t>.2)return;const q=c.local(p.x,p.y,capAt.x,capAt.pes,capAt.w);if(q[0]<20||q[0]>470||q[1]<20||q[1]>700)return;c.toca(q[0],q[1],dx,dy);if(!(scene==='jogo'&&F.g==='banho'))c.humor('ri',1);}
function fundo(W,H){const jogo=scene==='jogo'||scene==='loja'||scene==='licao',m=scene==='jogo'?Math.floor(N/10):scene==='map'?S.m:scene==='fim'?4:0,k0=scene==='letras'?FUNDO_LETRAS[S.u]:m?MUNDOS[m]:jogo?'bg_calmo':'bg',b=img[k0];if(!b.width)return;
 const nova=scene==='jogo'&&F.g in novas,z=jogo&&m&&!nova?1.35:1,k=Math.max(W/b.width,H/b.height)*z;g.drawImage(b,(W-b.width*k)/2,z>1?H-b.height*k:(H-b.height*k)/2,b.width*k,b.height*k);if(jogo&&m&&!nova){g.fillStyle=m===4?'rgba(120,150,190,.22)':'rgba(255,250,235,.12)';g.fillRect(0,0,W,H);}}
function draw(){const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio||1,2);if(!(W&&H))return;/* janela sem tamanho: escala 0 perderia as pecas */
 if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d);}
 SCALE=Math.min(W/1080,H/2340);OX=(W-1080*SCALE)/2;OY=(H-2340*SCALE)/2;g.setTransform(d,0,0,d,0,0);fundo(W,H);g.translate(OX,OY);g.scale(SCALE,SCALE);
 const casinha=()=>{spr('placa',HOME.x,HOME.y,200);spr('casa',HOME.x,HOME.y-4,132);};
 if(scene==='start'){vida();piquenique(true);shadow(540,1200,230);cap(540,850,'idle',560);const q=1+Math.sin(t*3)*.04;spr('placa',PARTIDA.x,PARTIDA.y,430*q);spr('play',PARTIDA.x+22,PARTIDA.y,190*q);abas(false);}
 else if(scene==='map'){mapDraw();abas(false);}
 else if(scene==='letras')letras.draw();
 else if(scene==='licao'){licao.draw();if(scene==='licao')casinha();}
 else if(scene==='fim'){fimDraw();casinha();}
 else if(scene==='loja'){loja.draw();casinha();}
 else{if(S.wait&&t>S.wait.t&&(calado()||t>S.wait.t+5)){const f=S.wait.fn;S.wait=null;S.idle=t;f();}
  contaVoo();SC[F.g].draw();marcas();lugares();ajuda();casinha();
  if(winT&&t>winT&&(calado()||t>winT+4)){const n=N,nova=S.nova;if(n===49)go('fim');else go('map',nova?{novo:n}:{});}}
 for(const v of [...voa]){const k=(t-v.t0)/v.d;if(k<0)continue;if(v.sai){v.sai();v.sai=null;}const u=Math.min(1,k),w=u*u*(3-2*u);if(u<1)fit(v.k,mix(v.x0,v.x1,w),mix(v.y0,v.y1,w)+Math.sin(u*3.14)*(v.arco||0),mix(v.s0,v.s1,w));else{voa.splice(voa.indexOf(v),1);if(v.fim)v.fim();}}
 for(const q of rings){const k=(t-q.t0)/.3;if(k<1){g.strokeStyle='rgba(255,255,255,'+(.8*(1-k))+')';g.lineWidth=10;g.beginPath();g.arc(q.x,q.y,20+70*k,0,7);g.stroke();}}rings=rings.filter(q=>t-q.t0<.3);
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=1500*dt;p.life-=dt;g.globalAlpha=Math.max(0,Math.min(1,p.life));oval(p.x,p.y,p.r,p.r,p.c);}
 g.globalAlpha=1;parts=parts.filter(p=>p.life>0);marca();}
/* marca d'agua: assinatura do autor, por cima de todas as telas */
function marca(){g.save();g.globalAlpha=.6;g.textAlign='center';g.font='bold 34px ui-rounded,system-ui,sans-serif';g.lineWidth=7;g.lineJoin='round';g.strokeStyle='rgba(60,35,15,.7)';g.strokeText('© Antonio Dias',540,2305);g.fillStyle='#fff';g.fillText('© Antonio Dias',540,2305);g.restore();}
let last=performance.now();
/* um quadro que falha nao para o jogo: volta ao mapa com as estrelas guardadas; se insistir, avisa e para */
let quedas=0;
function socorro(e){console.error(e);quedas++;cv.width=cv.width;if(quedas>3){aviso();return;}if(quedas>1)VIVA=false;try{go(quedas>1?'start':scene==='licao'||scene==='letras'?'letras':'map',{});}catch(_){scene='start';}}
if(ALHEIA){cv.style.display='none';aviso('Toque aqui para abrir o jogo na página oficial.',()=>{top.location.href=location.href;});}
else (function loop(now){{const r=Math.max(0,((now||last)-last)/1000);dt=Math.min(.05,r);/* em telemóvel lento o relógio segue o tempo real: as esperas não esticam */t+=Math.min(.25,r);}last=now||last;try{pump();anima();draw();rodou=true;quedas=Math.max(0,quedas-dt*.2);}catch(e){socorro(e);}if(quedas<=3)requestAnimationFrame(loop);})();
/* na pagina oficial, depois de o jogo carregar nenhum outro script pode entrar */
if(OFICIAL){const m=document.createElement('meta');m.httpEquiv='Content-Security-Policy';m.content="script-src 'none'";document.head.append(m);}
