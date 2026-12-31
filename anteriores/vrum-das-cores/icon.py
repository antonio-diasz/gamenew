import asyncio,base64,io,functools,threading,http.server
from playwright.async_api import async_playwright
from PIL import Image
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8767),functools.partial(S,directory='dist/app')).serve_forever,daemon=True).start()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page();await pg.goto('http://127.0.0.1:8767/',timeout=90000);await pg.wait_for_timeout(3000)
    d=await pg.evaluate('__icon()')
    im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')
    im.save('dist/app/icon-512.png');im.resize((180,180),Image.LANCZOS).save('dist/app/icon-180.png');await b.close()
asyncio.run(main())
