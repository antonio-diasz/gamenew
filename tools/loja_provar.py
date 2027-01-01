# aceite: tocar num item so experimenta; so o visto compra; voltar nao gasta; bonecos e setas
import asyncio,json,pathlib
from playwright.async_api import async_playwright
PAGINA=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
T="""window.f=(n,x,y)=>cv.dispatchEvent(new PointerEvent(n,{clientX:OX+x*SCALE,clientY:OY+y*SCALE,pointerId:7,bubbles:true}));window.toc=(x,y)=>{f('pointerdown',x,y);f('pointerup',x,y);};0"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate;w=pg.wait_for_timeout;ruim=[]
    def ok(c,m):
      if not c: ruim.append(m)
    async def foto(n): await pg.screenshot(path=f'/tmp/s/{n}.png')
    await pg.goto(PAGINA);await ev("localStorage.setItem(CHAVE,JSON.stringify({f:[...Array(50).keys()],itens:[],uso:[]}))");await pg.reload();await w(1500);await ev(T)
    await ev("go('loja')");await w(500)
    total=0
    for q in range(6):
      await ev(f'prat={q};lojaInit();S.ocupa=0;PROVA=null;S.prova=null')
      for j in range(4):
        it=await ev(f'S.items?0:S.itens[{j}]')
        antes=await ev('[SAVE.itens.length,saldo()]')
        await ev(f'S.ocupa=0;toc(CEL[{j}][0],CEL[{j}][1])');await w(150)
        ok(await ev('[SAVE.itens.length,saldo()]')==antes,f'{it["id"]}: comprou so com o toque')
        ok(await ev('PROVA')==it['id'],f'{it["id"]}: nao experimentou')
        await ev('toc(SIM.x,SIM.y)');ok(await ev('SAVE.itens.length')==antes[0],f'{it["id"]}: visto aceitou toque duplo rapido')
        if j==0: await w(1200);await foto(f'prova{q}')
        await ev('toc(NAO.x,NAO.y)');ok(await ev('PROVA')is None and await ev('[SAVE.itens.length,saldo()]')==antes,f'{it["id"]}: voltar gastou')
        await ev(f'S.ocupa=0;toc(CEL[{j}][0],CEL[{j}][1])');await w(1150);await ev('toc(SIM.x,SIM.y)');await w(it['e']*750+1200)
        ok(await ev(f"tem('{it['id']}')&&uso('{it['id']}')") and await ev('saldo()')==antes[1]-it['e'],f'{it["id"]}: nao comprou no visto')
        total+=1
    print('itens testados',total,'saldo',await ev('saldo()'))
    await foto('loja_bonecos')
    for nome in ['coelho','gato','urso','panda']:
      await ev(f"usa('{nome}');['bone','oculos','lenco','capa'].forEach(usa);go('map',{{}})");await w(200)
      await ev("go('start')") if False else None
      await ev("scene='start';enterT=t-2");await w(700);await foto('bon_'+nome)
    await ev("go('map',{mundo:1})");await w(900);await foto('mapa')
    await ev("go('loja');prat=2;lojaInit()");await w(700);await foto('carro')
    await ev("go('jogo',0)");await w(1500);await foto('fase')
    # sair da loja no meio da prova nao pode levar o item
    await ev("SAVE.itens=[];SAVE.uso=[];go('loja');prat=5;lojaInit();S.ocupa=0;toc(CEL[0][0],CEL[0][1])");await ev("toc(HOME.x,HOME.y)");await w(300)
    ok(await ev('PROVA===null&&scene==="map"&&SAVE.itens.length===0'),'sair levou o item provado')
    print('falhas:',ruim,'erros:',errs);await b.close()
asyncio.run(main())
