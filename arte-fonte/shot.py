from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://art4_src/index.html'); pg.wait_for_timeout(1500)
    pg.screenshot(path='t0.png')
    for i,(sc,extra,w) in enumerate([('map','',1500),('bicho','',1500),('bicho',"S.oops=t+9;S.wrong=BICHOS.find(k=>k!==S.want);S.help=true",800),('banho','',1500),('banho',"S.step=1;S.foam=[{x:400,y:720,r:95},{x:680,y:900,r:95}]",500),('banho',"S.step=2;S.soap=[{x:500,y:860,hp:1}];S.sp={x:540,y:1500};S.drag=true",600),('balao','',2500),('fruta','',4500),('cesta',"win()",900)],1):
        pg.evaluate(f"go('{sc}')"); 
        if extra: pg.evaluate(extra)
        pg.wait_for_timeout(w); pg.screenshot(path=f't{i}.png')
    print(errs)
    b.close()
from PIL import Image
S=Image.new('RGB',(390*5,844*2))
for i in range(9): S.paste(Image.open(f't{i}.png').convert('RGB').resize((390,844)),(i%5*390,i//5*844))
S.save('shots.png')
