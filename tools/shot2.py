import pathlib
PAGINA=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
# mapa, desbloqueio, loja e roupas -> /tmp/q_*.png
import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate;w=pg.wait_for_timeout
    async def abre(f,it=[],us=[]):
      await pg.goto(PAGINA);await ev("s=>localStorage.setItem('passeio-caca-1',s)",json.dumps(dict(f=list(range(f)),itens=it,uso=us)));await pg.reload();await w(1200)
    async def foto(n): await pg.screenshot(path=f'/tmp/q_{n}.png')
    await abre(0);await foto('00inicio');await ev("go('map',{inicio:1})");await w(700);await foto('01mapa0')
    await ev("N=0;SAVE.f=[0];ultima=0;go('map',{novo:0})")
    for i,d in enumerate([800,1500,1000,350,900]): await w(d);await foto(f'02lib{i}')
    casa=['laco','oculos','lenco','capa','amarelo','baloes','bandeira','bola','toalha','pipa','barraca','flor','chapeu','gravata','lencop']
    await abre(50,casa,casa);await foto('03inicio')
    for m in range(5): await ev(f"go('map',{{mundo:{m}}})");await w(500);await foto(f'04mapa{m}')
    for q in range(5): await ev(f"prat={q};go('loja')");await w(600);await foto(f'05loja{q}')
    await ev("go('jogo',2)");await w(900);await foto('06jogo');await ev("go('fim')");await w(700);await foto('07fim')
    for i,u in enumerate([['bone','cachecol'],['palha','lenco'],['coroa','capa'],['laco','oculos']]):
      await abre(50,u,u);await ev("go('jogo',0)");await w(900);await foto(f'08r{i}');await ev("win()");await w(500);await foto(f'08r{i}w')
    print('erros',errs);await b.close()
asyncio.run(main())
