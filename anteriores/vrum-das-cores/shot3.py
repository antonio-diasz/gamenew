import asyncio,functools,threading,http.server
from playwright.async_api import async_playwright
from PIL import Image
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8769),functools.partial(S,directory='dist/app')).serve_forever,daemon=True).start()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':390,'height':760},has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto('http://127.0.0.1:8769/',timeout=90000);await pg.wait_for_timeout(2000)
    await pg.select_option('#initial','A');await pg.tap('#play',timeout=90000);await pg.wait_for_timeout(1000);await pg.screenshot(path='n_map.png',timeout=90000)
    async def st():return await pg.evaluate('__dbg()')
    async def shot(n):
      await pg.evaluate('window.__norender=false');await pg.wait_for_timeout(900);await pg.screenshot(path=n,timeout=90000);await pg.evaluate('window.__norender=true')
    await pg.evaluate('window.__norender=true')
    for name in ['Estrelas','Ponte','Feira']:
      await pg.locator('.place',has_text=name).tap(timeout=90000);first=True;letter=False
      for i in range(700):
        s=await st()
        if s['state']=='map':break
        if s['state']=='wait':
          if first:await shot(f'n_{name}.png');first=False
          l=[x for x in s['lanes'] if x[1]==s['target']][0][0] if s['target'] else 0
          await pg.touchscreen.tap(390*(l+1.5)/3,450)
        if s['step']==3 and not letter and await pg.locator('#letter').is_visible():await shot('n_letter.png');letter=True
        await pg.wait_for_timeout(300)
      print(name,await st(),flush=True)
    await pg.screenshot(path='n_sleep.png',timeout=90000);print('dormir',await pg.locator('#sleep').is_visible(),errs);await b.close()
asyncio.run(main())
ims=[Image.open(f'n_{n}.png') for n in ['map','Estrelas','Ponte','Feira','letter','sleep']]
c=Image.new('RGB',(1170,1520),'white')
for i,im in enumerate(ims):c.paste(im,((i%3)*390,(i//3)*760))
c.save('m.png')
