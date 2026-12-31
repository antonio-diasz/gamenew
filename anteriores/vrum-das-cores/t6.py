import asyncio,functools,threading,http.server,sys
from playwright.async_api import async_playwright
from PIL import Image
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8770),functools.partial(S,directory='dist/app')).serve_forever,daemon=True).start()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':760},has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type in('error','warning') and 'sem voz' in m.text+'' and errs.append(m.text))
    pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto('http://127.0.0.1:8770/',timeout=90000);await pg.wait_for_timeout(2500)
    ev=pg.evaluate
    async def shot(n):
      await ev('window.__norender=false');await pg.wait_for_timeout(1200);await pg.screenshot(path=n,timeout=120000);await ev('window.__norender=true')
    await ev('window.__norender=true')
    await pg.tap('#play',timeout=90000);await pg.wait_for_timeout(1000);await shot('k_map.png')
    seen=set()
    for name in sys.argv[1:]:
      await pg.locator('.place',has_text=name).tap(timeout=90000)
      for i in range(900):
        s=await ev('__dbg()');k=s['kind'];st=s['state']
        if st=='map':break
        if st in('wait','bubbles','wash','go','stop') and k and k not in seen: seen.add(k);await shot(f'k_{k}.png')
        if st=='wait':
          l=[x for x in s['lanes'] if x[1]==s['target']][0][0] if s['target'] else 0
          await pg.touchscreen.tap(390*(l+1.5)/3,450)
        elif st=='bubbles' and s['bub']:await pg.touchscreen.tap(*s['bub'][0])
        elif st=='wash' and s['spots']:await pg.touchscreen.tap(*s['spots'][0])
        elif st=='go':await pg.touchscreen.tap(195,450)
        await pg.wait_for_timeout(350)
      s=await ev('__dbg()');print(name,s['state'],s['step'],s['done'],flush=True)
    await shot('k_end.png');print('erros',errs[:8],seen);await b.close()
asyncio.run(main())
