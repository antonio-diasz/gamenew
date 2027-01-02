# Joga como uma pessoa: toques reais de ecrã (CDP), relógio real e uma voz com os defeitos da do iPhone.
# Nunca chama funções do jogo para avançar; só lê o estado para saber onde tocar. Anota os toques certos que ficam sem resposta.
#   python3 tools/mao.py letras [lições]      python3 tools/mao.py fases [fases]
#   python3 tools/mao.py abrir [lições]       quanto demora do toque no disco até a lição aparecer e responder
#   opções: --alto 664   --modo certo|erra|mexe   --voz iphone|surda|nenhuma   --cpu 6   --pag /outro/index.html   --n 4
import argparse,asyncio,json,pathlib,random,time
from playwright.async_api import async_playwright
A=argparse.ArgumentParser();A.add_argument('que');A.add_argument('ids',nargs='*');A.add_argument('--alto',type=int,default=844);A.add_argument('--modo',default='certo');A.add_argument('--voz',default='iphone');A.add_argument('--cpu',type=float,default=1);A.add_argument('--dpr',type=float,default=1);A.add_argument('--pag',default=str(pathlib.Path(__file__).resolve().parent.parent/'index.html'));A.add_argument('--n',type=int,default=4);A.add_argument('--max',type=int,default=150);A.add_argument('--fotos',default='');A=A.parse_args()
# iPhone: as vozes chegam tarde, só fala depois de um toque acabar, demora a arrancar, perde a fala pedida logo após cancel(), e às vezes não avisa o fim
VOZ="""(modo=>{const T0=performance.now();let livre=false,atual=null,fila=[],cancelou=-1e9,n=0;window.DITAS=[];addEventListener('touchend',()=>{livre=true},true);
if(modo==='nenhuma')Object.defineProperty(window,'speechSynthesis',{value:undefined});else{
window.SpeechSynthesisUtterance=function(s){this.text=s;this.rate=1;this.volume=1;};
const S={paused:false,preso:false,get speaking(){return !!atual||S.preso},get pending(){return fila.length>0},resume(){},addEventListener(){},getVoices:()=>performance.now()-T0<900?[]:[{lang:'en-US',name:'Samantha',localService:true},{lang:'pt-BR',name:'Luciana',localService:true}],
cancel(){cancelou=performance.now();const a=atual;atual=null;fila=[];S.preso=false;if(a&&a.onerror)setTimeout(()=>a.onerror({error:'interrupted'}),5);},
speak(u){if(!livre||modo==='surda'||performance.now()-cancelou<40)return;fila.push(u);anda();}};
function anda(){if(atual||!fila.length)return;const u=atual=fila.shift(),k=++n;setTimeout(()=>{if(atual!==u)return;if(u.onstart)u.onstart({});if(u.text.trim())DITAS.push(u.text);setTimeout(()=>{if(atual!==u)return;atual=null;
 /* uma em cada quatro não avisa o fim, e metade dessas ainda diz que está a falar */if(k%4===3){S.preso=k%8===3;}else if(u.onend)u.onend({});anda();},u.text.trim()?350+u.text.length*85/u.rate:30);},250+(k*373)%800);}
Object.defineProperty(window,'speechSynthesis',{value:S});}
localStorage.getItem('passeio-caca-1')||localStorage.setItem('passeio-caca-1',JSON.stringify({f:[...Array(50).keys()],itens:[],uso:[]}));
/* conta as respostas do jogo; o som do próprio toque (520 Hz) não conta */
addEventListener('DOMContentLoaded',()=>{window.RESP=0;const a=window.tone;window.tone=function(f,d){if(!(f===520&&d===.09))RESP++;return a.apply(this,arguments);};const b=window.say;window.say=function(){RESP++;return b.apply(this,arguments);};const c=Voz.diz;Voz.diz=function(){RESP++;return c.apply(this,arguments);};});})"""
OLHA=r"""()=>{const r={cena:scene,t,resp:RESP,por:[]};const P=(x,y)=>[OX+x*SCALE,OY+y*SCALE];
 if(S.wait)r.por.push('espera');if(S.lock>t)r.por.push('trava');if(scene==='licao'){r.tipo=S.fim?'fim':S.p.tipo;r.i=S.i;if(S.certa)r.por.push('certa');if(Voz.ocupada())r.por.push('voz');
  if(S.fim){r.a=P(770,1130);return r;}const p=S.p;let q=null,z=null,m=null;
  if(S.ops){q=S.ops.find(o=>igual(o.c,p.certa));m=S.ops.find(o=>!igual(o.c,p.certa));}
  else if(p.tipo==='conhecer')q=S.c.find(c=>!c.on)||null;else if(p.tipo==='pedacinhos')q=S.pd[S.acesas]||null;
  else if(p.tipo==='montar'){const c=S.pc.find(c=>!c.em&&EX.montar.serve(c));if(c){q=c;z=S.lug.find(l=>!l.pc&&l.s===c.s);}m=S.pc.find(c=>!c.em&&!EX.montar.serve(c));}
  else if(p.tipo==='tracar'){const A=EX.tracar.atual();if(A){const L=A.filter(a=>!a.ok);r.risco=L.filter((_,i)=>i%5===0||i===L.length-1).map(a=>P(a.x,a.y));q=L[0];}}
  r.a=q&&P(q.x,q.y);r.b=z&&P(z.x,z.y);r.m=m&&P(m.x,m.y);r.sig=JSON.stringify([S.i,S.err,S.acesas,S.joga,!!S.certa,S.c&&S.c.map(c=>!!c.on),S.pc&&S.pc.map(c=>!!c.em),S.T&&S.T.flat().filter(a=>a.ok).length]);return r;}
 if(scene==='jogo'){r.g=F.g;r.n=S.n;r.win=!!winT;let d=null;try{d=SC[F.g].dica();}catch(e){r.erro=e.message;}
  if(d){r.a=P(d.de.x,d.de.y);r.b=d.para&&P(d.para.x,d.para.y);r.gesto=d.gesto;}
  const L=S.b&&S.b.length!==undefined?S.b:S.it||S.pd||[],w=Array.isArray(L)&&d&&L.filter(o=>o&&o.x&&!o.em&&!o.ok&&dist(o,d.de)>150);if(w&&w.length){const o=w[Math.random()*w.length|0];r.m=P(o.x,o.y);}
  r.sig=JSON.stringify([S.n,S.step,S.i,S.err,winT>0,S.pick,!!S.sel,S.s,S.sono&&Math.round(S.sono*20),S.it&&S.it.filter(i=>i.em||i.ok).length,S.open&&S.open.length,Array.isArray(S.c)&&S.c.filter(c=>c.up||c.ab>t).length]);}
 return r;}"""
