import pathlib
PAGINA=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
# robo: joga as 50 fases pelo mapa, do zero, com toques errados no meio. python3 bot.py [semente] [ruido 0-1]
import asyncio,sys,json
from playwright.async_api import async_playwright
INIT="""(()=>{let T=1000,n=0;performance.now=()=>T;const ch=new MessageChannel(),q=[];ch.port1.onmessage=()=>{T+=33;const L=q.splice(0);for(const f of L)f(T);n++;if(window.__passo&&!(n%%6))window.__passo();};window.requestAnimationFrame=f=>{q.push(f);ch.port2.postMessage(0);return 1;};
let s=%d;Math.random=()=>{s=(s*16807)%%2147483647;return s/2147483647;};})()"""
BOT="""(R)=>{const f=(n,x,y)=>cv.dispatchEvent(new PointerEvent(n,{clientX:OX+x*SCALE,clientY:OY+y*SCALE,pointerId:7,bubbles:true}));
window.arrasta=(a,c)=>{f('pointerdown',a.x,a.y);for(let i=1;i<=12;i++)f('pointermove',a.x+(c.x-a.x)*i/12,a.y+(c.y-a.y)*i/12);f('pointerup',c.x,c.y);};window.clica=a=>{f('pointerdown',a.x,a.y);f('pointerup',a.x,a.y);};
window.LOG=[];let ini=t,fase=-1,fim=0,rn=(a,b)=>a+Math.random()*(b-a);const P=()=>({x:rn(60,1020),y:rn(330,2250)});
window.__passo=()=>{if(fim)return;
 if(scene==='fim'){LOG.push(['FIM',SAVE.f.length,saldo()]);fim=window.ACABOU=1;return;}
 if(scene==='map'){if(S.vai||(S.novo!==undefined&&t-S.t0<TB+2.6)||t-enterT<.4)return;const p=proxima();if(Math.random()<R*.4){const L=NO(p%10+ (p%10<9?1:0));clica(L);if(S.vai&&S.vai.n!==p&&!feita(S.vai.n))LOG.push(['ERRO entrou em fase fechada',S.vai.n]);return;}
  if(Math.floor(p/10)!==S.m){clica(PROX);return;}clica(NO(p));return;}
 if(scene==='start'){clica(PARTIDA);return;}
 if(scene!=='jogo'){clica(HOME);return;}
 if(fase!==N){fase=N;ini=t;}
 if(t-ini>200){LOG.push(['TRAVOU',N+1,F.g,S.n]);ini=t;}
 if(winT){if(!window['w'+N]){window['w'+N]=1;LOG.push([N+1,F.g,Math.round(t-ini),S.nag||0]);}return;}
 if(S.wait||t<S.lock)return;
 if(Math.random()<R){if(Math.random()<.5)clica(P());else arrasta(P(),P());return;}
 if(F.g==='banho'&&!S.pick){if(t<S.pause)return;if(S.step===0){const c=banho.alvo();arrasta({x:c.x-160,y:c.y},{x:c.x+160,y:c.y});}else if(S.step===1){const b=S.foam[0];if(b)f('pointerdown',b.x,b.y-200);}else arrasta({x:350,y:900},{x:750,y:1000});return;}
 if(F.g==='trilha'){if(S.chegou)return;let i=S.s;f('pointerdown',S.vis.x,S.vis.y);for(let k=0;k<6;k++){i=Math.min(S.c.length-1,i+5);f('pointermove',S.c[i].x+rn(-60,60),S.c[i].y+rn(-60,60));}f('pointerup',S.c[i].x,S.c[i].y);return;}
 if(window.preso){if(--window.preso)return;f('pointerup',preso0.x,preso0.y);return;}
 const d=SC[F.g].dica();if(!d)return;if(d.gesto==='segura'){window.preso0={x:d.de.x,y:d.de.y};window.preso=12;f('pointerdown',d.de.x,d.de.y);return;}if(d.para)arrasta(d.de,{x:d.para.x+rn(-70,70),y:d.para.y+rn(-70,70)});else clica(d.de);};}"""
async def main():
  sem=int(sys.argv[1]) if len(sys.argv)>1 else 7; R=float(sys.argv[2]) if len(sys.argv)>2 else .25
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':844});await c.add_init_script(INIT%sem);pg=await c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    await pg.goto(PAGINA);await pg.wait_for_timeout(1500);await pg.evaluate(BOT,R)
    for i in range(900):
      await pg.wait_for_timeout(2000)
      if i%8==3: await pg.screenshot(path=f'/tmp/m_{i:03d}.png')
      if i%20==0:print(i*2,await pg.evaluate('[scene,N+1,F.g,Math.round(t),LOG.length]'),flush=True)
      if errs or await pg.evaluate('!!window.ACABOU'):break
    print(json.dumps(await pg.evaluate('LOG')));print('guardado',await pg.evaluate("localStorage.getItem('passeio-caca-1')"),'cena',await pg.evaluate('[scene,N,t]'),'erros',errs[:3]);await b.close()
asyncio.run(main())
