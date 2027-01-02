/* ==== SEGUNDA ABA: LETRAS DA CACÁ ====
   Ensina os sons, as letras, as sílabas e as primeiras palavras. O conteúdo vem de src/letras.json (CURSO).
   Não mexe no passeio: guarda o progresso em chave própria e não dá estrelas.
   Duas cenas: 'letras' (a trilha) e 'licao'. Aproveita o desenho e a matemática de game.js e brincadeiras.js. */

/* ---- letras de massinha: caixa 100x140; cada item é um traço, na ordem e no sentido de escrever ---- */
const LETRA={
 A:['M50 0L6 140','M50 0L94 140','M22 92L78 92'],
 B:['M14 0L14 140','M14 0L48 0C92 0 92 66 48 66L14 66','M14 66L54 66C102 66 102 140 54 140L14 140'],
 C:['M92 26C74 -10 8 -10 8 70C8 150 74 150 92 114'],
 D:['M14 0L14 140','M14 0L40 0C110 0 110 140 40 140L14 140'],
 E:['M16 0L16 140','M16 0L86 0','M16 68L74 68','M16 140L86 140'],
 F:['M16 0L16 140','M16 0L86 0','M16 68L74 68'],
 G:['M92 26C74 -10 8 -10 8 70C8 150 92 150 92 82L58 82'],
 H:['M12 0L12 140','M88 0L88 140','M12 70L88 70'],
 I:['M50 0L50 140'],
 J:['M74 0L74 98C74 152 20 152 16 108'],
 K:['M14 0L14 140','M86 0L14 78','M40 52L90 140'],
 L:['M18 0L18 140L86 140'],
 M:['M8 140L8 0','M8 0L50 84L92 0','M92 0L92 140'],
 N:['M12 140L12 0','M12 0L88 140','M88 140L88 0'],
 O:['M50 0C-8 0 -8 140 50 140C108 140 108 0 50 0'],
 P:['M14 0L14 140','M14 0L50 0C102 0 102 76 50 76L14 76'],
 Q:['M50 0C-8 0 -8 140 50 140C108 140 108 0 50 0','M62 104L94 146'],
 R:['M14 0L14 140','M14 0L50 0C100 0 100 72 50 72L14 72','M48 72L90 140'],
 S:['M86 22C70 -10 12 -8 14 36C16 74 88 62 88 104C88 150 24 152 10 114'],
 T:['M50 0L50 140','M8 0L92 0'],
 U:['M12 0L12 88C12 157 88 157 88 88L88 0'],
 V:['M6 0L50 140','M50 140L94 0'],
 W:['M2 0L26 140L50 40L74 140L98 0'],
 X:['M10 0L90 140','M90 0L10 140'],
 Y:['M8 0L50 70','M92 0L50 70L50 140'],
 Z:['M12 0L88 0L12 140L88 140']};
const SINAL={'´':['M44 -22L64 -46'],'^':['M26 -22L50 -46L74 -22'],'~':['M24 -26C36 -50 46 -42 50 -34C56 -22 66 -20 76 -42'],'ç':['M52 140L52 156C76 158 70 182 42 174']};
const COMSINAL={'Á':'A´','É':'E´','Í':'I´','Ó':'O´','Ú':'U´','Ê':'E^','Ô':'O^','Â':'A^','Ã':'A~','Õ':'O~','Ç':'Cç'};
const tracosDe=c=>{const q=COMSINAL[c];return q?[...LETRA[q[0]],...SINAL[q[1]]]:LETRA[c]||[];};
/* cor da massinha: [lado, corpo, luz] */
const MASSA={verm:['#a8281f','#e5533d','#ff9c84'],azul:['#1c5f9e','#3b94d9','#9bd2f7'],verd:['#3c7d22','#6cb83f','#bce68f'],roxo:['#6b3a94','#a066c9','#dab5f0'],cinz:['#c9b99c','#e6d9bf','#f4ecda']};
/* quatro camadas: sombra, lado, corpo e luz */
function massinha(q,P,cor){const[a,b,d]=MASSA[cor],r=(c,w,dx,dy)=>{q.save();q.translate(dx,dy);q.strokeStyle=c;q.lineWidth=w;for(const p of P)q.stroke(p);q.restore();};
 q.lineCap=q.lineJoin='round';r('rgba(60,35,15,.2)',27,3,9);r(a,27,0,3);r(b,24,0,-1);q.globalAlpha*=.85;r(d,5,-4,-6);}
/* x,y = centro; h = altura da maiúscula. Cada letra é desenhada uma vez e fica guardada; passando de 10 milhões de pontos (40 MB), recomeça */
let PRONTA={},pontos=0;
function letra(c,x,y,h,cor='azul'){const e=h/140,id=c+cor+Math.round(h);let q=PRONTA[id];
 if(!q){if(pontos>1e7){PRONTA={};pontos=0;}q=PRONTA[id]=document.createElement('canvas');q.width=Math.ceil(220*e);q.height=Math.ceil(270*e);const k=q.getContext('2d');k.scale(e,e);k.translate(60,65);massinha(k,tracosDe(c).map(s=>new Path2D(s)),cor);pontos+=q.width*q.height;}
 g.drawImage(q,x-110*e,y-135*e);}
const larg=c=>c==='I'?46:c==='M'||c==='W'?108:100,VAO=34;
const comprimento=w=>[...w].reduce((s,c)=>s+larg(c)+VAO,-VAO)/140;
/* palavra com altura h, encolhida até caber em max; cor pode ser uma lista, uma por letra */
function palavra(w,x,y,h,cor,max=1e4){h=Math.min(h,max/comprimento(w));const e=h/140;let u=x-comprimento(w)*h/2;[...w].forEach((c,i)=>{const z=larg(c)*e;letra(c,u+z/2,y,h,Array.isArray(cor)?cor[i]:cor);u+=z+VAO*e;});}

/* ---- peças de tela ---- */
const DISCO={feita:['#a36a10','#f5b82e','#fff8e7'],aberta:['#3c7d22','#6cb83f','#fff8e7'],fechada:['#a99c86','#d3c7b0','#ece3d2']};
function disco(x,y,r,m){const[a,b,c]=DISCO[m];oval(x,y+r*.23,r,r*.94,'rgba(40,25,10,.2)');oval(x,y+r*.125,r,r*.96,a);oval(x,y,r,r*.96,b);oval(x,y,r*.8,r*.77,c);}
function botaoSom(x,y,r){disco(x,y,r,'aberta');oval(x,y,r*.8,r*.77,'#6cb83f');const e=r/92;g.save();g.translate(x-8*e,y-2*e);g.scale(e,e);g.fillStyle=g.strokeStyle='#fff';g.lineWidth=11;g.lineCap='round';
 g.beginPath();g.moveTo(-42,-16);g.lineTo(-22,-16);g.lineTo(6,-40);g.lineTo(6,40);g.lineTo(-22,16);g.lineTo(-42,16);g.fill();for(const q of[22,42]){g.beginPath();g.arc(8,0,q,-.8,.8);g.stroke();}g.restore();}
