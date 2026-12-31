import pathlib
PAGINA=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import asyncio,sys
from playwright.async_api import async_playwright
BOT="""()=>{const cv=document.getElementById('c'),f=(n,x,y)=>cv.dispatchEvent(new PointerEvent(n,{clientX:OX+x*SCALE,clientY:OY+y*SCALE,pointerId:7,bubbles:true}));
const drag=(a,c)=>{f('pointerdown',a.x,a.y);for(let i=1;i<=10;i++)f('pointermove',a.x+(c.x-a.x)*i/10,a.y+(c.y-a.y)*i/10);f('pointerup',c.x,c.y)},tap=a=>drag(a,a);
let sweep=0;window.__bot=setInterval(()=>{if(winT||scene==='map'||t<(S.lock||0)+.2||S.wait)return;const two=S.lv===2;
if(scene==='bicho'){const b=S.b.find(b=>b.k===S.want);tap(b)}
else if(scene==='fruta'){if(two){const q=S.list.find(q=>!q.done);if(q)drag(q,S.amigo.find(a=>a.want===q.k))}else if(t>S.ready+.3&&!S.bite){const q=S.list.find(q=>q.k===S.want);if(q)drag(q,MOUTH)}}
else if(scene==='cesta'){if(two){const a=S.apples.find(a=>!a.in);if(a)drag(a,CESTAS[a.k])}else if(!S.ok){const a=S.apples.find(a=>!a.in&&a.k===S.fruit);if(a)drag(a,BASKET)}}
else if(scene==='banho'){if(S.step===0){const c=banho.alvo();drag({x:c.x-160,y:c.y},{x:c.x+160,y:c.y})}
 else if(S.step===1){const b=S.foam[0];if(b){f('pointerdown',b.x,b.y-200);}}else{for(let i=0;i<4;i++)drag({x:350,y:900},{x:750,y:1000})}}
else if(scene==='balao'){const b=S.b.find(b=>b.c===S.want&&Math.abs(b.y-b.hy)<60);if(b)tap(b)}
else if(scene==='memo'){if(S.back)return;const o=S.open[0],c=o?S.c.find(c=>!c.up&&c.k===o.k):S.c.find(c=>!c.up);if(c)tap(c)}
else if(scene==='sombra'){const a=S.an.find(a=>!a.in);if(a)drag(a,S.sh.find(h=>h.k===a.k))}},350);}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate;w=pg.wait_for_timeout
    await pg.goto(PAGINA);await w(1500)
    await pg.mouse.click(195,541);await w(800);await ev(BOT)
    for g in sys.argv[1:]:
      await ev(f"go('{g}')");shot=set();lv=1
      for i in range(600):
        await w(300)
        st=await ev('[scene,S.lv,winT,t-S.idle]')
        if st[0] in ('map','fim'):break
        if st[1] not in shot and i>4 and not st[2]:
          await w(900);await pg.screenshot(path=f'l_{g}{st[1]}.png');shot.add(st[1])
      print(g,await ev('[scene,!!stars["%s"]]'%g),sorted(shot),flush=True)
    await ev("go('fim')");await w(1500);await pg.screenshot(path='l_zfim.png');await ev("go('map')");await ev('stars={bicho:1,fruta:1,cesta:1,banho:1,balao:1,memo:1,sombra:1}');await w(1500);await pg.screenshot(path='l_zmapa.png')
    print('erros',errs);await b.close()
asyncio.run(main())
