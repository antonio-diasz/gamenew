# Teste de segurança local: só abre o index.html deste repositório, sem tocar em nenhum site.
# Uso: python3 tools/seguranca.py [outro.html] [centenas de partidas de fuzz]
import asyncio,http.server,json,pathlib,sys,threading
from playwright.async_api import async_playwright
ARQ=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else pathlib.Path(__file__).resolve().parent.parent/'index.html').read_bytes()
MOLDURA=b'<!doctype html><body style="margin:0"><iframe id="q" sandbox="allow-scripts" src="/jogo" style="border:0;width:390px;height:800px"></iframe>'
CHEGOU=[]
class Srv(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        CHEGOU.append(self.path)
        c={'/':ARQ,'/jogo':ARQ,'/moldura':MOLDURA}.get(self.path)
        self.send_response(200 if c else 204);self.send_header('Content-Type','text/html; charset=utf-8')
        # /jogo imita um site que já impõe a própria CSP
        if self.path=='/jogo': self.send_header('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:")
        self.end_headers();self.wfile.write(c or b'')
    def log_message(self,*a): pass
T50=list(range(50))
FUZZ=(pathlib.Path(__file__).resolve().parent/'fuzz.js').read_text()
RODADAS=int(sys.argv[2]) if len(sys.argv)>2 else 3
OFICIAL='https://antonio-diasz.github.io/gamenew/'
# (nome, texto guardado, estrelas esperadas, itens esperados)
SAVES=[('lixo','lixo{',0,[]),('nulo','null',0,[]),('numero','7',0,[]),('f texto','{"f":"x"}',0,[]),
 ('fases fora do limite',json.dumps(dict(f=[0,1,1,-1,99,1.5,'2',None])),2,[]),
 ('fase saltada',json.dumps(dict(f=[0,1,40])),2,[]),
 ('itens sem estrelas',json.dumps(dict(f=[0],itens=['coroa','laco'],uso=['coroa'])),1,None),
 ('nome interno do JavaScript',json.dumps(dict(f=T50,itens=['constructor','__proto__','toString','laco'],uso=['__proto__','laco'])),50,['laco']),
 ('item dentro de lista',json.dumps(dict(f=T50,itens=[['laco'],['laco'],'bone'],uso=[])),50,['bone']),
 ('itens e uso que não são lista',json.dumps(dict(f=T50,itens=7,uso={'a':1})),50,[]),
 ('uso que não é lista',json.dumps(dict(f=T50,itens=['laco'],uso=7)),50,['laco']),
 ('html no nome',json.dumps(dict(f=T50,itens=['<img src=x onerror=window.XSS=1>'],uso=['<script>XSS=1</script>'])),50,[]),
 ('lista enorme',json.dumps(dict(f=T50,itens=['z%d'%i for i in range(200000)])),50,[])]
falhou=[]
def ver(nome,ok,extra=''):
    print(('ok    ' if ok else 'FALHA ')+nome,extra if not ok else '')
    if not ok: falhou.append(nome)
async def main():
  srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Srv);threading.Thread(target=srv.serve_forever,daemon=True).start()
  base=f'http://127.0.0.1:{srv.server_port}'
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    async def nova(antes=None):
      c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.erros=[];pg.pedidos=[]
      pg.on('pageerror',lambda e:pg.erros.append(str(e)));pg.on('console',lambda m:m.type=='error' and pg.erros.append(m.text))
      pg.on('request',lambda r:pg.pedidos.append(r.url))
      # nada sai desta máquina, mesmo que um teste falhe
      async def porta(r): await (r.continue_() if r.request.url.startswith(base) else r.abort())
      await pg.route('http*://**/*',porta)
      if antes: await pg.add_init_script(antes)
      return pg
    pg=await nova();await pg.goto(base);await pg.wait_for_timeout(900)
    # telas e todas as fases, com toques ao acaso
    for cena in ('map','loja','fim','start'): await pg.evaluate(f"go('{cena}')");await pg.wait_for_timeout(250)
    await pg.evaluate("()=>{window.f=(n,x,y,i=7)=>cv.dispatchEvent(new PointerEvent(n,{clientX:x,clientY:y,pointerId:i,bubbles:true}))}")
    for n in T50:
      await pg.evaluate(f"go('jogo',{n})");await pg.wait_for_timeout(60)
      await pg.evaluate("()=>{for(let i=0;i<60;i++){const a=()=>Math.random()*390,b=()=>120+Math.random()*724;f('pointerdown',a(),b());f('pointermove',a(),b());f('pointerdown',a(),b(),9);f(i%5?'pointerup':'pointercancel',a(),b());}}");await pg.wait_for_timeout(60)
    for n in range(0,43,3):
      await pg.evaluate(f"go('letras',{{u:{n}%9}})");await pg.wait_for_timeout(40);await pg.evaluate(f"go('licao',LICOES[{n}].id)");await pg.wait_for_timeout(60)
      await pg.evaluate("()=>{for(let i=0;i<60;i++){const a=()=>Math.random()*390,b=()=>120+Math.random()*724;f('pointerdown',a(),b());f('pointermove',a(),b());f('pointerdown',a(),b(),9);f(i%5?'pointerup':'pointercancel',a(),b());}}");await pg.wait_for_timeout(60)
    ver('telas, 50 fases, letras e toques ao acaso sem erro',not pg.erros,pg.erros[:3])
    ver('nenhum pedido à rede',not[u for u in pg.pedidos if not u.startswith(('data:',base+'/'))],pg.pedidos[-3:])
    for nome,s,est,itens in SAVES:
      pg.erros.clear();await pg.evaluate("s=>localStorage.setItem('passeio-caca-1',s)",s);await pg.reload();await pg.wait_for_timeout(400)
      r=await pg.evaluate("()=>({f:SAVE.f.length,i:SAVE.itens,u:SAVE.uso,s:saldo(),x:!!window.XSS})")
      await pg.evaluate("go('map')");await pg.wait_for_timeout(120);await pg.evaluate("go('loja')");await pg.wait_for_timeout(120)
      ver('save adulterado: '+nome,r['f']==est and (itens is None or r['i']==itens) and r['s']>=0 and not r['x'] and not pg.erros,[r,pg.erros[:2]])
    # CSP: nada de eval, script externo ou envio de dados
    r=await pg.evaluate("""async()=>{const r={};/* fora do evaluate, que ignora a CSP */r.ev=await new Promise(f=>setTimeout(()=>{try{f((0,eval)('1')===1)}catch(_){f(false)}},50));
      r.rede=await fetch('/fora').then(()=>true,()=>false);r.js=await new Promise(f=>{const s=document.createElement('script');s.src='/fora.js';s.onload=()=>f(true);s.onerror=()=>f(false);document.head.append(s)});
      r.img=await new Promise(f=>{const i=new Image();i.onload=()=>f(true);i.onerror=()=>f(false);i.src='/fora.png'});return r;}""")
    ver('CSP bloqueia eval, rede e script externo',not any([r['ev'],r['rede'],r['js']]) and not any('fora' in u for u in CHEGOU),[r,CHEGOU[-3:]])
    # erro num quadro: o jogo tem de continuar; erro sem fim: aviso, sem prender
    pg=await nova();await pg.goto(base);await pg.wait_for_timeout(700)
    await pg.evaluate("()=>{SAVE.f=[0,1];go('jogo',2);const d=SC[F.g].draw;SC[F.g].draw=()=>{SC[F.g].draw=d;g.save();g.globalAlpha=.1;throw Error('teste')}}");await pg.wait_for_timeout(300)
    a=await pg.evaluate("t");await pg.wait_for_timeout(300);d=await pg.evaluate("[t,scene,note.hidden,SAVE.f.length,g.globalAlpha]")
    ver('erro num quadro não trava o jogo',d[0]>a and d[2] and d[3]==2 and d[4]==1,d)
    await pg.evaluate("()=>{fundo=()=>{throw Error('sempre')}}");await pg.wait_for_timeout(700);d=await pg.evaluate("[note.hidden,note.textContent]")
    ver('erro permanente mostra aviso de recomeçar',not d[0] and 'recomeçar' in d[1],d)
    for nome,js in (('sem áudio',"delete window.AudioContext;delete window.webkitAudioContext"),('sem armazenamento',"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('x','SecurityError')}})")):
      pg=await nova(js);await pg.goto(base);await pg.wait_for_timeout(500);await pg.mouse.click(195,600);await pg.wait_for_timeout(400);await pg.evaluate("go('jogo',0)");await pg.wait_for_timeout(300)
      ver('aparelho '+nome,not pg.erros,pg.erros[:2])
    # dentro de uma moldura isolada com CSP própria
    pg=await nova();await pg.goto(base+'/moldura');await pg.wait_for_timeout(900);q=pg.frames[1]
    for x in ("go('map')","go('loja')","go('jogo',0)"): await q.evaluate(x);await pg.wait_for_timeout(300)
    await pg.evaluate("q.style.width=q.style.height='0'");await pg.wait_for_timeout(300);a=await q.evaluate("t")
    await pg.evaluate("q.style.width='390px';q.style.height='800px'");await pg.wait_for_timeout(300)
    ver('moldura isolada com CSP própria',not pg.erros and await q.evaluate("t")>a and await q.evaluate("img.apple.width>0"),pg.erros[:3])
    # fuzz: toques de três dedos, girar, minimizar, sair a meio; depois cada fase tem de poder ser acabada
    pg=await nova("delete window.AudioContext;delete window.webkitAudioContext");await pg.goto(base);await pg.wait_for_timeout(900);await pg.evaluate(FUZZ);ruim=[]
    for s in range(RODADAS): ruim+=await pg.evaluate(f"FUZZ({s*7919+1},100,150)")
    ver(f'fuzz: {RODADAS*100} partidas sem travar nem perder progresso',not ruim,ruim[:2])
    # recarregar logo depois de ganhar e logo depois de comprar
    pg=await nova();await pg.goto(base);await pg.wait_for_timeout(600)
    await pg.evaluate("go('jogo',0);win();0");await pg.reload();await pg.wait_for_timeout(500);a=await pg.evaluate("SAVE.f.length")
    await pg.evaluate("compra('laco');0");await pg.reload();await pg.wait_for_timeout(500)
    ver('recarregar a meio não perde estrela nem compra',a==1 and await pg.evaluate("SAVE.itens.join()==='laco'&&saldo()===0"),a)
    # duas abas: a mais velha não pode apagar o que a outra ganhou
    p2=await pg.context.new_page();await p2.goto(base);await p2.wait_for_timeout(500)
    await pg.evaluate("for(const n of[1,2,3]){go('jogo',n);win();}0");await pg.wait_for_timeout(300)
    await p2.evaluate("go('loja');compra('bone');0");await p2.wait_for_timeout(1500)
    d=[await q.evaluate("[SAVE.f.length,SAVE.itens.join(),localStorage.getItem(CHAVE)===JSON.stringify(SAVE)]") for q in (pg,p2)]
    # a outra aba grava por cima com menos estrelas: a que tem mais repõe
    await p2.evaluate("localStorage.setItem(CHAVE,JSON.stringify({f:[0],itens:[],uso:[]}));0");await pg.wait_for_timeout(1500);d.append(await pg.evaluate("JSON.parse(localStorage.getItem(CHAVE)).f.length"))
    ver('duas abas abertas não perdem progresso',d==[[4,'laco,bone',True]]*2+[4],d)
    # placa de vídeo perdida: a Cacá passa a figura parada e o jogo segue
    await pg.evaluate("()=>{const o=HTMLCanvasElement.prototype.getContext;let gl;HTMLCanvasElement.prototype.getContext=function(...a){const c=o.apply(this,a);if(a[0]==='webgl')gl=c;return c;};VIVA=null;viva();HTMLCanvasElement.prototype.getContext=o;if(gl)gl.getExtension('WEBGL_lose_context').loseContext();go('map',{});}")
    await pg.wait_for_timeout(500);a=await pg.evaluate("t");await pg.wait_for_timeout(200);ver('perda da placa de vídeo',await pg.evaluate("t")>a and await pg.evaluate("note.hidden") and not pg.erros,pg.erros[:2])
    # página oficial imitada aqui dentro: nenhum pedido chega ao GitHub
    async def oficial(moldura):
      c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.erros=[];pg.on('pageerror',lambda e:pg.erros.append(str(e)))
      async def porta(r):
        u=r.request.url
        if u==OFICIAL: await r.fulfill(body=ARQ,content_type='text/html; charset=utf-8')
        elif u=='https://outro.exemplo/': await r.fulfill(body=f'<body><iframe {moldura} src="{OFICIAL}" style="width:390px;height:800px">',content_type='text/html')
        else: await r.abort()
      await c.route('**/*',porta);await pg.goto('https://outro.exemplo/' if moldura is not None else OFICIAL);await pg.wait_for_timeout(1200);return pg
    pg=await oficial(None);a=await pg.evaluate("t")
    await pg.evaluate("()=>{const s=document.createElement('script');s.textContent='window.XSS=1';document.body.append(s);document.body.insertAdjacentHTML('beforeend','<img src=x onerror=\"window.XSS=1\">')}");await pg.mouse.click(195,563);await pg.wait_for_timeout(500)
    ver('página oficial: jogo anda e script injetado não corre',await pg.evaluate("t")>a and await pg.evaluate("scene==='map'&&!window.XSS&&note.hidden") and not pg.erros,pg.erros[:2])
    pg=await oficial('');q=pg.frames[1];ver('página oficial em moldura alheia não abre o jogo',await q.evaluate("t===0&&!note.hidden&&cv.style.display==='none'"))
    await q.evaluate("note.onclick&&note.onclick();0")
    try: await pg.wait_for_url(OFICIAL,timeout=20000);await pg.wait_for_timeout(1500)
    except Exception: pass
    ver('o aviso da moldura leva à página oficial',pg.url==OFICIAL and await pg.evaluate("t>0"),pg.url)
    pg=await oficial('sandbox="allow-scripts"');ver('moldura alheia isolada também não abre',await pg.frames[1].evaluate("t===0&&!note.hidden"))
    await b.close()
  print('falhas:',falhou or 'nenhuma');sys.exit(bool(falhou))
asyncio.run(main())
