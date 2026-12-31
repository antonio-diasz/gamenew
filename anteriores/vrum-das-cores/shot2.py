import asyncio,functools,threading,http.server
from playwright.async_api import async_playwright
from PIL import Image
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8768),functools.partial(S,directory='dist/app')).serve_forever,daemon=True).start()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':390,'height':760},has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8768/',timeout=90000);await pg.wait_for_timeout(2000)
    await pg.tap('#play',timeout=90000);shots=[];done=set()
    async def st():return await pg.evaluate('__dbg()')
    last=0
    while len(done)<5:
      for i in range(400):
        s=await st()
        if s['state']=='wait':break
        await pg.wait_for_timeout(300)
      m=s['mode']
      if m not in done:
        await pg.screenshot(path=f'm_{m}.png',timeout=90000);done.add(m);print(m,s['target'],s['lanes'],flush=True)
      if len(done)==5:break
      r=s['round']
      while s['round']==r:
        if s['state']=='wait':
          l=[x for x in s['lanes'] if x[1]==s['target']][0][0] if s['target'] else 0
          await pg.touchscreen.tap(390*(l+1.5)/3,450)
        await pg.wait_for_timeout(400);s=await st()
    # casinha: toque curto não sai, segurar sai
    cdp=await pg.context.new_cdp_session(pg);box=await pg.locator('#home').bounding_box();pt={'x':box['x']+26,'y':box['y']+26}
    await pg.tap('#home',timeout=90000);print('toque curto:',(await st())['state'])
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[pt]})
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':pt['x']+14,'y':pt['y']+9}]})
    await pg.wait_for_timeout(2500)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    print('segurando:',(await st())['state'],errs);await b.close()
asyncio.run(main())
a=[Image.open(f'm_{m}.png') for m in ['animais','formas','frutas']]
c=Image.new('RGB',(1170,760),'white')
for i,im in enumerate(a):c.paste(im,(i*390,0))
c.save('m.png')