function lugarVazio(x,y,w,h=w){caixa(x,y,w,h,70,'#fdeec4');g.save();g.setLineDash([34,26]);g.strokeStyle='#e8a54b';g.lineWidth=10;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,70);g.stroke();g.restore();}
function pedrinha(x,y,w,acesa){const k=w/112;oval(x,y+28*k,w,92*k,'rgba(40,25,10,.2)');oval(x,y+14*k,w,92*k,acesa?'#a36a10':'#a99c86');oval(x,y,w,92*k,acesa?'#f5b82e':'#ece3d2');}
function texto(s,x,y,h,cor,max,borda){g.save();g.textAlign='center';g.lineJoin='round';const f=n=>g.font='bold '+n+'px ui-rounded,"SF Pro Rounded",system-ui,sans-serif';f(h);f(Math.min(h,h*max/g.measureText(s).width));if(borda){g.strokeStyle=borda;g.lineWidth=9;g.strokeText(s,x,y);}g.fillStyle=cor;g.fillText(s,x,y);g.restore();}
/* as duas abas: iguais no início, no mapa e na trilha */
function abas(nasLetras){caixa(520,182,480,176,60,'rgba(120,80,40,.35)');[405,635].forEach((x,i)=>{const on=!!i===nasLetras;caixa(x,182,218,152,46,on?'#fff8e7':'rgba(255,248,231,.5)',on?'#e8a54b':0);g.globalAlpha=on?1:.6;if(i){letra('A',x-36,180,84,'verm');letra('B',x+38,180,84);}else fit(carroSpr(),x,182,150);g.globalAlpha=1;});}
/* devolve true se o toque era nas abas */
function tocaAba(p){if(p.x<290||p.x>750||p.y<94||p.y>270)return false;const quer=p.x>520;pop(quer?740:600);if(quer&&scene!=='letras')go('letras');else if(!quer&&scene!=='map')go('map',scene==='start'?{inicio:1}:{});return true;}

/* ==== VOZ ====
   Cada fala tem uma chave (l_...) feita do próprio texto. Havendo audio/<chave>.mp3 para a lição inteira, tocam os MP3;
   enquanto não houver, fala a voz em português do Brasil do aparelho; sem ela, a tela mostra o modelo e o pedido escrito.
   Uma lição usa uma voz só. Lista das falas: docs/letras-falas.md (python3 tools/letras.py falas). */
const semAcento=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const chaveDe=s=>semAcento(s).toLowerCase().replace(/[^a-z]+/g,'_').replace(/^_|_$/g,'');
/* sílaba leva o acento na chave, porque "pó" e "pô" são sons diferentes */
const chaveSil=s=>s.normalize('NFD').toLowerCase().replace(/\u0301/g,'1').replace(/\u0302/g,'2').replace(/\u0303/g,'3').replace(/\u0327/g,'4');
/* s = o que a voz diz (letras e sílabas como soam); lido = como se escreve na tela, quando não há voz */
const fala=(s,antiga,lido)=>({c:'l_'+chaveDe(s),s,v:.85,antiga,lido:lido||s}),silaba=s=>({c:'l_s_'+chaveSil(s),s,v:.7});
const Voz={
 fila:[],atual:null,falhas:0,pausa:0,provou:false,gravada:false,achada:null,viu:-9,acordou:false,
 sintese(){try{return window.speechSynthesis&&window.SpeechSynthesisUtterance?window.speechSynthesis:null;}catch(_){return null;}},
 /* só português do Brasil; primeiro as vozes do próprio aparelho, sem as de brincadeira do iPhone */
 procura(){if(Voz.achada||t-Voz.viu<.5)return Voz.achada;Voz.viu=t;const s=Voz.sintese();if(!s)return null;
  const nota=v=>(v.localService===false?0:4)+(/luciana|francisca|maria/i.test(v.name)?2:0)-(/eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i.test(v.name)?3:0);
  try{Voz.achada=[...s.getVoices()].filter(v=>/^pt[-_]br/i.test(v.lang)).sort((a,b)=>nota(b)-nota(a))[0]||null;}catch(_){}return Voz.achada;},
 muda(){return !Voz.gravada&&(Voz.falhas>1||!Voz.procura());},
 ocupada(){return !!Voz.atual||Voz.fila.length>0;},
 falando(){return !!Voz.atual&&Voz.atual.som;},
 /* lista de falas; `ao` corre quando a fala começa */
 diz(L,corta=true){if(corta)Voz.para();Voz.fila.push(...L.map(f=>({...f,pedida:t})));},
 para(){Voz.fila=[];if(Voz.atual){const a=Voz.atual;Voz.atual=null;if(a.mp3)hush();if(a.u)Voz.cancela();}},
 cancela(){const s=Voz.sintese();try{if(s)s.cancel();}catch(_){}Voz.pausa=t+.09;},
 /* o iPhone só deixa falar depois de um toque acabar: uma fala vazia abre o caminho */
 acorda(){if(Voz.provou||Voz.atual||scene!=='letras'&&scene!=='licao')return;const s=Voz.sintese();if(!s)return;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;s.speak(u);Voz.acordou=true;}catch(_){}},
 passo(){const a=Voz.atual;if(a&&a.comecou&&!a.fim&&t>a.comecou+.4){const s=Voz.sintese();/* o iPhone às vezes acaba de falar e não avisa */if(s&&!s.speaking&&!s.pending)a.fim=true;}
  if(a){if(a.mp3?t>a.t0+.3&&calado():a.fim)Voz.atual=null;
   else if(a.u&&!a.comecou&&t>a.t0+3){Voz.falhas++;Voz.atual=null;Voz.cancela();}/* voz que não arranca */
   else if(t>a.ate){Voz.atual=null;if(a.u)Voz.cancela();if(a.mp3)hush();}/* fala que não avisa o fim */
   else return;Voz.pausa=Math.max(Voz.pausa,t+.1);}
  if(!Voz.fila.length||t<Voz.pausa)return;const f=Voz.fila[0],usaVoz=!Voz.muda()&&!Voz.gravada;
  if(usaVoz&&!Voz.acordou&&t-f.pedida<3)return;
  Voz.fila.shift();if(f.ao)f.ao();
  const n={t0:t,ate:t+.5,som:false};Voz.atual=n;
  const mp3=Voz.gravada?f.c:!usaVoz&&f.antiga in VOICE?f.antiga:null;
  if(mp3&&ac&&ac.state==='running'){n.mp3=n.som=true;n.ate=t+8;say(mp3,true);return;}
  if(!usaVoz||!Voz.acordou){if(!f.ao)Voz.atual=null;return;}
  n.ate=t+4+f.s.length*.14/f.v;n.som=true;
  try{const s=Voz.sintese(),u=n.u=new SpeechSynthesisUtterance(f.s);u.voice=Voz.achada;u.lang='pt-BR';u.rate=f.v;
   u.onstart=()=>{n.comecou=t;n.ate=t+1+f.s.length*.1/f.v;Voz.provou=true;Voz.falhas=0;};u.onend=()=>{n.fim=true;};
   u.onerror=e=>{n.fim=true;if(Voz.atual===n&&e.error!=='interrupted'&&e.error!=='canceled')Voz.falhas++;};
   if(s.paused)s.resume();s.speak(u);}catch(_){n.fim=true;Voz.falhas++;}}};
