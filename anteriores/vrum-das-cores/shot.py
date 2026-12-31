import asyncio,functools,threading,http.server
from playwright.async_api import async_playwright
from PIL import Image
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(S,directory='dist/app')).serve_forever,daemon=True).start()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':390,'height':760},has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8766/',timeout=90000);await pg.wait_for_timeout(4000);await pg.screenshot(path='s1.png',timeout=90000)
    print('calls',await pg.evaluate('__calls()'))
    await pg.tap('#play',timeout=90000)
    for i in range(300):
      s=await pg.evaluate('__dbg()')
      if s['state']=='wait':break
      await pg.wait_for_timeout(400)
    await pg.screenshot(path='s2.png',timeout=90000)
    l=[l for l in s['lanes'] if l[1]==s['target']][0];await pg.touchscreen.tap(390*(l[0]+1.5)/3,400)
    for i in range(300):
      s=await pg.evaluate('__dbg()')
      if s['round']==2 and s['state']=='wait':break
      await pg.wait_for_timeout(400)
    await pg.screenshot(path='s4.png',timeout=90000);print(s,errs);await b.close()
asyncio.run(main())
a=[Image.open(f) for f in ['s1.png','s2.png','s4.png']]
c=Image.new('RGB',(1170,760),'white')
for i,im in enumerate(a):c.paste(im,(i*390,0))
c.save('m.png')
