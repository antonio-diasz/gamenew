import re
p='src/game.js';s=open(p).read()
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b);s=s[:i]+new+s[j:]
def rep(a,b,c=1):
    global s
    assert a in s,a; s=s.replace(a,b,c)

# ---- sem buzina ----
rep("const horn=()=>{[0,.28].forEach(d=>{tone(392,.22,d,'square',.09);tone(494,.22,d,'square',.09)})};\n","")
rep("$('horn').addEventListener('pointerdown',()=>{audioInit();horn();hornHop=1;idle=0;});\n","")
rep("hornHop=0, ","")
rep("horn();say(goal","say(goal")
rep("round=0;level=0;stars=0;$('score').textContent='⭐ 0';horn();","round=0;level=0;stars=0;$('score').textContent='⭐ 0';")
rep(" hornHop=Math.max(0,hornHop-dt*2.5);body.position.y=Math.sin(hornHop*Math.PI)*.35+"," body.position.y=")

# ---- luz e céu ----
rep("scene.background=canvasTex(8,512,","scene.background=canvasTex(1024,1024,")
cut("const gr=g.createLinearGradient(0,0,0,h);","scene.fog=",""" const gr=g.createLinearGradient(0,0,0,h);
 gr.addColorStop(0,'#1763c9');gr.addColorStop(.22,'#4a9bec');gr.addColorStop(.38,'#a8d8ff');gr.addColorStop(.47,'#ffe9c9');gr.addColorStop(1,'#ffe9c9');g.fillStyle=gr;g.fillRect(0,0,w,h);
 const su=g.createRadialGradient(w*.63,h*.19,0,w*.63,h*.19,150);su.addColorStop(0,'#ffffff');su.addColorStop(.14,'#fff6c8');su.addColorStop(.35,'rgba(255,225,140,.45)');su.addColorStop(1,'rgba(255,225,140,0)');g.fillStyle=su;g.fillRect(0,0,w,h);});
""")
rep("new THREE.Fog(0xd6ecfb,55,140)","new THREE.Fog(0xdcebf5,60,175)")
rep("toneMappingExposure=1.02","toneMappingExposure=1.05")
rep("HemisphereLight(0xcfe8ff,0x4f7a32,.9)","HemisphereLight(0xbfe0ff,0x6a7f3a,.85)")
rep("DirectionalLight(0xfff2d8,2.2)","DirectionalLight(0xffe4b8,2.9)")
rep("mapSize.set(1024,1024)","mapSize.set(2048,2048)")
rep("sun.shadow.bias=-.0005;","sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;")

# ---- pista, grama, cenário, nuvens ----
cut("const roadTex=","/* ---------- o carro",open('world.js').read())

# ---- carro ----
cut("function extrude(","/* ---------- itens",open('car.js').read())
rep("for(const c of clouds){c.position.x+=dt*.5;if(c.position.x>70)c.position.x=-70;}","for(const c of clouds){c.position.x+=dt*.6;if(c.position.x>95)c.position.x=-95;}")
open(p,'w').write(s)
h=open('src/page.html').read()
h=re.sub(r'<button id="horn".*?</button>','',h)
h=re.sub(r'#horn[^\n]*\n','',h)
open('src/page.html','w').write(h)
