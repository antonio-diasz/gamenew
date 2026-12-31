import asyncio,functools,threading,http.server
from playwright.async_api import async_playwright
from PIL import Image
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8771),functools.partial(S,directory='dist/app')).serve_forever,daemon=True).start()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':390,'height':760},has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script("window.__played=[];const S=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.__played.push(this.buffer.duration);return S.apply(this,a)}")
    await pg.goto('http://127.0.0.1:8771/',timeout=90000);await pg.wait_for_timeout(2500)
    await pg.tap('#play',timeout=90000);await pg.wait_for_timeout(2500);await pg.screenshot(path='k_map.png',timeout=120000)
    print('vozes tocadas',await pg.evaluate('__played'))
    await pg.locator('.place',has_text='Feira').tap(timeout=90000)
    for i in range(400):
      s=await pg.evaluate('__dbg()')
      if s['state']=='wait':break
      await pg.wait_for_timeout(400)
    await pg.screenshot(path='k_feira.png',timeout=120000);print(s['state'],s['target'],errs);await b.close()
asyncio.run(main())
