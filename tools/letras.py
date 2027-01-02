# Robô da aba das letras: joga as 43 lições até o fim, sem esperar o relógio.
#   python3 tools/letras.py          joga tudo: seguindo a dica, errando de propósito e com toques ao acaso;
#                                    sem voz no aparelho, com voz e com vozes avariadas
#   python3 tools/letras.py falas    escreve docs/letras-falas.md, a lista de tudo o que se grava em MP3
import asyncio,json,pathlib,sys
from playwright.async_api import async_playwright
RAIZ=pathlib.Path(__file__).resolve().parent.parent;PAGINA=(RAIZ/'index.html').as_uri()
# voz de mentira, movida pelo relógio do jogo. modo: nenhuma | boa | surda (nunca arranca) | semfim (nunca avisa o fim) | erro
VOZ="""(modo=>{window.requestAnimationFrame=()=>1;window.DITAS=[];window.PENDENTE=null;if(modo==='nenhuma'){Object.defineProperty(window,'speechSynthesis',{value:undefined});return;}
 window.SpeechSynthesisUtterance=function(s){this.text=s;};const S={get speaking(){return !!PENDENTE},pending:false,paused:false,resume(){},getVoices:()=>[{lang:'en-US',name:'Samantha'},{lang:'pt_BR',name:'Eddy'},{lang:'pt-BR',name:'Luciana'}],
  cancel(){const u=PENDENTE;PENDENTE=null;if(u&&u.onerror)u.onerror({error:'interrupted'});},
  speak(u){if(!u.text.trim())return;if(modo!=='surda')DITAS.push({s:u.text,l:u.lang,n:u.voice&&u.voice.name,p:scene==='licao'&&S_()});if(modo==='erro'){u.onerror({error:'synthesis-failed'});return;}PENDENTE=u;if(modo!=='surda')u.onstart();u.ate=T_()+.5+u.text.length*.06;}};
 Object.defineProperty(window,'speechSynthesis',{value:S});window.VOZANDA=()=>{const u=PENDENTE;if(u&&modo==='boa'&&T_()>u.ate){PENDENTE=null;u.onend();}};})"""
