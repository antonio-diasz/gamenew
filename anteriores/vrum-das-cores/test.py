import asyncio,base64,io,http.server,threading,functools
from playwright.async_api import async_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='dist/app')
H.log_message=lambda *a:None
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(S,directory='dist/app'));threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(**p.devices['iPhone 13']);pg=await c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto('http://127.0.0.1:8765/');await pg.wait_for_timeout(2500)
    d=await pg.evaluate('__icon()')
    from PIL import Image
    im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
    im.save('dist/app/icon-512.png');im.resize((180,180),Image.LANCZOS).save('dist/app/icon-180.png')
    await pg.reload();await pg.wait_for_timeout(2500);await pg.screenshot(path='s1.png')
    await pg.tap('#play')
    async def wait(cond,t=90):
      for _ in range(t*4):
        s=await pg.evaluate('__dbg()')
        if cond(s):return s
        await pg.wait_for_timeout(250)
      raise Exception('timeout '+str(s))
    s=await wait(lambda s:s['state']=='wait');await pg.screenshot(path='s2.png');print(s)
    w=pg.viewport_size
    wrong=[l for l in s['lanes'] if l[1]!=s['target']][0]
    await pg.touchscreen.tap(w['width']*(wrong[0]+1.5)/3,400);await pg.wait_for_timeout(300);print('errado ->',(await pg.evaluate('__dbg()'))['state'])
    for r in range(2):
      s=await wait(lambda s:s['state']=='wait')
      if s['target']:
        l=[l for l in s['lanes'] if l[1]==s['target']][0];await pg.touchscreen.tap(w['width']*(l[0]+1.5)/3,400)
        await wait(lambda x:x['lanes'] and any(i[2]>-4 for i in x['lanes']));await pg.screenshot(path='s3.png')
        await wait(lambda x:x['round']>s['round'])
      else:
        await pg.screenshot(path='s4.png')
        while True:
          await pg.touchscreen.tap(200,400)
          n=await wait(lambda x:x['round']>s['round'] or (x['state']=='wait' and x['count']>s['count']))
          if n['round']>s['round']:break
          s=n
      print('rodada ok',await pg.evaluate('__dbg()'))
    await pg.set_viewport_size({'width':844,'height':390});await wait(lambda s:s['state']=='wait');await pg.screenshot(path='s5.png')
    await c.set_offline(True);await pg.reload();await pg.wait_for_timeout(1500);print('offline:',await pg.title())
    print('erros:',errs);await b.close()
asyncio.run(main())
