p='src/game.js';s=open(p).read()
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b);s=s[:i]+new+s[j:]
def rep(a,b):
    global s
    assert a in s,a; s=s.replace(a,b,1)

cut("const MODES=['cores'","function showCount(){",open('mission.js').read())
cut("function collect(it){","function tapLane(l){","""function collect(it){
 lane=0;const x=it.o.position.x,z=it.o.position.z;
 if(it.val){if(it.kind==='cores')burst(x,2.4,z,70,cfm[COLORS.indexOf(it.val)]);burst(x,2.4,z,40);
  scene.remove(it.o);items=items.filter(i=>i!==it);got(it);}
 else{burst(x,1.8,z,30,cfm[2]);clearItems();count++;showCount();tone(523*Math.pow(1.122,count),.4);say(['','Uma!','Duas!','Três!','Quatro!','Cinco!'][count]);idle=0;state='party';
  if(count<goal)later(1.3,spawnStar);else later(1.4,()=>{win();burst(0,4,-6,120);say(goal===1?'Uma estrela!':`${['','','Duas','Três','Quatro','Cinco'][goal]} estrelas! Parabéns!`);later(3,endMission);});}}
""")
rep("function toMenu(){state='menu';","function toMenu(){clearCargo();$('map').hidden=true;$('sleep').hidden=true;setTheme('fazenda');state='menu';")
rep("$('play').onclick=()=>{audioInit();$('menu').hidden=true;$('hud').hidden=false;round=0;level=0;stars=0;$('score').textContent='⭐ 0';state='party';say('Vamos passear!');later(1.6,nextRound);};",
    "$('play').onclick=()=>{audioInit();$('menu').hidden=true;$('hud').hidden=false;stars=0;done.clear();$('score').textContent='⭐ 0';showMap('Vamos passear! Toque num lugar.');};")
rep("let want=state==='menu'?5:13;","let want=state==='menu'?5:state==='map'?0:13;")
rep("state!=='menu'&&!muted","state!=='menu'&&state!=='map'&&!muted")
rep("if(state==='menu')return;audioInit();","if(state==='menu'||state==='map')return;audioInit();")
rep("target:target&&target.n,mode:MODES[(round-1)%MODES.length]","target:target&&target.n,mode:mission&&mission.id,step,done:done.size")
open(p,'w').write(s)

h=open('src/page.html').read()
h=h.replace('<div id="banner" hidden></div>','''<div id="map" hidden><div id="land"><svg viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path d="M25 25 C75 15 95 45 70 62 S10 70 28 98 S85 100 74 128 S40 150 28 140" fill="none" stroke="#5b6069" stroke-width="11" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:34px"/><path d="M25 25 C75 15 95 45 70 62 S10 70 28 98 S85 100 74 128 S40 150 28 140" fill="none" stroke="#ffd23c" stroke-dasharray="10 12" vector-effect="non-scaling-stroke" style="stroke-width:3px"/></svg><div id="places"></div></div><div id="adult"></div></div>
<div id="sleep" hidden><div class="moon">🌙</div><b>O carro vai dormir.<br>Tchau, carro!</b><small>Para os pais: segure a casinha para voltar.</small></div>
<div id="letter" hidden></div>
<div id="banner" hidden></div>''')
h=h.replace('<div class="dock">','<div class="dock"><label id="ini">Letra do nome da criança (pais): <select id="initial"><option value="">nenhuma</option></select></label>')
h=h.replace('</style>','''#map,#sleep{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 76px) 12px calc(env(safe-area-inset-bottom,0px) + 12px);box-sizing:border-box}
#map{background:radial-gradient(circle at 80% 20%,#a8e06a 0 14%,transparent 15%),radial-gradient(circle at 12% 62%,#57b8f5 0 13%,transparent 14%),#7fce4d;gap:8px}
#land{position:relative;flex:1;width:100%;max-width:520px;min-height:0}#land svg{position:absolute;inset:0;width:100%;height:100%}
.place{position:absolute;transform:translate(-50%,-50%);width:104px;height:104px;border-radius:50%;background:var(--card);border:6px solid #fff;box-shadow:0 7px 0 rgba(0,0,0,.25);font-size:48px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--ink)}
.place span{font-size:13px;font-weight:900}.place.ok{background:#ffe27a}.place.ok::after{content:"⭐";position:absolute;top:-12px;right:-8px;font-size:34px}
#adult{background:var(--card);border-radius:12px;padding:6px 12px;font-size:13px;font-weight:700;text-align:center}
#sleep{justify-content:center;background:#17224a;color:#fff;font-size:30px;text-align:center;gap:18px}.moon{font-size:110px}#sleep small{font-size:14px;opacity:.8}
#hud{position:relative;z-index:5}
#letter{position:fixed;top:44%;left:50%;transform:translate(-50%,-50%);background:var(--card);border-radius:32px;padding:8px 36px 16px;text-align:center;font-size:26px;font-weight:900;box-shadow:0 8px 0 rgba(0,0,0,.25);pointer-events:none;white-space:nowrap}
#letter i{display:block;font-style:normal;font-size:130px;line-height:1.1;color:#e0322a}
#ini{font-size:13px;font-weight:800;background:var(--card);border-radius:12px;padding:6px 10px}
@media (orientation:landscape){.place{width:74px;height:74px;font-size:32px}.place span{font-size:11px}#adult{display:none}}
</style>''')
open('src/page.html','w').write(h)