for(const n of['touchend','click'])addEventListener(n,()=>Voz.acorda(),true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)Voz.para();else if(scene==='licao')licao.repete();});

/* ==== PROGRESSO: lições feitas, na ordem em que acabaram; `viu` = exercícios em que a mão já ensinou o gesto ==== */
const CHAVE_LETRAS='passeio-caca-letras-1';
const LICOES=CURSO.unidades.flatMap((u,i)=>u.licoes.map((l,j)=>({...l,u:i,j}))),LICAO=new Map(LICOES.map(l=>[l.id,l]));
let FEITO={f:[],viu:[]};
/* junta o que está guardado com o que está na memória: nada do que foi feito se perde, nem com o jogo aberto duas vezes */
function leLetras(){try{const s=JSON.parse(localStorage.getItem(CHAVE_LETRAS)||'null')||{};FEITO={f:[...new Set([...lista(s.f).filter(i=>LICAO.has(i)),...FEITO.f])],viu:[...new Set([...lista(s.viu).filter(i=>i==='tracar'||i==='montar'),...FEITO.viu])]};}catch(_){}}
function guardaLetras(){leLetras();try{localStorage.setItem(CHAVE_LETRAS,JSON.stringify(FEITO));}catch(_){}}
const licaoFeita=l=>FEITO.f.includes(l.id),deLetra=l=>l.receita==='letra'||l.receita==='familia',/* as letras de uma unidade abrem por qualquer ordem; palavras e frases pedem a lição anterior */
 licaoAberta=l=>l.j===0||deLetra(l)||licaoFeita(l)||licaoFeita(CURSO.unidades[l.u].licoes[l.j-1]);
/* a lição da vez segue a última que a criança acabou; quem começa nas vogais continua nas vogais */
function daVez(){const u=LICOES.findIndex(l=>l.id===FEITO.f[FEITO.f.length-1]);return LICOES.slice(u+1).find(l=>!licaoFeita(l)&&licaoAberta(l))||LICOES.find(l=>!licaoFeita(l)&&licaoAberta(l));}

/* ==== FALAS ==== */
const maius=s=>s[0].toUpperCase()+s.slice(1),nomeFig=k=>CURSO.figuras[k].nome,semArtigo=k=>nomeFig(k).replace(/^(os|o|a) /,''),artigo=k=>(/^(os|o|a) /.exec(nomeFig(k))||[])[1];
const nomeLetra=c=>CURSO.letras[c].fala,falaSil=s=>CURSO.silabas[s[0]][s],daPalavra=w=>w.toLowerCase();
const velha=(p,k)=>p+k;/* gravações do passeio, usadas só se o aparelho não tiver voz */
const esse=k=>artigo(k)?fala({o:'Esse é ',a:'Essa é ',os:'Esses são '}[artigo(k)]+nomeFig(k)+'.',velha('is_',k)):fala('Aqui a Cacá diz: '+k+'.');
const figura=v=>({k:'fig',v}),umaLetra=v=>({k:'letra',v}),umaSilaba=v=>({k:'sil',v});
const igual=(a,b)=>a.k===b.k&&a.v===b.v;
/* o que se diz ao tocar num cartão de "conhecer" */
function falaCartao(c){if(c.k==='sil')return silaba(falaSil(c.v));if(c.k==='letra')return fala(maius(nomeLetra(c.v))+'.');
 if(!c.letra)return fala(maius(nomeFig(c.v))+'.',velha('is_',c.v));const L=CURSO.letras[c.letra];return fala(L.tem?maius(semArtigo(c.v))+' tem '+L.fala+'.':maius(L.fala)+', de '+semArtigo(c.v)+'.');}
const erroFala=o=>o.k==='fig'?esse(o.v):o.k==='letra'?fala('Essa é a letra '+nomeLetra(o.v)+'.'):fala('Esse é o '+falaSil(o.v)+'.');

/* ==== RECEITAS: cada lição vira uma lista de 3 a 6 passos ==== */
/* letras e sons parecidos não aparecem juntos */
const PARECIDAS=['PB','MN','CG'],parecidas=(a,b)=>PARECIDAS.some(p=>p.includes(a)&&p.includes(b));
const letrasAntes=l=>LICOES.slice(0,LICOES.indexOf(l)).filter(q=>q.receita==='letra'||q.receita==='familia').map(q=>q.itens[0]);
const pedacosDe=w=>{const q=CURSO.palavras[w];return q.sil.length>1?q.sil.map((s,i)=>({s,f:silaba(q.fala[i])})):[...w].map(s=>({s,f:silaba(nomeLetra(s))}));};/* OI e AI montam-se com as letras */
function achar(q,certa,outras,n,mais){return{tipo:'achar',q,certa,ops:sorteia([certa,...sorteia(outras.filter(o=>!igual(o,certa))).slice(0,n-1)]),...mais};}
function montar(w,l){const p=pedacosDe(w),q={tipo:'montar',w,p};
 if(l.u>5&&p.length<4){const S=letrasAntes(l).filter(c=>CURSO.silabas[c]&&![...semAcento(w)].some(d=>d===c||parecidas(d,c))).flatMap(c=>Object.keys(CURSO.silabas[c]));
  q.intrusa=sorteia(S).find(s=>!p.some((_,i)=>p.map((x,j)=>i===j?s:x.s).join('')in CURSO.palavras));}return q;}
function ler(w,l,n){const fim=LICOES.indexOf(l),vistas=[...new Set(LICOES.slice(0,fim+1).filter(q=>q.receita==='palavras'||q.receita==='ler').flatMap(q=>q.itens))],gente=['CACÁ','OI','AI'];
 let o=vistas.filter(v=>v!==w&&(l.id==='3.7'||!gente.includes(v)||!gente.includes(w)));if(l.u<8){const dif=o.filter(v=>v.slice(0,2)!==w.slice(0,2));if(dif.length>=n-1)o=dif;}
 const f=v=>figura(CURSO.palavras[v].fig);return{...achar('ler',f(w),o.map(f),n),tipo:'ler',w};}
