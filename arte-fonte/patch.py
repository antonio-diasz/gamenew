import sys,re
G='game.js'; src=open(G).read()
def between(a,b):  # trecho de uma linha que comeca em a
    i=src.index(a); j=src.index(b,i)+len(b); return src[i:j]
P=[]
def rep(tag,old,new): P.append((tag,old,new))
def line(prefix): return between(prefix,'\n')[:-1]
rep('estrela',line('function star('),"function star(x,y,r,c){spr('estrela',x,y,r*2.1);}")
rep('bolha',line('function bubble('),"function bubble(x,y,r){spr('bolha',x,y,r*2.15);}")
a=src.index('function balloon('); b=src.index('/* ---- estado',a)
rep('balao',src[a:b],"""function balloon(x,y,c,s=1){g.strokeStyle='#8a7560';g.lineWidth=5*s;g.beginPath();g.moveTo(x,y+140*s);g.quadraticCurveTo(x+25*Math.sin(t*3+x),y+200*s,x,y+270*s);g.stroke();
 spr('balao_'+c,x,y,236*s);}
""")
rep('lama',between("oval(m.x,m.y,r,r*.82,clay(","'#5d3a22');"),"spr('lama',m.x,m.y,r*2.6,1,1,(m.x%7)-3);")
rep('gota',"oval(d.x,d.y,9,20,'#64b5f6');","spr('bolha',d.x,d.y,34);")
rep('ferramenta',"else spr(['sponge','','shower','toothbrush'][st],540,330,170);","else spr(['sponge','','shower','toothbrush'][st],540,330,[190,0,120,200][st]);")
rep('ferramenta na mao',"spr(['sponge','','shower','toothbrush'][st],x,y,290);","spr(['sponge','','shower','toothbrush'][st],x,y,[300,0,220,360][st]);")
rep('bacia',line(" oval(540,1270,400,120,") if False else "oval(540,1270,400,120,clay(540,1270,400,'#b3e5fc','#4fa3d1'));","spr('bacia',540,1245,820);")
rep('espuma',"oval(m.x,m.y,70,55,'#fff');oval(m.x+45,m.y-30,35,32,'#fff');oval(m.x-45,m.y+20,32,30,'#e1f5fe');","spr('espuma',m.x,m.y,170);")
rep('banana',"spr('banana',x,y,230*s,1,1,rot);","spr('banana',x,y,260*s,1,1,rot-.3);")
rep('triangulo play',"g.fillStyle='#43a047';g.beginPath();g.moveTo(480,1390);g.lineTo(660,1500);g.lineTo(480,1610);g.fill();","spr('play',565,1500,200*q);")
a=src.index('function nope('); b=src.index("if(BICHOS.includes(k))",a)
rep('balao de fala',src[a:b],"function nope(x,y,k){spr('fala',x,y+40,320);\n ")
a=src.index("g.fillStyle='#ffd7b0';"); b=src.index('g.restore();}}',a)
rep('maozinha',src[a:b+len('g.restore();}}')],"spr('mao',x+10,y+75,190,1,1,-.45);}}")
rep('icone banho',"else if(id==='banho'){oval(x,y+10,125,105,'#64b5f6');bubble(x-35,y+15,58);bubble(x+45,y-25,45);bubble(x+40,y+55,30);}",
    "else if(id==='banho'){spr('sponge',x-25,y+30,170);bubble(x+55,y-35,48);bubble(x+68,y+45,30);}")
a=src.index('function car('); b=src.index('let carPos',a)
rep('carrinho',src[a:b],"""function car(x,y,dir){g.save();g.translate(x,y);g.scale(dir,1);shadow(0,82,130);
 const i=img.caca_idle;if(i.width)g.drawImage(i,0,0,i.width,i.height*.58,-95,-125,160,160*i.height*.58/i.width);
 spr('carro',0,20,300);g.restore();}
""")
a=src.index(" g.strokeStyle='#e6c38f';g.lineWidth=90"); b=src.index(' for(const p of PHASES){const sug',a)
rep('estrada',src[a:b]," const R=[{x:640,y:2130},...[...PHASES].reverse().map(p=>({x:p.x,y:p.y+90}))];\n for(let i=1;i<R.length;i++){const A=R[i-1],B=R[i],n=Math.round(dist(A,B)/95);for(let j=0;j<n;j++){const k=j/n;spr('pedra',A.x+(B.x-A.x)*k,A.y+(B.y-A.y)*k,92,1,1,(j%3-1)*.25);}}\n")
rep('placa',"oval(p.x,p.y,r,r,sug?'#ffe082':'#fff8e7');oval(p.x,p.y,150,150,'#fff8e7');","if(sug)oval(p.x,p.y,r+14,r+14,'rgba(255,238,88,.8)');spr('placa',p.x,p.y,2*r);")
a=src.index("oval(HOME.x,HOME.y,95,95"); b=src.index("g.fillRect(107,188,26,36);",a)+len("g.fillRect(107,188,26,36);")
rep('casa',src[a:b],"spr('placa',HOME.x,HOME.y,210);spr('casa',HOME.x,HOME.y-4,140);")
rep('botao play',"oval(540,1500,220*q,220*q,'#fff8e7');","spr('placa',540,1500,450*q);")
for tag,old,new in P:
    assert src.count(old)==1,(tag,src.count(old))
out=src
for tag,old,new in P: out=out.replace(old,new)
bp=open('build.py').read()
bold=bp[bp.index("for n in ['vaca'"):bp.index('voice={')]
bnew="""for n in ['vaca','sapo','pato','porco','shower','toothbrush','banana','sponge','lama','balao_azul','balao_vermelho','balao_amarelo','bolha','carro','casa','estrela','placa','fala','pedra','mao','bacia','espuma','play']:
    im=Image.open(f'godot/piquenique/art4/{n}.png').convert('RGBA'); im=im.crop(im.getbbox()); b=io.BytesIO(); im.save(b,'WEBP',quality=90)
    art[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
"""
cm=bp[bp.index('<!-- Vaca'):bp.index('-->\n<canvas')+4]
with open('TRECHOS.txt','w') as f:
    for tag,old,new in P+[('build.py arte',bold,bnew),('build.py crédito antigo (apagar)',cm,'')]:
        f.write(f'===== {tag} =====\n--- OLD\n{old}\n--- NEW\n{new}\n')
open('game.test.js','w').write(out)
open('build.test.py','w').write(bp.replace(bold,bnew).replace(cm,'').replace("open('game.js')","open('art4_src/game.test.js')").replace("open('index.html','w')","open('art4_src/index.html','w')"))
print(len(P))
