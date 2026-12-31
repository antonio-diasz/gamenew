import asyncio,functools,threading,http.server
from playwright.async_api import async_playwright
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8772),functools.partial(S,directory='dist/app')).serve_forever,daemon=True).start()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':390,'height':760},has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8772/',timeout=90000);await pg.evaluate('window.__norender=true')
    st=lambda:pg.evaluate('__dbg()')
    await pg.tap('#play',timeout=90000);await pg.locator('.place',has_text='Fazenda').tap(timeout=90000)
    async def until(f):
      for i in range(400):
        s=await st()
        if f(s):return s
        await pg.wait_for_timeout(300)
      raise Exception(str(s))
    s=await until(lambda s:s['state']=='wait')
    w=[l for l in s['lanes'] if l[1]!=s['target']][0];await pg.touchscreen.tap(390*(w[0]+1.5)/3,450)
    await pg.wait_for_timeout(3000);s2=await st();print('errado: passo',s2['step'],s2['state'])
    r=[l for l in s2['lanes'] if l[1]==s2['target']][0];await pg.touchscreen.tap(390*(r[0]+1.5)/3,450)
    s3=await until(lambda x:x['step']==1);print('certo: passo',s3['step'])
    await pg.tap('#home',timeout=90000);print('casinha:',(await st())['state'],errs);await b.close()
asyncio.run(main())
