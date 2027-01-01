import pathlib
PAGINA=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
# joga as fases 11 a 50 com relogio proprio e tira fotos do inicio, do meio e do fim.
# python3 novas.py [modo] [fases...]   modo: guia (segue a mao), toque (so toques simples), crianca (ao acaso)
import asyncio,sys,json
from playwright.async_api import async_playwright
INIT="""(()=>{let T=1000,q=[];performance.now=()=>T;window.requestAnimationFrame=f=>{q.push(f);return 1;};window.quadros=n=>{for(let i=0;i<n;i++){T+=33;const L=q.splice(0);for(const f of L)f(T);}};
let s=%d;Math.random=()=>{s=(s*16807)%%2147483647;return s/2147483647;};setInterval(()=>{if(!window.pronto&&document.readyState==='complete')quadros(1);},30);})()"""
BOT="""()=>{const f=(n,x,y)=>cv.dispatchEvent(new PointerEvent(n,{clientX:OX+x*SCALE,clientY:OY+y*SCALE,pointerId:7,bubbles:true}));const rn=(a,b)=>a+Math.random()*(b-a);
window.pronto=1;window.JOGA=(n,modo,ate)=>{if(n!==null){SAVE.f=[...Array(n).keys()];go('jogo',n);window.T0=t;window.NT=0;}
 while(t-T0<ate&&!winT&&scene==='jogo'){quadros(5);if(winT||S.wait||t<S.lock)continue;NT++;
  if(modo==='crianca'){const a={x:rn(90,990),y:rn(330,2250)};if(Math.random()<.5){f('pointerdown',a.x,a.y);quadros(2);f('pointerup',a.x,a.y);}else{const b={x:rn(90,990),y:rn(330,2250)};f('pointerdown',a.x,a.y);for(let i=1;i<=10;i++){f('pointermove',a.x+(b.x-a.x)*i/10,a.y+(b.y-a.y)*i/10);quadros(1);}f('pointerup',b.x,b.y);}quadros(6);continue;}
  const d=SC[F.g].dica();if(!d)continue;const a={x:d.de.x,y:d.de.y},b=d.para&&{x:d.para.x,y:d.para.y};
  if(modo==='toque'){const c=b&&!d.gesto?b:a;if(b&&!(F.g in novas)){f('pointerdown',a.x,a.y);f('pointerup',a.x,a.y);quadros(3);}f('pointerdown',c.x,c.y);quadros(2);f('pointerup',c.x,c.y);quadros(6);continue;}
  f('pointerdown',a.x,a.y);if(d.gesto==='segura')quadros(45);else if(b)for(let i=1;i<=10;i++){f('pointermove',a.x+(b.x-a.x)*i/10,a.y+(b.y-a.y)*i/10);quadros(1);}else quadros(2);f('pointerup',(b||a).x,(b||a).y);quadros(6);}
 return[n,F.g,Math.round(t-T0),!!winT,S.n,NT];};}"""
async def main():
  modo=sys.argv[1] if len(sys.argv)>1 else 'guia';L=[int(a)-1 for a in sys.argv[2:]] or list(range(10,50));W,H=390,844
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1 if modo=='guia' else .3);await c.add_init_script(INIT%11);pg=await c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    await pg.goto(PAGINA);await pg.wait_for_timeout(1500);await pg.evaluate(BOT)
    async def foto(n,k): await pg.screenshot(path=f'/tmp/n_{n+1}_{k}.jpg',type='jpeg',quality=80)
    for n in L:
      if modo=='guia':
        await pg.evaluate("n=>{JOGA(n,'guia',0);quadros(85);}",n);await foto(n,0)
        await pg.evaluate("()=>{while(!winT&&S.n<1&&!S.step&&t-T0<60)JOGA(null,'guia',t-T0+.5);}");await pg.evaluate("quadros(8)");await foto(n,1)
      r=await pg.evaluate("([n,m])=>JOGA(n,m,400)",[None if modo=='guia' else n,modo]);r[0]=n+1
      if modo=='guia': await pg.evaluate("quadros(40)");await foto(n,2)
      print(r,'' if r[3] else '<<< NAO ACABOU',errs[:2],flush=True)
      if errs:break
    await b.close()
asyncio.run(main())
