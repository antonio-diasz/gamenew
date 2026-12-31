import pathlib
PAGINA=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844});ev=pg.evaluate;w=pg.wait_for_timeout
    await pg.goto(PAGINA);await w(1500);await pg.mouse.click(195,541);await w(800);await ev("go('banho')");await w(800)
    n={}
    for i in range(200):
      st=await ev('[S.step,!!winT,S.lv,t<S.pause]')
      if st[1] or st[2]==2: break
      if st[3]: await w(300);continue
      if st[0]==1: q=await ev('S.foam[0]?[S.foam[0].x,S.foam[0].y-200]:null')
      elif st[0]==0: q=await ev('[banho.alvo().x,banho.alvo().y]')
      else: q=[540,950]
      if not q: await w(200);continue
      a=await ev(f'[OX+{q[0]}*SCALE,OY+{q[1]}*SCALE]');await pg.mouse.move(*a);await pg.mouse.down();await w(400 if st[0]==1 else 80);await pg.mouse.up();await w(80);n[st[0]]=n.get(st[0],0)+1
    print('toques',n,await ev('[S.lv,S.step,!!winT]'));await b.close()
asyncio.run(main())