JOGO=r"""()=>{window.T_=()=>t;window.S_=()=>S.p?{tipo:S.p.tipo,w:S.p.w,i:S.i,certa:!!S.certa}:null;window.ERROS=[];
 /* aqui só interessam as regras: pintar não gasta tempo (o desenho confere-se em capturas) */VIVA=false;const P=CanvasRenderingContext2D.prototype;P.drawImage=function(i){if(!i||i.width===0)throw Error('desenho vazio');};for(const n of['fill','stroke','fillText','strokeText','clip'])P[n]=()=>{};
 window.quadro_=(n=1)=>{for(let i=0;i<n;i++){dt=.05;t+=dt;if(window.VOZANDA)VOZANDA();pump();anima();draw();}};
 const ev=(n,x,y)=>cv.dispatchEvent(new PointerEvent(n,{clientX:OX+x*SCALE,clientY:OY+y*SCALE,pointerId:7,bubbles:true}));
 window.clica_=(x,y)=>{ev('pointerdown',x,y);ev('pointerup',x,y);cv.dispatchEvent(new Event('click',{bubbles:true}));};
 window.risca_=(a,b,n=8)=>{ev('pointerdown',a.x,a.y);for(let i=1;i<=n;i++){ev('pointermove',mix(a.x,b.x,i/n),mix(a.y,b.y,i/n));if(i%3===0)quadro_();}ev('pointerup',b.x,b.y);cv.dispatchEvent(new Event('click',{bubbles:true}));};
 const rn=(a,b)=>a+Math.random()*(b-a),acaso=()=>{let p;do p={x:rn(20,1060),y:rn(20,2320)};while(dist(p,HOME)<150);return p;};
 /* o toque certo em cada exercício */
 const certo=desenha=>{const p=S.p;switch(p.tipo){
  case'conhecer':{const c=S.c.find(c=>!c.on);if(c)clica_(c.x+rn(-150,150),c.y+rn(-150,150));break;}
  case'achar':case'ler':{const o=S.ops.find(o=>igual(o.c,p.certa));clica_(o.x+rn(-180,180),o.y+rn(-180,180));break;}
  case'pedacinhos':{const d=S.pd[Math.random()*S.pd.length|0];clica_(d.x,d.y);break;}
  case'tracar':{const A=EX.tracar.atual();if(!A)break;const L=A.filter(a=>!a.ok);if(desenha){ev('pointerdown',L[0].x,L[0].y);for(let i=0;i<L.length;i+=6)ev('pointermove',L[i].x+rn(-50,50),L[i].y+rn(-50,50));ev('pointerup',L[L.length-1].x,L[L.length-1].y);}else clica_(L[0].x,L[0].y);break;}
  case'montar':{const c=S.pc.find(c=>!c.em&&EX.montar.serve(c)),l=EX.montar.vez();if(c){if(desenha&&Math.random()<.5)risca_(c,{x:l.x+rn(-60,60),y:l.y+rn(-60,60)});else clica_(c.x,c.y);}break;}}};
 const errado=()=>{const p=S.p;if(S.ops){const o=S.ops.find(o=>!igual(o.c,p.certa));if(o)clica_(o.x,o.y);}if(p.tipo==='montar'){const c=S.pc.find(c=>!c.em&&!EX.montar.serve(c));if(c)clica_(c.x,c.y);}};
 /* modo: dica (toques e traços certos) | toque (só toques simples) | erra (dois erros antes de cada acerto) | acaso (só toques e riscos ao acaso) */
 window.joga=(id,modo)=>{clica_(540,2280);go('licao',id);const t0=t,ini=S.passos.length;let preso='',passo=-1,erros=0;
  while(scene==='licao'&&t-t0<(modo==='acaso'?1500:260)){quadro_(modo==='acaso'?4:5);if(scene!=='licao')break;if(S.fim||S.certa||!S.p)continue;if(S.i!==passo){passo=S.i;erros=0;if(S.passos.length>ini*2)return'passos sem fim';}
   if(modo==='acaso'){const a=acaso();Math.random()<.7?clica_(a.x,a.y):risca_(a,acaso());continue;}
   if(Voz.ocupada()&&Math.random()<.7)continue;if(modo==='erra'&&erros<2&&(S.p.tipo==='montar'?S.joga:S.ops)&&!Voz.ocupada()){erros++;errado();continue;}certo(modo==='dica');}
  if(scene!=='letras')return'não acabou: passo '+S.i+' de '+S.passos.length+' '+JSON.stringify(S_())+' voz '+Voz.ocupada();if(!FEITO.f.includes(id))return'não ficou guardada';return{seg:Math.round(t-t0),passos:ini};};0}"""