const RECEITA={
 figuras(l){const F=l.itens.map(figura);return[{tipo:'conhecer',cartoes:F},...sorteia(F).map((c,i)=>achar('fig',c,F,i<2?2:3))];},
 pedacinhos:l=>l.itens.map(k=>({tipo:'pedacinhos',fig:k,p:CURSO.ouvir[k].map(silaba)})),
 som:l=>l.itens.map(q=>achar(q.pergunta,figura(q.certa),[figura(q.contra)],2,{de:figura(q.de)})),
 letra(l){const c=l.itens[0],L=umaLetra(c),f=CURSO.letras[c].fig,ant=letrasAntes(l).map(umaLetra),com=semAcento(c);
  const outras=CURSO.unidades[0].licoes.flatMap(q=>q.itens).filter(k=>semAcento(semArtigo(k))[0].toUpperCase()!==com).map(figura);
  return[{tipo:'conhecer',cartoes:[L,{...figura(f),letra:c}]},{tipo:'tracar',c},achar('letra',L,[umaLetra(l.contra)],2),achar('comeca',figura(f),outras,2,{de:L}),achar('letra',L,ant.length?ant:[umaLetra(l.contra)],3)];},
 revisao:l=>sorteia(l.itens).map(c=>achar('letra',umaLetra(c),l.itens.map(umaLetra),3)),
 familia(l){const c=l.itens[0],q=CURSO.letras[c],F=Object.keys(CURSO.silabas[c]).map(umaSilaba),[a,b]=sorteia(F);
  return[{tipo:'conhecer',cartoes:[umaLetra(c),{...figura(q.fig||q.tem),letra:c}]},{tipo:'tracar',c},{tipo:'conhecer',cartoes:F},achar('sil',a,F,2),achar('sil',b,F,3)];},
 palavras:l=>[...l.itens.map(w=>montar(w,l)),...[...l.itens,...l.rever||[]].map(w=>ler(w,l,2))],
 ler:l=>[...l.itens.map(w=>ler(w,l,3)),montar(l.itens[l.itens.length-1],l)]};
const passosDe=l=>RECEITA[l.receita](l);
const EM={o:'no ',a:'na ',os:'nos '};
function pedidoDe(p){switch(p.tipo){
 case'conhecer':return[fala('Toque para ouvir.')];
 case'pedacinhos':return[fala('Vamos partir a palavra '+semArtigo(p.fig)+'. Toque nas pedras.')];
 case'tracar':return[fala('Passe o dedo na letra '+nomeLetra(p.c)+'.',0,'Passe o dedo na letra '+p.c+'.')];
 case'montar':return[fala('Monte a palavra '+daPalavra(p.w)+'.')];
 case'ler':return[fala('Leia e toque na figura.')];/* nunca diz a palavra antes */}
 const v=p.certa.v;switch(p.q){case'fig':return[fala('Toque '+EM[artigo(v)]+semArtigo(v)+'.',velha('find_',v))];case'letra':return[fala('Toque na letra '+nomeLetra(v)+'.',0,'Toque na letra '+v+'.')];case'sil':return[fala('Toque no '+falaSil(v)+'.',0,'Toque no '+v+'.')];
  case'comeca':return[fala('Qual começa com '+nomeLetra(p.de.v)+'?',0,'Qual começa com '+p.de.v+'?')];case'rima':return[fala(maius(semArtigo(p.de.v))+' rima com quem?'),...nomesDe(p)];default:return[fala('Quem começa igual a '+semArtigo(p.de.v)+'?'),...nomesDe(p)];}}
/* rima e começo igual: a voz nomeia as opções na ordem da tela, uma fala por nome */
const nomesDe=p=>p.ops.map(o=>fala(maius(semArtigo(o.v))+'!'));
function certoDe(p){switch(p.tipo){
 case'conhecer':return[];case'pedacinhos':return[fala(maius(semArtigo(p.fig))+'!')];case'tracar':return[fala('Letra '+nomeLetra(p.c)+'!')];
 case'montar':return[...p.p.map(q=>q.f),fala(maius(daPalavra(p.w))+'!')];case'ler':return[fala('Isso! '+maius(daPalavra(p.w))+'.')];}
 const v=p.certa.v;switch(p.q){case'fig':return[fala('Isso! '+maius(nomeFig(v))+'.',velha('is_',v))];case'letra':return[fala('Isso! Letra '+nomeLetra(v)+'.')];case'sil':return[fala('Isso! '+maius(falaSil(v))+'.')];
  case'comeca':return[fala(maius(nomeLetra(p.de.v))+', de '+semArtigo(v)+'.')];default:return[fala(maius(semArtigo(p.de.v))+', '+semArtigo(v)+'.')];}}
const CONSEGUIU=fala('Você conseguiu!','parabens'),CHEGA=fala('Chega por hoje? Vamos brincar lá fora!'),ESCOLHA=fala('Toque no botão verde.');
/* tudo o que uma lição pode dizer: serve para a lista de gravação e para saber se ela já está toda gravada */
function falasDe(l,P){const L=l.explica?[fala(l.explica)]:[];for(const p of P){L.push(...pedidoDe(p),...certoDe(p));if(p.cartoes)L.push(...p.cartoes.map(falaCartao));if(p.ops)L.push(...p.ops.filter(o=>!igual(o,p.certa)).map(erroFala));
  if(p.p)L.push(...p.p.map(q=>q.f||q));if(p.intrusa)L.push(silaba(falaSil(p.intrusa)));if(p.tipo==='ler')L.push(...pedacosDe(p.w).map(q=>q.f));}return[...L,CONSEGUIU];}

const falasTrilha=()=>[CHEGA,ESCOLHA,...CURSO.unidades.map(u=>fala(u.nome))];

/* ==== TRILHA: uma unidade por tela, sem rolagem ==== */
const NOL=[[300,2000],[640,1930],[850,1690],[620,1450],[290,1290],[270,980],[600,860],[850,660]].map(([x,y])=>({x,y}));
const FUNDO_LETRAS=['bg','bg_fazenda','bg_lago','bg_praia','bg','bg_fazenda','bg_lago','bg_praia','bg_noite'],CORNO=['verm','azul','roxo','verd'];
let uniAberta=null,seguidas=0,jaChega=false;
/* o que o botão mostra: antes, a letra ou a palavra; depois de feita, a figura aprendida */
function rotulo(l,feita){const c=l.itens[0];switch(l.receita){case'figuras':case'pedacinhos':return[figura(c)];case'som':return[figura(c.de),figura(c.certa)];case'revisao':return[{k:'txt',v:'AEIOU'}];
 case'letra':case'familia':return[feita?figura(CURSO.letras[c].fig||CURSO.letras[c].tem):{k:'txt',v:c}];default:return[feita?figura(CURSO.palavras[c].fig):{k:'txt',v:c}];}}
