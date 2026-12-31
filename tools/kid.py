import pathlib
PAGINA=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import asyncio,random,time
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate;w=pg.wait_for_timeout
    await pg.goto(PAGINA);await w(1500);await pg.mouse.click(195,541);await w(800);await ev("go('jogo',7)");await w(800)
    async def P(x,y): return await ev(f'[OX+{x}*SCALE,OY+{y}*SCALE]')
    T=time.time();g={};shots=set()
    while time.time()-T<180:
      st=await ev("[scene==='jogo'?'banho':scene,N,S.step,!!winT,t<S.pause,t]")
      if st[0]!='banho':break
      if st[3]:
        if f'f{st[1]}' not in shots: await w(1200);await pg.screenshot(path=f'/tmp/kd_{st[1]}3.png');shots.add(f'f{st[1]}')
        await w(500);continue
      if st[4]: await w(200);continue
      if st[2]==0: c=await ev('(()=>{const q=banho.alvo();return [q.x,q.y,140,60]})()')
      elif st[2]==1: q=await ev('S.foam[0]&&[S.foam[0].x,S.foam[0].y]');
      if st[2]==0: a=(c[0]-c[2]*random.uniform(.5,1),c[1]+random.uniform(-1,1)*c[3]);z=(c[0]+c[2]*random.uniform(.5,1),c[1]+random.uniform(-1,1)*c[3])
      elif st[2]==1:
        if not q: await w(200);continue
        a=(q[0]-60,q[1]-220);z=(q[0]+60,q[1]-220)
      else: a=(370,850+random.uniform(0,200));z=(720,850+random.uniform(0,200))
      if random.random()<.5:a,z=z,a
      await pg.mouse.move(*await P(*a));await pg.mouse.down()
      for i in range(1,11):
        await pg.mouse.move(*await P(a[0]+(z[0]-a[0])*i/10,a[1]+(z[1]-a[1])*i/10));await w(35)
      if (st[1],st[2]) not in shots: await pg.screenshot(path=f'/tmp/kd_{st[1]}{st[2]}.png');shots.add((st[1],st[2]))
      await pg.mouse.up();await w(150)
      k=(st[1],st[2]);g[k]=g.get(k,0)+1
    print(g,round(time.time()-T),await ev('[scene,feita(7)]'),errs);await b.close()
asyncio.run(main())