falhou=[]
def ver(nome,ok,extra=''):
    print(('ok    ' if ok else 'FALHA ')+nome,extra if not ok else '',flush=True)
    if not ok: falhou.append(nome)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    async def abre(voz,semente=7,antes=None):
      c=await b.new_context(viewport={'width':195,'height':422});await c.add_init_script(VOZ+f'({json.dumps(voz)})')
      await c.add_init_script("(s=>{Math.random=()=>{s=(s*16807)%%2147483647;return s/2147483647;};if(!localStorage.getItem('passeio-caca-1'))localStorage.setItem('passeio-caca-1','{\"f\":[0,1,2],\"itens\":[\"laco\"],\"uso\":[\"laco\"]}');})(%d)"%semente)
      pg=await c.new_page();pg.erros=[];pg.on('pageerror',lambda e:pg.erros.append(str(e)));pg.on('console',lambda m:m.type=='error' and pg.erros.append(m.text))
      await pg.goto(PAGINA);await pg.wait_for_timeout(900);await pg.evaluate(JOGO);return pg
    pg=await abre('nenhuma');ids=await pg.evaluate("LICOES.map(l=>l.id)")
    # falas: uma chave para cada texto
    F=await pg.evaluate("()=>{const m={},mal=[];for(const l of LICOES)for(let i=0;i<60;i++)for(const f of falasDe(l,passosDe(l))){if(m[f.c]&&m[f.c].s!==f.s)mal.push([f.c,m[f.c].s,f.s]);m[f.c]={s:f.s,l:m[f.c]?m[f.c].l:l.id};}for(const f of falasTrilha())m[f.c]=m[f.c]||{s:f.s,l:'trilha'};return{m,mal};}")
    if 'falas' in sys.argv:
      L=['# Falas da aba das letras','','Gerado por `python3 tools/letras.py falas`. Para trocar a voz do aparelho por uma gravação, pôr `audio/<chave>.mp3` e rodar `python3 src/build.py`.','Uma lição só passa a usar gravações quando **todas** as falas dela existirem, para não misturar duas vozes.','',f'{len(F["m"])} falas. A coluna "Lição" diz onde cada uma aparece primeiro.','','| Chave | Dizer | Lição |','|---|---|---|']+[f'| `{k}` | {v["s"]} | {v["l"]} |' for k,v in F['m'].items()]
      (RAIZ/'docs/letras-falas.md').write_text('\n'.join(L)+'\n');print(len(F['m']),'falas em docs/letras-falas.md');await b.close();return
    ver('43 lições e uma chave por fala',len(ids)==43 and not F['mal'],F['mal'][:3])
    n=await pg.evaluate("LICOES.flatMap(l=>[...Array(40)].flatMap(()=>{const P=passosDe(l),mal=[];if(P.length<3&&l.receita!=='x')mal.push(l.id+' tem '+P.length);if(P.length>6)mal.push(l.id+' tem '+P.length);for(const p of P){if(p.ops&&(p.ops.length<2||p.ops.length>3||p.ops.filter(o=>igual(o,p.certa)).length!==1||new Set(p.ops.map(o=>o.v)).size!==p.ops.length))mal.push(l.id+' opções');if(p.tipo==='montar'&&p.p.length+(p.intrusa?1:0)>4)mal.push(l.id+' peças');if(l.u>5&&p.tipo==='montar'&&p.p.length<4&&!p.intrusa)mal.push(l.id+' sem intrusa');}return mal;}))")
    ver('passos e opções dentro dos limites',not n,sorted(set(n)))
    # primeiro a trilha: as letras abrem por qualquer ordem, as palavras só depois da lição anterior
    r=await pg.evaluate("()=>{const r=[];go('letras',{u:3});quadro_(10);clica_(NOL[2].x,NOL[2].y);quadro_(12);r.push(scene+S.L.map(l=>+licaoAberta(l)).join(''));clica_(NOL[0].x,NOL[0].y);quadro_(12);r.push(scene+S.l.id);clica_(HOME.x,HOME.y);quadro_(8);r.push(scene+S.u);clica_(405,182);quadro_(8);r.push(scene);clica_(635,182);quadro_(8);r.push(scene+S.u);return r;}")
    ver('trilha, casinha e abas',r==['letras110','licao4.1','letras3','map','letras3'],r)
    for voz,modos in (('nenhuma',('toque','erra','acaso')),('boa',('dica','erra','acaso')),('surda',('dica',)),('semfim',('dica',)),('erro',('dica',))):
      for k,modo in enumerate(modos):
        pg=await abre(voz,11+k);ruim=[];seg=[]
        for i in ids:
          r=await pg.evaluate("([i,m])=>{try{return joga(i,m)}catch(e){return 'exceção '+e.message+(e.stack||'').split('\\n')[1]}}",[i,modo])
          if isinstance(r,str): ruim.append((i,r))
          else: seg.append(r['seg'])
        ver(f'voz {voz}, {modo}: 43 lições até o fim ({min(seg or [0])} a {max(seg or [0])} s)',not ruim and not pg.erros,[ruim[:3],pg.erros[:2]])
        d=await pg.evaluate("[localStorage.getItem('passeio-caca-1'),JSON.parse(localStorage.getItem('passeio-caca-letras-1')).f.length,daVez()===undefined]")
        ver('   guardou as 43 e não mexeu no passeio',d==['{"f":[0,1,2],"itens":["laco"],"uso":["laco"]}',43,True],d)
        if voz=='boa':
          D=await pg.evaluate("DITAS");estranha=[x for x in D if x['l']!='pt-BR' or x['n']!='Luciana']
          antes=[(x['s'],x['p']['w']) for x in D if x['p'] and x['p']['tipo']=='ler' and not x['p']['certa'] and x['p']['w'].lower()+'.' in x['s'].lower()]
          ver(f'   {len(D)} falas, todas em pt-BR; "ler" não diz a palavra antes',len(D)>300 and not estranha and not antes,[estranha[:2],antes[:3]])
        await pg.context.close()
    # cada passo começa com um pedido falado; parada, repete uma vez e depois ajuda, sem falar sem parar
    pg=await abre('boa');r=await pg.evaluate("()=>{clica_(540,2280);const mudos=[];for(const l of LICOES){go('licao',l.id);const P=S.passos;for(let i=0;i<P.length;i++){S.i=i;DITAS.length=0;clica_(540,2290);licao.abre();quadro_(160);const q=pedidoDe(P[i])[0].s;if(!DITAS.some(d=>d.s===q))mudos.push(l.id+' '+P[i].tipo);}}go('licao','1.2');S.i=1;licao.abre();DITAS.length=0;quadro_(2400);return[mudos,DITAS.length,S.ajuda];}")
    ver('todo passo começa com um pedido falado',not r[0],r[0][:5]);ver('dois minutos parada: um pedido, uma repetição e a ajuda',r[1:]==[2,True],r[1:])
    # gravações: com a lição toda gravada, toca só os MP3; faltando uma, só a voz do aparelho
    r=await pg.evaluate("()=>{const K=[];window.say=k=>{K.push(k)};const l=LICAO.get('1.2');clica_(540,2280);Object.defineProperty(AudioContext.prototype,'state',{get:()=>'running'});for(let i=0;i<60;i++)for(const f of falasDe(l,passosDe(l)))VOICE[f.c]=VOICE.yes;DITAS.length=0;const a=joga('1.2','dica'),n=K.filter(k=>k.startsWith('l_')).length,d=DITAS.filter(x=>x.p).length;delete VOICE[CONSEGUIU.c];K.length=0;joga('1.2','dica');return[typeof a,n>8,d,K.filter(k=>k.startsWith('l_')).length,DITAS.filter(x=>x.p).length>8];}")
    ver('lição gravada usa só MP3; incompleta usa só o aparelho',r==['object',True,0,0,True],r)
    # guardado estragado, recarregar e duas abas
    for s in ('lixo{','null','7','{"f":"x","viu":3}','{"f":["1.1","constructor","__proto__",7,"1.1"],"viu":["<img>"]}'):
      await pg.evaluate("s=>localStorage.setItem('passeio-caca-letras-1',s)",s);await pg.reload();await pg.wait_for_timeout(500);await pg.evaluate(JOGO)
      r=await pg.evaluate("()=>{go('letras');quadro_(6);return[FEITO.f.filter(i=>!LICAO.has(i)).length+FEITO.viu.length,scene];}");ver('guardado estranho: '+s[:30],r==[0,'letras'] and not pg.erros,[r,pg.erros[:2]])
    p2=await pg.context.new_page();await p2.goto(PAGINA);await p2.wait_for_timeout(600);await p2.evaluate(JOGO);await pg.evaluate("joga('1.2','dica')");await p2.wait_for_timeout(800);await p2.evaluate("joga('3.1','dica')");await p2.wait_for_timeout(800)
    r=await p2.evaluate("JSON.parse(localStorage.getItem('passeio-caca-letras-1')).f.sort()");ver('duas abas abertas não perdem lições',r==['1.1','1.2','3.1'],r)
    await b.close()
  print('falhas:',falhou or 'nenhuma');sys.exit(bool(falhou))
asyncio.run(main())