function desenhaRotulo(R,x,y,cor){if(R.length>1){R.forEach((q,i)=>figuraNo(q.v,x+(i?42:-42),y-4,88));return;}const q=R[0];if(q.k==='fig')figuraNo(q.v,x,y-4,130);else palavra(q.v,x,y-2,112,cor,158);}
/* figura comprida (carro, toalha) ganha um pouco de tamanho para pesar o mesmo que as outras */
function figuraNo(k,x,y,s){const f=CURSO.figuras[k].f,i=img[f];if(!i||!i.width)return;const a=Math.min(i.width,i.height)/Math.max(i.width,i.height);fit(f,x,y,s*Math.min(1.22,Math.pow(a,-.4)),0,true);}
const letras={
 init(o={}){leLetras();Voz.falhas=0;Voz.gravada=falasTrilha().every(f=>f.c in VOICE);const v=daVez();S.u=o.u!==undefined?o.u:o.nova?LICAO.get(o.nova).u:uniAberta!==null?uniAberta:v?v.u:0;uniAberta=S.u;S.nova=o.nova;S.vez=v;
  S.L=LICOES.filter(l=>l.u===S.u);S.bal=null;S.vai=null;const na=S.L.indexOf(v),ab=S.L.findIndex(l=>!licaoFeita(l)&&licaoAberta(l));/* visitando outra unidade, a seta mostra por onde começar nela */S.no=na>=0?na:ab<0?null:ab;
  if(o.nova&&seguidas>=3&&!jaChega){jaChega=true;S.chega=true;Voz.diz([CHEGA]);}else if(!o.nova)Voz.diz([fala(CURSO.unidades[S.u].nome),...(S.no===null?[]:[ESCOLHA])]);},
 down(p){if(S.vai)return;const n=CURSO.unidades.length;
  if(S.u<n-1&&dist(p,PROX)<115){pop(600);go('letras',{u:S.u+1});return;}if(S.u>0&&dist(p,ANT)<115){pop(500);go('letras',{u:S.u-1});return;}
  const q=perto(S.L.map((l,i)=>({l,i,...NOL[i]})),p,165);if(!q)return;if(!licaoAberta(q.l)){/* fechada: treme, e a lição que a abre pula e é dita */S.bal={i:q.i,t:t+.5};S.olha=t;tone(330,.2,.12,0,'sine');Voz.diz([ESCOLHA]);return;}
  pop(660);Voz.para();S.vai={l:q.l,i:q.i,t:t+.1};},
 draw(){Voz.passo();const N=NOL,L=S.L,vez=S.no,fim=L.every(licaoFeita);
  for(let i=0;i<L.length-1;i++){const A=N[i],B=N[i+1],n=Math.round(dist(A,B)/62),ac=licaoAberta(L[i+1]);for(let j=1;j<n;j++){g.globalAlpha=ac?1:.5;spr('pedra',mix(A.x,B.x,j/n),mix(A.y,B.y,j/n)+18,66);}g.globalAlpha=1;}
  L.forEach((l,i)=>{const{x:X,y}=N[i],ok=licaoFeita(l),ab=licaoAberta(l),x=X+(S.bal&&S.bal.i===i&&S.bal.t>t?Math.sin(t*26)*8:0),e=t-enterT,pul=S.nova===l.id&&e<1?1+Math.sin(suave(e)*3.14)*.25:S.vai&&S.vai.i===i?.94:S.olha&&i===vez&&t-S.olha<1.2?1+Math.abs(Math.sin((t-S.olha)*5.2))*.16:1;
   if(S.nova===l.id&&e<1.6)brilho(x,y,165);g.save();g.translate(x,y);g.scale(pul,pul);disco(0,0,112,ok?'feita':ab?'aberta':'fechada');const R=rotulo(l,ok);g.globalAlpha=ab?1:R[0].k==='txt'?.55:.45;desenhaRotulo(R,0,0,CORNO[i%4]);g.globalAlpha=1;if(!ab)fit('cadeado',62,66,84);g.restore();});
  if(vez!==null){const q=N[vez];if(!S.vai)aqui(q);carro(q.x-4,q.y+172,1,.5);}
  const n=CURSO.unidades.length;if(S.u<n-1){if(fim)brilho(PROX.x,PROX.y,112+Math.sin(t*3.2)*4);seta(PROX.x,PROX.y,1,170);}if(S.u>0)seta(ANT.x,ANT.y,-1,170);
  for(let i=0;i<n;i++){const x=540+(i-(n-1)/2)*52,on=i===S.u,r=on?20:13;oval(x,70,r,r,'#fff8e7');oval(x,70,r*.68,r*.68,CURSO.unidades[i].licoes.every(licaoFeita)?'#6cb83f':on?'#e8a54b':'#d7c3a0');}
  const u=CURSO.unidades[S.u];texto(S.chega?CHEGA.s:u.nome,630,2204,46,'#fff8e7',780,'#5a3a20');/* para o adulto */texto(u.dica,630,2257,34,'#fff8e7',820,'#5a3a20');
  abas(true);if(S.vai&&t>S.vai.t)go('licao',S.vai.l.id);}};