LOG=[]
async def joga(br,que,i):
  c=await br.new_context(viewport={'width':390,'height':A.alto},has_touch=True,is_mobile=True,device_scale_factor=A.dpr);await c.add_init_script(VOZ+f'({json.dumps(A.voz)})');pg=await c.new_page();erros=[]
  pg.on('pageerror',lambda e:erros.append(str(e)));pg.on('console',lambda m:erros.append(m.text) if m.type=='error' else None)
  await pg.goto(pathlib.Path(A.pag).resolve().as_uri());cd=await c.new_cdp_session(pg);w=asyncio.sleep
  async def T(tipo,*p): await cd.send('Input.dispatchTouchEvent',{'type':tipo,'touchPoints':[{'x':p[0][0],'y':p[0][1],'id':1}] if p else []})
  async def toca(p,d=.07): await T('touchStart',p);await w(d);await T('touchEnd')
  async def risca(L,d=.016):
    await T('touchStart',L[0])
    for q in L[1:]: await T('touchMove',q);await w(d)
    await T('touchEnd')
  olha=lambda:pg.evaluate(OLHA);P=lambda e:pg.evaluate(f'(q=>[OX+q.x*SCALE,OY+q.y*SCALE])({e})')
  await w(1.2);rnd=random.Random(str(i))
  # entra pela tela, como a pessoa: partida, aba, mundo ou unidade, botão
  if que!='fases':
    u,j=await pg.evaluate("i=>{const l=LICAO.get(i);return[l.u,l.j]}",i)
    if j: await pg.evaluate("i=>{const l=LICAO.get(i);localStorage.setItem(CHAVE_LETRAS,JSON.stringify({f:CURSO.unidades[l.u].licoes.slice(0,l.j).map(q=>q.id),viu:[]}))}",i)
    await toca(await P('{x:635,y:182}'));await w(.5)
    for _ in range(30):
      a=await pg.evaluate('S.u')
      if a==u: break
      await toca(await P('PROX' if a<u else 'ANT'));await w(.45)
    await w(.3);disco=await P(f'NOL[{j}]');alvo='licao'
  else:
    n=int(i)-1;await toca(await P('{x:540,y:1560}'));await w(.6)
    for _ in range(12):
      a=await pg.evaluate('S.m')
      if a==n//10: break
      await toca(await P('PROX' if a<n//10 else 'ANT'));await w(.5)
    await w(.3);disco=await P(f'NO({n})');alvo='jogo'
  if que=='abrir':
    await cd.send('Emulation.setCPUThrottlingRate',{'rate':A.cpu});await w(1.5)
    # mede dentro da página: toque -> primeira cena pintada -> primeiro toque certo com efeito
    await pg.evaluate("""()=>{window.M={q:0};cv.addEventListener('pointerdown',()=>{M.t0=M.t0||performance.now()},true);const r=()=>{M.q++;if(M.t0&&!M.abriu&&scene==='licao')requestAnimationFrame(()=>{M.abriu=M.abriu||performance.now()});requestAnimationFrame(r)};r();}""")
    q0=await pg.evaluate('[M.q,performance.now()]');await w(1);q1=await pg.evaluate('[M.q,performance.now()]');fps=(q1[0]-q0[0])/(q1[1]-q0[1])*1000
    await toca(disco);t0=time.time()
    while time.time()-t0<20 and not await pg.evaluate('M.abriu||0'): await w(.03)
    abriu=await pg.evaluate('M.abriu-M.t0');s0=None;n=0
    while time.time()-t0<40:
      o=await olha();s0=s0 or o.get('sig')
      if o.get('sig')!=s0 or o['cena']!='licao': break
      if o.get('a'): await toca(o['a']);n+=1
      await w(.12)
    LOG.append((abriu,time.time()-t0));print(f"{i}: {fps:.0f} quadros/s; lição na tela {abriu/1000:.2f} s; primeiro toque com efeito {time.time()-t0:.2f} s depois do disco ({n} toques)",erros[:1] or '',flush=True);await c.close();return
  await toca(disco)
  r={'id':i,'mortos':[],'jejum':0,'fim':False,'toques':0};t0=time.time()
  while time.time()-t0<8 and (await olha())['cena']!=alvo: await w(.05)
  if (await olha())['cena']!=alvo: print(i,'NÃO ABRIU',flush=True);r['mortos'].append('NÃO ABRIU');LOG.append(r);await c.close();return
  t0=time.time();seco=None;foto=0;voltas={};porq=''
  while time.time()-t0<A.max:
    o=await olha()
    if A.fotos and time.time()-t0>foto*4+.6 and foto<4: await pg.screenshot(path=f'{A.fotos}/{que}_{i}_{foto}.jpg',type='jpeg',quality=70);foto+=1
    if o['cena']!=alvo: r['fim']=True;break
    if o.get('win') or o.get('tipo')=='fim': await w(.2);continue
    if A.modo=='mexe' and rnd.random()<.6:
      a=[rnd.uniform(15,375),rnd.uniform(A.alto*.16,A.alto-15)];b=[rnd.uniform(15,375),rnd.uniform(A.alto*.16,A.alto-15)]
      if rnd.random()<.6: await toca(a,.05)
      else: await risca([[a[0]+(b[0]-a[0])*k/10,a[1]+(b[1]-a[1])*k/10] for k in range(11)])
      await w(.12);continue
    if not o.get('a'): await w(.1);continue
    k=(o.get('i',o.get('n')),o.get('tipo'));err=A.modo=='erra' and o.get('m') and voltas.get(k,0)<2
    if err: voltas[k]=voltas.get(k,0)+1
    p=o['m'] if err else o['a'];r['toques']+=1
    if o.get('risco') and rnd.random()<.8: await risca([[x+rnd.uniform(-9,9),y+rnd.uniform(-9,9)] for x,y in o['risco']])
    elif o.get('gesto')=='segura': await toca(p,1.2)
    elif o.get('b') and not err and (o.get('gesto') or rnd.random()<.6 or (que=='fases' and o['g'] in('pesca','patinhos','lanterna','barco','banho','trilha','liga','cesto'))):
      await risca([[p[0]+(o['b'][0]-p[0])*k/14,p[1]+(o['b'][1]-p[1])*k/14] for k in range(15)])
    else:
      await toca(p)
      if o.get('b') and que=='fases' and not err: await w(.15);await toca(o['b'])
    await w(.35);d=await olha()
    if d['resp']!=o['resp'] or d.get('sig')!=o.get('sig') or d['cena']!=o['cena']:
      if seco: r.setdefault('jejuns',[]).append([round(time.time()-seco,1),o.get('tipo') or o.get('g'),porq])
      seco=None
    else: seco=seco or time.time();porq=','.join(o['por']) or 'SEM MOTIVO';r['mortos'].append((o.get('tipo') or o.get('g'))+': '+porq)
    await w(rnd.uniform(.1,.35))
  r['seg']=round(time.time()-t0);r['erros']=erros;r['mortos']={k:r['mortos'].count(k) for k in dict.fromkeys(r['mortos'])};r['jejum']=max([a[0] for a in r.get('jejuns',[])],default=0)
  if not r['fim']: r['estado']=await pg.evaluate("JSON.stringify({i:S.i,n:S.n,step:S.step,err:S.err,p:S.p&&S.p.tipo})")
  if not r['fim'] and A.fotos: await pg.screenshot(path=f'{A.fotos}/{que}_{i}_preso.jpg',type='jpeg',quality=70)
  print(json.dumps({k:v for k,v in r.items() if k!='jejuns'},ensure_ascii=False),'' if r['fim'] else '<<< NÃO ACABOU',flush=True);LOG.append(r);await c.close()
async def main():
  async with async_playwright() as p:
    L=A.ids
    if not L: L=[str(i) for i in range(1,51)] if A.que=='fases' else [l['id'] for u in json.load(open(pathlib.Path(__file__).resolve().parent.parent/'src/letras.json'))['unidades'] for l in u['licoes']]
    L=list(L)
    async def um():
      b=await p.chromium.launch()
      while L:
        i=L.pop(0)
        try: await joga(b,A.que,i)
        except Exception as e: print(i,'ROBÔ:',str(e)[:200],flush=True)
      await b.close()
    await asyncio.gather(*[um() for _ in range(1 if A.que=='abrir' else A.n)])
  if A.que=='abrir': return
  s={}
  for r in LOG:
    for a,b,_ in r.get('jejuns',[]):
      if a>1.5: s.setdefault(b,[]).append(a)
  print('acabaram',sum(r['fim'] for r in LOG),'de',len(LOG),'| esperas sem resposta acima de 1,5 s [quantas, maior]:',{k:[len(v),max(v)] for k,v in s.items()})
asyncio.run(main())
