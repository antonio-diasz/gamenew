p='src/game.js';s=open(p).read()
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b);s=s[:i]+new+s[j:]
def rep(a,b,c=1):
    global s
    assert a in s,a; s=s.replace(a,b,c)
rep("const $=id=>","import MODELS from './models.json';\nimport VOICE from './voice.json';\nimport {NUM,FEM,NAMES,L,MISSIONS,art} from './lines.js';\nconst $=id=>")
cut("function findVoice(){","function audioInit(){","""/* voz neural gravada dentro do jogo */
const buffers={};let queue=[],playing=null,talk=0;
function say(t){queue=[].concat(t);talk++;if(playing){try{playing.stop();}catch(e){}playing=null;}next(talk);}
async function next(id){if(id!==talk||muted||!ac)return;const t=queue.shift();if(!t)return;
 if(!VOICE[t]){console.warn('sem voz: '+t);return next(id);}
 try{if(!buffers[t])buffers[t]=await ac.decodeAudioData(Uint8Array.from(atob(VOICE[t]),c=>c.charCodeAt(0)).buffer);}catch(e){return next(id);}
 if(id!==talk)return;const src=ac.createBufferSource();src.buffer=buffers[t];src.connect(ac.destination);playing=src;src.onended=()=>{if(playing===src){playing=null;next(id);}};src.start();}
""")
s=s.replace("window.speechSynthesis&&speechSynthesis.cancel();","say([]);")
# cenário 3D de verdade
cut("/* cenário */",'/* ---------- o carro ---------- */',open('scn.js').read())
# vaca
rep("function animal(v){const g=stand(0xffffff),Y=1.9;","""function animal(v){const g=stand(0xffffff),Y=1.9;
 if(v.n==='vaca'){sph(g,0xfaf7f2,1,0,Y,0);for(const s of[-1,1]){cone(g,0xe8d9a8,.17,.55,s*.5,Y+1.02,0,-s*.35);sph(g,0x2b2523,.33,s*1,Y+.3,0,1.3,.7,.6);}sph(g,0x2b2523,.5,-.55,Y+.45,.45,1,1.1,.7);sph(g,0xffaebc,.6,0,Y-.45,.68,1.25,.75,.8);for(const s of[-1,1])sph(g,0x8a3550,.09,s*.22,Y-.42,1.16,1,1.3,.5);eyes(g,Y+.22,.84,.38);}""")
# nova lógica de missões
cut("const PLURAL=","/* cada lugar tem a sua paisagem */",open('play.js').read())
cut("function showCount(){","/* ---------- entrada ---------- */",open('act.js').read())
# entrada
rep("if(state==='menu'||state==='map')return;audioInit();steerX(e.clientX);","if(state==='menu'||state==='map')return;audioInit();touchAt(e.clientX,e.clientY);")
rep("say(`Carro ${c.n}!`)","say(L.car(c.n))")
rep("showMap('Vamos passear! Toque num lugar.');","mapCar.position.copy(road.getPointAt(0));mapAt=0;showMap(L.hello);")
# laço
rep("let want=state==='menu'?5:state==='map'?0:13;","let want=state==='menu'?5:['map','stop','go','bubbles','wash'].includes(state)?0:13;")
rep("if(!iconMode&&!window.__norender)renderer.render(scene,camera);","updateActivities(dt);updateMap(dt);\n if(!iconMode&&!window.__norender){if(state==='map')renderer.render(mapScene,mapCam);else renderer.render(scene,camera);}")
rep("camera.fov=Math.max(46,2*Math.atan(halfW/dist/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();}","camera.fov=Math.max(46,2*Math.atan(halfW/dist/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();fitMap();}")
rep("addEventListener('resize',resize);resize();","addEventListener('resize',resize);")
rep("window.__calls=",open('map3d.js').read()+"resize();\nwindow.__calls=")
rep("window.__dbg=()=>({state,","window.__dbg=()=>({bub:bubbles.map(b=>screenOf(b.position)),spots:spots.map(b=>screenOf(b.getWorldPosition(new THREE.Vector3()))),kind:mission&&MISSIONS[mission.id][step]&&MISSIONS[mission.id][step][0],state,")
open(p,'w').write(s)
h=open('src/page.html').read()
h=re.sub(r'<svg viewBox.*?</svg>','',h,flags=re.S) if (re:=__import__('re')) else h
h=h.replace('</style>','''#map{background:none!important;pointer-events:none}#places{position:fixed;inset:0}#places .place{pointer-events:auto;width:76px;height:76px;font-size:34px;border-width:4px}#places .place span{font-size:11px}#adult{margin-top:auto}#land{position:static}
</style>''')
open('src/page.html','w').write(h)
