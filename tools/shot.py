import pathlib
PAGINA=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
# tira foto de cada fase com um progresso dado: python3 shot.py 0 1 2 ...  -> /tmp/p_NN.png
import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(PAGINA);await pg.wait_for_timeout(1200)
    for n in map(int,sys.argv[1:]):
      await pg.evaluate(f"go('jogo',{n})");await pg.wait_for_timeout(1300 if n%10 else 1300);await pg.screenshot(path=f'/tmp/p_{n+1:02d}.png')
    print('erros',errs);await b.close()
asyncio.run(main())
