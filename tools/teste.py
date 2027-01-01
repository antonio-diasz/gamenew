import pathlib
PAGINA=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
# aceite: loja (20 itens), guardar/reabrir, pato x sapo, soltar no alvo mais perto, voz junto com a figura
import asyncio,json
from playwright.async_api import async_playwright
T="""window.f=(n,x,y)=>cv.dispatchEvent(new PointerEvent(n,{clientX:OX+x*SCALE,clientY:OY+y*SCALE,pointerId:7,bubbles:true}));window.arr=(a,b,c,d)=>{f('pointerdown',a,b);for(let i=1;i<=8;i++)f('pointermove',a+(c-a)*i/8,b+(d-b)*i/8);f('pointerup',c,d);};window.toc=(x,y)=>{f('pointerdown',x,y);f('pointerup',x,y);};0"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);c=await b.new_context(viewport={'width':390,'height':844},bypass_csp=True);pg=await c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate;w=pg.wait_for_timeout
    async def abre(s=None):
      if s: await ev("s=>localStorage.setItem(CHAVE,s)",json.dumps(s))
      await pg.reload();await w(1200);await ev(T)
    await pg.goto(PAGINA);await abre(dict(f=list(range(50)),itens=[],uso=[]))
    # loja: tocar em cada um dos 20 compra exatamente aquele
    ruim=[]
    await ev("prat=0;go('loja')")
    for q in range(5):
      for j in range(4):
        await ev("S.ocupa=0"); antes=await ev('[SAVE.itens.slice(),saldo()]')
        await ev(f'toc(CEL[{j}][0]+90,CEL[{j}][1]-80)'); await pg.wait_for_function('!S.prova||t>S.prova.t+1.1',timeout=60000);await ev('toc(SIM.x,SIM.y)'); d=await ev('[SAVE.itens.slice(),saldo()]');it=await ev(f'S.itens[{j}]')
        novo=[x for x in d[0] if x not in antes[0]]
        if novo!=[it['id']] or d[1]!=antes[1]-it['e']: ruim.append((q,j,novo,it['id'],d[1]))
        await w(int(it['e']*750+1200))
      if q<4: await ev('S.ocupa=0;toc(PR[0],PR[1])')
    print('loja: comprou errado:',ruim,'saldo',await ev('saldo()'),'mostra',await ev('S.mostra'),'em uso',await ev('SAVE.uso'))
    a=await ev('JSON.stringify(SAVE)');await abre();print('reabriu igual:',a==await ev('JSON.stringify(SAVE)'))
    await ev("prat=0;go('loja')")
    for q in range(5):
      for j in range(4): await ev(f'S.ocupa=0;arr(CEL[{j}][0],CEL[{j}][1],COFRE.x-40,COFRE.y+50)');await w(2700 if j==3 else 1700)
      if q<4: await ev('S.ocupa=0;toc(PR[0],PR[1])')
    print('vendeu tudo:',await ev('[saldo(),SAVE.itens,SAVE.uso,S.mostra]'))
    await abre(dict(f=[0],itens=[],uso=[]));await ev("prat=0;go('loja');toc(CEL[3][0],CEL[3][1])");print('sem saldo nao compra:',await ev('[saldo(),SAVE.itens]'))
    # guardado estragado
    for s in ['{"f":"x"}','lixo','{"f":[0,1,7],"itens":["coroa","zzz","laco"],"uso":["coroa","laco"]}']:
      await ev("s=>localStorage.setItem(CHAVE,s)",s);await pg.reload();await w(700);print('guardado estranho ->',await ev('JSON.stringify(SAVE)+saldo()'))
    await abre()
    # pato x sapo
    print('pato/sapo:',await ev("""()=>{const r={};go('jogo',2);F={...F,r:[['pato','sapo']]};S.n=0;sombra.rodada();const P=S.it.find(i=>i.q==='pato'),Z=S.it.find(i=>i.q==='sapo'),aP=S.al.find(a=>a.q==='pato'),aZ=S.al.find(a=>a.q==='sapo');S.it.sort(a=>a===Z?-1:1);
      P.x=460;P.y=1800;Z.x=300;Z.y=1800;let e=0;for(let x=385;x<=600;x+=5){f('pointerdown',x,1800);if(S.drag!==P)e++;S.drag=null;pid=null;}r.toques_no_pato_que_pegaram_outro=e;
      P.x=P.hx;P.y=P.hy;Z.x=Z.hx;Z.y=Z.hy;S.lock=0;arr(P.x,P.y,aZ.x,aZ.y);r.pato_solto_na_sombra_do_sapo_entrou=!!P.em;S.lock=0;t+=2;P.x=P.hx;P.y=P.hy;arr(P.x,P.y,540,2200);r.solto_longe_entrou=!!P.em;arr(P.x,P.y,aP.x+90,aP.y+60);r.pato_na_sombra_do_pato=P.em===aP;return r;}"""))
    # voz: toda vez que comeca um pedido, a tela mostra o mesmo pedido
    await ev("""()=>{window.V=[];let l=null;setInterval(()=>{if(src!==l){l=src;if(src)V.push([src.k,scene==='jogo'?S.want:null,!!S.wait,+(t-(S.idle||0)).toFixed(1)]);}},15)}""")
    for n in (0,1,3,10,20):
      await ev(f"go('jogo',{n})")
      for i in range(60):
        await w(350)
        r=await ev("(()=>{if(winT)return 1;if(S.wait||t<S.lock||(!calado()&&Math.random()<.5))return 0;if(Math.random()<.3){const b=(S.b||S.it).find(b=>(b.k||b.c)!==S.want);if(b){toc(b.x,b.y);return 0;}}const d=SC[F.g].dica();if(d)toc(d.de.x,d.de.y);return 0;})()")
        if r: break
    v=await ev('V');mal=[x for x in v if x[0].startswith('find_') and x[1] and x[0]!='find_'+x[1]];print('falas',len(v),'pedidos fora de hora:',mal)
    print('erros',errs);await b.close()
asyncio.run(main())