/* ==== LIÇÃO ==== */
const CARTOES={2:[[300,1120],[780,1120]],3:[[300,800],[780,800],[540,1280]],4:[[300,640],[780,640],[300,1120],[780,1120]],5:[[300,640],[780,640],[300,1120],[780,1120],[540,1600]]};
const RESPOSTAS={2:[[290,1500],[790,1500]],3:[[290,1330],[790,1330],[540,1810]]};
const PEDRAS={2:[390,690],3:[240,540,840],4:[165,415,665,915]},ESPACOS={2:[[375,705],300],3:[[230,540,850],290],4:[[192,424,656,888],216]},LUGAR_PECA=[[290,1510],[790,1510],[290,1850],[790,1850]];
const OUVIR={x:170,y:470},OUVIR2={x:930,y:2030},PEDIDO={x:665,y:600};
function desenhaItem(c,x,y,s,cor='azul'){if(c.k==='fig')figuraNo(c.v,x,y,s*.72);else if(c.k==='letra')letra(c.v,x,y,s*.58,cor);else palavra(c.v,x,y,s*.4,cor,s*.8);}
const temCartao=p=>p.tipo!=='conhecer'&&p.tipo!=='tracar',botaoOuvir=p=>temCartao(p)?OUVIR:OUVIR2;
const licao={
 init(id){const l=S.l=LICAO.get(id)||LICOES[0];S.passos=passosDe(l);S.n=S.passos.length;S.i=0;Voz.gravada=falasDe(l,S.passos).every(f=>f.c in VOICE);licao.abre();},
 /* entra num passo: o pedido é sempre falado */
 abre(){const p=S.p=S.passos[S.i];Object.assign(S,{err:0,ajuda:false,falou:false,tocou:false,parado:t,certa:0,drag:null,t0:t,maoT:0,ops:null,c:null,pc:null,muda:Voz.muda()});
  EX[p.tipo].init(p);const L=[...(S.i===0&&S.l.explica?[fala(S.l.explica)]:[]),...pedidoDe(p)];Voz.diz([...L,...(EX[p.tipo].entrada?EX[p.tipo].entrada(p):[])]);},
 /* dizer outra vez o pedido */
 repete(){if(S.fim||S.certa)return;Voz.diz(pedidoDe(S.p));},
 acertou(){if(S.certa)return;S.certa=t;S.drag=null;[659,880].forEach((f,i)=>ac&&tone(f,.35,.1,ac.currentTime+i*.13));Voz.diz(certoDe(S.p));},
 errou(o,falas){o.nao=t+.6;S.err++;if(S.err>1)S.ajuda=true;Voz.diz([...falas,...pedidoDe(S.p)]);},
 segue(){const p=S.p;if(S.err>1&&!p.volta&&p.ops)S.passos.push({...p,volta:true,ops:sorteia([p.certa,p.ops.find(o=>!igual(o,p.certa))])});
  if(p.tipo==='montar'&&S.err>1&&!p.volta)S.passos.push({...p,volta:true,intrusa:null});
  S.i++;if(S.i<S.passos.length){licao.abre();return;}
  S.p=null;S.fim=t;if(!licaoFeita(S.l))FEITO.f.push(S.l.id);guardaLetras();seguidas++;winT=t+2.6;Voz.diz([CONSEGUIU]);[523,659,784].forEach((q,i)=>ac&&tone(q,.4,.09,ac.currentTime+i*.14));},
 down(p){/* acabado o passo, um toque segue adiante sem esperar a voz */if(S.fim){if(t-S.fim>.9){pop(660);go('letras',{nova:S.l.id});}return;}if(S.certa){if(t-S.certa>.9)licao.segue();return;}S.parado=t;S.maoT=0;S.tocou=true;const b=botaoOuvir(S.p);if(dist(p,b)<130){pop(620);licao.repete();return;}
  /* o toque responde na hora e corta a voz: esperar a fala acabar parecia jogo travado */EX[S.p.tipo].down(p);},
 move(p){const e=S.p&&EX[S.p.tipo];if(!e||!e.move||S.certa)return;if(S.drag)S.parado=t;e.move(p);},
 up(){const e=S.p&&EX[S.p.tipo];if(e&&e.up&&!S.certa)e.up();S.drag=null;},
 /* a cada 8 s parada: primeiro repete o pedido (e mostra a mão, onde o gesto é novo); depois dá a ajuda do segundo erro; depois, silêncio */
 cuida(){const p=S.p,e=EX[p.tipo];if(S.muda&&!Voz.muda()){S.muda=false;licao.repete();return;}S.muda=Voz.muda();
  if(e.mao&&!FEITO.viu.includes(p.tipo)&&e.pronta()){FEITO.viu.push(p.tipo);guardaLetras();S.maoT=t;}
  if(Voz.ocupada()||S.drag||S.maoT){S.parado=t;return;}if(t-S.parado<8)return;S.parado=t;
  if(!S.falou){S.falou=true;licao.repete();}else if(!S.ajuda)S.ajuda=true;else if(!S.tocou)return;
  S.tocou=false;if(e.mao)S.maoT=t;},
 draw(){Voz.passo();if(S.fim){licao.drawFim();return;}
  if(S.certa){if(t-S.certa>1.2&&!Voz.ocupada()){licao.segue();if(S.fim){licao.drawFim();return;}}}
  else licao.cuida();
  const p=S.p,e=EX[p.tipo];licao.topo();
  if(temCartao(p)){shadow(170,905,100);cap(170,905,S.certa?'happy':'idle',250);caixa(PEDIDO.x,PEDIDO.y,730,600,90);}else{shadow(170,2130,90);cap(170,2130,S.certa?'happy':'idle',220);}
  const b=botaoOuvir(p),f=Voz.falando()?1+Math.sin(t*9)*.05:1;botaoSom(b.x,b.y,92*f);e.draw(p);
  if(Voz.muda())licao.legenda(S.l.explica&&!S.i&&t-S.t0<4?S.l.explica:pedidoDe(p)[0].lido);if(S.maoT&&!S.certa){const D=e.maoDura||3.4,q=t-S.maoT;if(q>D)S.maoT=0;else e.mao(p,q,D);}},
 /* uma pedrinha por passo; o carro anda. O passo que volta não ganha pedrinha */
 topo(){const n=S.n,p=Math.min(120,720/n),x0=640-(n-1)*p/2,i=Math.min(S.i,n-1);for(let k=0;k<n;k++){const x=x0+k*p;oval(x,178,44,38,'rgba(40,25,10,.2)');oval(x,170,44,38,k<S.i?'#3c7d22':'#a99c86');oval(x,165,40,33,k<S.i?'#6cb83f':'#ece3d2');if(k===i)fit(carroSpr(),x,142,120);}},
 /* sem voz: o pedido aparece escrito, para o adulto ler alto */
 legenda(s){caixa(645,258,800,62,31,'rgba(255,248,231,.95)');texto(s,645,271,38,'#5a3a20',750);},
 drawFim(){const k=suave((t-S.fim)/.4);shadow(300,1445,170);cap(300,1130,'happy',430);g.save();g.translate(770,1130);g.scale(k,k);brilho(0,0,300);caixa(0,0,480,480,90,'#fff8e7','#f5b82e');const R=rotulo(S.l,true);
  if(R.length>1)R.forEach((q,i)=>figuraNo(q.v,i?105:-105,0,190));else if(R[0].k==='fig')figuraNo(R[0].v,0,0,340);else palavra(R[0].v,0,0,200,CORNO.concat('verm'),400);g.restore();
  if(Voz.muda())licao.legenda(CONSEGUIU.s);if(t>winT&&!Voz.ocupada())go('letras',{nova:S.l.id});}};

/* ==== OS 6 EXERCÍCIOS ====
   init prepara; down/move/up tocam; draw desenha; mao = mostra o gesto */
/* respostas em cartões: serve a "achar" e a "ler" */
function poeRespostas(p){const P=RESPOSTAS[p.ops.length];S.ops=p.ops.map((c,i)=>({c,x:P[i][0],y:P[i][1],nao:0}));}
function tocaResposta(q){const o=perto(S.ops,q,265);if(!o)return false;if(igual(o.c,S.p.certa)){S.foi=o;burst(o.x,o.y-20,6,CONF);licao.acertou();}else licao.errou(o,[erroFala(o.c)]);return true;}
/* voa: onde a resposta certa vai encaixar */
function desenhaRespostas(voa){for(const o of[...S.ops].sort(a=>a===S.foi?1:-1)){const certa=igual(o.c,S.p.certa),foi=S.certa&&o===S.foi,k=foi?suave((t-S.certa-.25)/.55):0;
  let x=o.x+(o.nao>t?Math.sin(t*22)*9:0),y=o.y,s=430*(S.ajuda&&certa&&!foi?1.06+Math.sin(t*4)*.015:1);
  if(foi){y-=20;brilho(x,y,270*(1-k));if(voa){x=mix(x,voa.x,k);y=mix(y,voa.y,k);s=mix(s,voa.s,k);}}
  g.save();g.globalAlpha=(S.certa&&!foi)||(S.ajuda&&!certa)?.35:1;g.translate(x,y);g.scale(s/430,s/430);caixa(0,0,430,430,80,'#fff8e7',foi?'#6cb83f':'#f0dcb4');desenhaItem(o.c,0,0,430);g.restore();}}
const EX={
 /* 1. tocar em cada cartão para ouvir; não há erro */
 conhecer:{
  init(p){const P=CARTOES[p.cartoes.length];S.c=p.cartoes.map((c,i)=>({c,x:P[i][0],y:P[i][1],on:0}));},
  down(q){const c=perto(S.c,q,255);if(!c)return;/* acende e fala na hora */c.on=t;pop(880);Voz.diz([falaCartao(c.c)]);},
  draw(){for(const c of S.c){const j=c.on?Math.max(0,1-(t-c.on)/.4):0,s=S.ajuda&&!c.on?1.04:1;g.save();g.translate(c.x,c.y);g.scale(s+j*.05,s+j*.05);caixa(0,0,430,430,80,c.on?'#fff8e7':'#ece3d2',c.on?'#f5b82e':'#f0dcb4');
    g.globalAlpha=c.on?1:.72;desenhaItem(c.c,0,0,430);g.globalAlpha=1;if(!c.on)botaoSom(158,158,40);g.restore();}
   if(!S.certa&&S.c.every(c=>c.on)&&!Voz.ocupada())licao.acertou();}},
 /* 2. achar o que a voz pede: a resposta certa voa para o lugar vazio */
 achar:{
  init:poeRespostas,
  /* tocar no modelo diz o nome dele; no resto do cartão, repete o pedido */
  down(q){if(tocaResposta(q)||q.y>=1100)return;const d=S.p.de;if(d&&q.x<650&&q.x>300&&q.y>300)Voz.diz([d.k==='letra'?fala(maius(nomeLetra(d.v))+'.'):esse(d.v)]);else licao.repete();},
  draw(p){/* sem voz no aparelho, o modelo igual à resposta aparece no cartão */const m=p.de||(Voz.muda()?p.certa:null),v=m?{x:830,y:600,s:300}:{x:665,y:600,s:420};if(m)desenhaItem(m,470,600,m.k==='sil'?380:m.k==='letra'?500:400,'verm');lugarVazio(v.x,v.y,v.s);desenhaRespostas(v);}},
 /* 3. partir a palavra: uma pedra por sílaba, da esquerda para a direita */
 pedacinhos:{
  init(p){S.acesas=0;S.pd=PEDRAS[p.p.length].map(x=>({x,y:1500,t:-9}));},
  down(q){const n=S.p.p.length,d=perto(S.pd,q,240);if(!d){if(q.y<1100)licao.repete();return;}/* pedra acesa repete o pedaço dela; apagada, acende a próxima */const j=S.pd.indexOf(d),i=j<S.acesas?j:S.acesas;if(i>=n)return;if(i===S.acesas)S.acesas++;S.pd[i].t=t;pop(600+i*110);Voz.diz([S.p.p[i]]);},
  draw(p){const n=p.p.length,j=Math.max(0,1-(t-S.pd[Math.max(0,S.acesas-1)].t)/.35);figuraNo(p.fig,PEDIDO.x,PEDIDO.y,430*(1+j*.05));
   S.pd.forEach((d,i)=>{const on=i<S.acesas,k=Math.max(0,1-(t-d.t)/.35);if(!on&&i===S.acesas&&S.ajuda)brilho(d.x,d.y,150);pedrinha(d.x,d.y-k*26,(n===4?106:112)*(1+k*.08),on);});if(!S.certa&&S.acesas===n&&!Voz.ocupada())licao.acertou();}},
 /* 4. passar o dedo na letra: a tinta fica, mesmo levantando o dedo; com 70% ela completa-se */
 tracar:{maoDura:3.6,pronta:()=>!Voz.ocupada(),
  init(p){S.T=tracosDe(p.c).map(d=>{const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d',d);const c=q.getTotalLength(),n=Math.max(2,Math.round(c/4)),P=[];for(let i=0;i<=n;i++){const a=q.getPointAtLength(c*i/n);P.push({u:a.x,v:a.y,x:540+(a.x-50)*ESC_TRACO,y:1180+(a.y-70)*ESC_TRACO,ok:false});}return P;});S.cheia=false;},
  atual:()=>S.T.find(P=>P.some(a=>!a.ok)),
  /* pinta junto ao dedo, só no traço mais perto (ou nos dois, onde se cruzam) */
  pinta(q){let L=S.T.map(P=>{let i=0,d=1e9;P.forEach((a,j)=>{const e=dist(a,q);if(e<d){d=e;i=j;}});return{P,i,d};}),m=Math.min(...L.map(a=>a.d));if(m>130)return;for(const{P,i,d}of L)if(d<=m+12)for(let j=Math.max(0,i-3);j<=Math.min(P.length-1,i+3);j++)P[j].ok=true;
   for(const P of S.T)if(!P.cheio&&P.filter(a=>a.ok).length>=P.length*.88){P.cheio=true;P.forEach(a=>a.ok=true);pop(700+S.T.indexOf(P)*120);}},
  down(q){S.drag={x:q.x,y:q.y};S.p0=q;S.mexeu=false;const P=EX.tracar.atual(),b=P&&P.find(a=>!a.ok);S.naBola=b&&dist(b,q)<150?P:null;EX.tracar.pinta(q);},
  move(q){const d=S.drag;if(!d)return;const n=Math.ceil(dist(d,q)/25);for(let i=1;i<=n;i++)EX.tracar.pinta({x:mix(d.x,q.x,i/n),y:mix(d.y,q.y,i/n)});if(dist(q,S.p0)>40)S.mexeu=true;S.drag={x:q.x,y:q.y};},
  /* só um toque na bolinha enche um quarto do traço */
  up(){if(S.drag&&!S.mexeu&&S.naBola){const P=S.naBola;let n=Math.ceil(P.length/4);for(const a of P)if(!a.ok&&n-->0)a.ok=true;if(P.every(a=>a.ok))P.cheio=true;pop(640);}S.drag=null;EX.tracar.ve();},
  ve(){const A=S.T.flat();if(!S.certa&&A.filter(a=>a.ok).length>=A.length*.7){A.forEach(a=>a.ok=true);licao.acertou();}},
  draw(p){caixa(540,1180,900,1360,100);letra(p.c,540,1180,900,'cinz');
   const L=[];for(const P of S.T){let c=null;for(const a of P){if(!a.ok){c=null;continue;}if(!c){c=new Path2D();c.moveTo(a.u,a.v);L.push(c);}c.lineTo(a.u+.01,a.v);}}
   if(L.length){g.save();g.translate(540-50*ESC_TRACO,1180-70*ESC_TRACO);g.scale(ESC_TRACO,ESC_TRACO);massinha(g,L,S.certa?'verd':'verm');g.restore();}
   if(S.certa)return;const P=EX.tracar.atual();if(!P){licao.acertou();return;}const i=P.findIndex(a=>!a.ok);
   g.save();g.strokeStyle='#fff';g.lineWidth=14;g.lineCap='round';g.setLineDash([2,46]);g.beginPath();P.slice(i).forEach((a,j)=>j?g.lineTo(a.x,a.y):g.moveTo(a.x,a.y));g.stroke();g.restore();
   if(!S.drag)disco(P[i].x,P[i].y,62*(1+Math.sin(t*4)*(S.ajuda?.1:.04)),'aberta');else if(S.T.flat().every(a=>a.ok))licao.acertou();},
  mao(p,q,D){const P=EX.tracar.atual();if(!P)return;const L=P.filter(a=>!a.ok),a=L[Math.min(L.length-1,Math.floor(suave((q-.5)/(D-1))*L.length))];g.globalAlpha=lim(Math.min(q*3,(D-q)*3),0,1);spr('mao',a.x+36,a.y+110,150);g.globalAlpha=1;}},
 /* 5. montar a palavra: tocar leva a peça ao próximo lugar; arrastar também vale */
 montar:{maoDura:3,pronta:()=>S.joga,
  init(p){const n=p.p.length,[xs,w]=ESPACOS[n];S.lw=w;S.lug=xs.map((x,i)=>({x,y:1215,s:p.p[i].s,pc:null}));S.mostra=-1;S.joga=false;
   const pos=p.p.length+(p.intrusa?1:0),ordem=sorteia(LUGAR_PECA.slice(0,pos).map((a,i)=>pos===3&&i===2?[540,1850]:a));
   S.pc=[...p.p.map(q=>({s:q.s,f:q.f})),...(p.intrusa?[{s:p.intrusa,f:silaba(falaSil(p.intrusa)),fora:true}]:[])].map((q,i)=>{const[hx,hy]=ordem[i],l=S.lug[i];return{...q,i,hx,hy,x:l?l.x:hx,y:l?l.y:2600,z:0,em:null,nao:0};});
   /* que não saia já na ordem certa */const[a,b]=S.pc;if(n===2&&!p.intrusa&&a.hx<b.hx)[a.hx,a.hy,b.hx,b.hy]=[b.hx,b.hy,a.hx,a.hy];},
  /* mostra a palavra pronta e diz os pedaços; depois as peças descem baralhadas */
  entrada:p=>p.p.map((q,i)=>({...q.f,ao(){S.mostra=i;pop(600+i*110);}})),
  vez:()=>S.lug.find(l=>!l.pc),
  /* vale a sílaba do lugar da vez; CA e CÁ valem em qualquer ordem e cada uma vai ao seu lugar */
  serve(c){const l=EX.montar.vez();if(!l)return null;if(l.s===c.s)return l;return!c.fora&&semAcento(l.s)===semAcento(c.s)&&!S.lug[c.i].pc?S.lug[c.i]:null;},
  down(q){/* tocar durante a apresentação salta-a e diz o pedaço tocado: as peças descem logo */
   const l=S.lug.findIndex(l=>Math.abs(l.x-q.x)<S.lw/2+20&&Math.abs(l.y-q.y)<140),ja=l>=0&&(S.joga?S.lug[l].pc:S.pc[l]);if(!S.joga){if(t-S.t0<.3)return;Voz.para();S.joga=true;pop(640);}if(ja){pop(700);ja.toque=t;Voz.diz([ja.f]);return;}
   const c=S.pc.find(c=>!c.em&&Math.abs(c.x-q.x)<220&&Math.abs(c.y-q.y)<165);if(!c){if(q.y<1000)licao.repete();return;}S.drag=c;S.p0=q;S.off={x:c.x-q.x,y:c.y-q.y};S.mexeu=false;pop(640);},
  move(q){const c=S.drag;if(!c)return;if(dist(q,S.p0)>50)S.mexeu=true;if(S.mexeu){c.x=q.x+S.off.x;c.y=q.y+S.off.y;}},
  up(){const c=S.drag;S.drag=null;if(!c||S.mexeu&&c.y>1400)return;/* arrastada, vale o lugar onde foi solta, mesmo fora da ordem */const x=S.mexeu?perto(S.lug,c,S.lw*.75,l=>!l.pc):null,l=x&&x.s===c.s?x:EX.montar.serve(c);if(l){l.pc=c;c.em=l;pop(880);if(EX.montar.vez())Voz.diz([c.f]);else{Voz.para();licao.acertou();}}else licao.errou(c,[c.f]);},
  draw(p){if(!S.joga&&!Voz.ocupada()&&t-S.t0>.6){S.joga=true;S.parado=t;}figuraNo(p.fig||CURSO.palavras[p.w].fig,PEDIDO.x,PEDIDO.y,430);const vez=EX.montar.vez();
   S.lug.forEach(l=>{const k=S.joga&&l===vez&&!S.certa?1+Math.sin(t*4)*.025:1;caixa(l.x,l.y,S.lw*k,220*k,56,S.joga&&l===vez?'#fff8e7':'rgba(255,248,231,.7)',S.certa?'#6cb83f':'#e8a54b');});
   for(const c of[...S.pc].sort(a=>a===S.drag?1:-1)){const d=c.em||(S.joga?{x:c.hx,y:c.hy}:c.fora?c:S.lug[c.i]),solto=S.joga&&!c.em;if(c!==S.drag||!S.mexeu){c.x+=(d.x-c.x)*f_(9);c.y+=(d.y-c.y)*f_(9);}c.z+=((solto?1:0)-c.z)*f_(9);if(c.fora&&!S.joga)continue;
    const serve=S.ajuda&&!c.em&&S.joga&&EX.montar.serve(c),luzir=!S.joga&&S.mostra===c.i||c.toque&&t-c.toque<.3?1.12:S.certa?1+.1*Math.max(0,Math.sin((t-S.certa)*4-c.i)):1,x=c.x+(c.nao>t?Math.sin(t*22)*9:0);
    g.save();g.translate(x,c.y);const e=(serve?1.06:1)*luzir;g.scale(e,e);g.globalAlpha=S.ajuda&&solto&&!serve?.35:1;const w=mix(S.lw,400,c.z),h=mix(220,290,c.z);if(c.z>.05){g.save();g.globalAlpha*=c.z;caixa(0,0,w,h,70,'#fff8e7','#f0dcb4');g.restore();}
    const k=mix((S.lw-60)/340,1,c.z);g.scale(k,k);palavra(c.s,0,0,150,'azul',340);g.restore();}},
  mao(p,q,D){const c=S.pc.find(c=>!c.em&&EX.montar.serve(c));if(c)mao({de:{x:c.hx,y:c.hy}},q,D);}},
 /* 6. ler a palavra e achar a figura; as sílabas falam ao toque e, na ajuda, a palavra parte-se */
 ler:{
  init(p){poeRespostas(p);const P=pedacosDe(p.w),c=comprimento(p.w),h=Math.min(170,650/c);let x=PEDIDO.x-c*h/2;S.sil=P.map(q=>{const w=comprimento(q.s)*h,o={...q,x:x+w/2,y:590,w,h};x+=w+VAO/140*h;return o;});},
  down(q){/* cada pedaço da palavra fala ao toque; a palavra inteira, só a criança a diz */if(q.x>300&&q.y>400&&q.y<800){const s=perto(S.sil,q,330);if(s){s.t=t;Voz.diz([s.f]);return;}}if(!tocaResposta(q)&&q.y<1100)licao.repete();},
  draw(){const n=S.sil.length,sep=S.ajuda?14:0;S.sil.forEach((s,i)=>{const x=s.x+(i-(n-1)/2)*sep,k=s.t&&t-s.t<.5?1.08:1;if(S.ajuda)caixa(x,s.y,s.w+24,s.h+74,34,'#fdeec4');g.save();g.translate(x,s.y);g.scale(k,k);palavra(s.s,0,0,s.h,i%2?'verm':'azul');g.restore();});desenhaRespostas();}}};
const ESC_TRACO=900/140;/* tamanho da letra de traçar */
