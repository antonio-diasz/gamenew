# mais bichos e frutas (cachorro, leao, elefante, macaco, laranja, uva, pera, melancia): python3 arte-fonte/make4.py
import sys
exec(open('arte-fonte/make3.py').read().split("\nOBJ=")[0])
def cachorro():
    b=mat('E0B070'); c=mat('FFF0DA'); d=mat('8A5330')
    corpo(b,c,c); ball((0,-.05,2.3),(1.1,.9,.92),b)
    for s in (-1,1): ball((s*1.08,-.05,2.28),(.3,.24,.7),d,(0,-s*.35,0))
    rosto(); focinho(c,mat('2A1A12')); ball((0,-1.08,1.75),(.14,.07,.17),mat('F4707C',.4,.1))
def leao():
    b=mat('F6B93B'); c=mat('FFEBC2'); j=mat('C8661C')
    corpo(b,c,c)
    for i in range(16):
        a=i*math.tau/16; ball((1.15*math.cos(a),.22,2.35+1.08*math.sin(a)),.42,j)
    ball((0,-.05,2.3),(1.08,.9,.92),b)
    for s in (-1,1):
        ball((s*.8,-.2,3.1),(.27,.18,.27),b); ball((s*.8,-.35,3.1),(.14,.08,.14),c)
    rosto(); focinho(c,mat('7A3A22'))
    tube([(.85,.3,.5),(1.6,.1,.65),(1.65,0,1.35)],.11,b); ball((1.65,0,1.45),.26,j)
def elefante():
    b=mat('9DB4D6'); c=mat('F7A8B0'); w=mat('EEF2FA')
    corpo(b,w,mat('C4D4EC')); ball((0,-.05,2.35),(1.08,.9,.95),b)
    for s in (-1,1):
        ball((s*1.42,.1,2.45),(.78,.16,.9),b); ball((s*1.46,-.03,2.45),(.52,.08,.62),c)
    both(lambda s: eye(s*.46,-.82,2.55,.2)); both(lambda s: cheek(s*.8,-.68,2.12))
    tube([(0,-.8,2.2),(0,-1.18,1.7),(.08,-1.3,1.2),(.45,-1.32,1.05),(.62,-1.28,1.3)],.22,b,[1.25,1,.85,.75,.7])
def macaco():
    b=mat('8A5A36'); c=mat('F2CFA4')
    corpo(b,c,c); ball((0,-.05,2.3),(1.08,.9,.95),b)
    for s in (-1,1):
        ball((s*1.15,0,2.4),(.4,.2,.42),b); ball((s*1.17,-.16,2.4),(.24,.09,.26),c)
        ball((s*.34,-.68,2.48),(.5,.3,.5),c)
    ball((0,-.68,2.02),(.68,.34,.48),c)
    both(lambda s: eye(s*.36,-.96,2.5,.19)); both(lambda s: cheek(s*.76,-.86,2.1))
    ball((0,-1.03,2.17),(.12,.07,.07),mat('4A2A18')); smile(-1.03,1.95,.24,.12)
    tube([(.85,.35,.5),(1.6,.15,.55),(1.85,0,1.25),(1.45,0,1.55),(1.25,0,1.2)],.13,b)
def folha(x,z,a): ball((x,0,z),(.44,.13,.21),mat('5DB537',.6),(0,-a,0))
def cabo(z): tube([(0,0,z),(.06,0,z+.3),(.22,0,z+.48)],.08,mat('7A4A22'))
def laranja():
    ball((0,0,0),(1.18,1.05,1.1),mat('FF8A1E',.5,.9)); cabo(1.0); folha(.52,1.22,.3)
def pera():
    c=mat('A6D62E',.4,.15,coat=.3); fuse([ball((0,0,-.25),(1.06,.94,.95),c),ball((0,0,.75),(.6,.56,.74),c)],.05,10); cabo(1.35); folha(-.42,1.62,-.4)
def uva():
    c=mat('8B3FC4',.3,.05,coat=.6)
    for i,(x,z) in enumerate(((-.75,.6),(0,.68),(.75,.6),(-.4,0),(.4,0),(0,-.62),(-.72,.02),(.72,.02),(-.36,-.6),(.36,-.6),(0,-1.18))): ball((x,-.25 if i in (3,4,5) else .1,z),.47,c)
    cabo(1.0); folha(-.45,1.22,-.3)
def melancia():
    def fatia(r,d,m,y=0):
        pts=[(0,1.0)]+[(r*math.sin(a),1.0-r*math.cos(a)) for a in [(-.92+1.84*i/24) for i in range(25)]]
        return prisma(pts,d,m,.07,y)
    fatia(2.35,.28,mat('2F9E44',.5,.3)); fatia(2.14,.31,mat('E8F5C8',.6,.3)); fatia(1.93,.34,mat('F0405A',.55,.5))
    for x,z in ((-.62,.0),(0,.18),(.62,.0),(-.3,-.46),(.32,-.46)): ball((x,-.36,z),(.085,.05,.13),mat('2A1A12',.3,0),(0,x*.5,0))
exec('def prisma'+open('arte-fonte/make2.py').read().split('def prisma')[1].split('def florzinha')[0])
OBJ=dict(cachorro=cachorro,leao=leao,elefante=elefante,macaco=macaco,laranja=laranja,uva=uva,pera=pera,melancia=melancia)
VIEW={n:(0,8) for n in OBJ}
from PIL import Image,ImageEnhance
for n in (sys.argv[1:] or OBJ):
    render(n); f=OUT+n+'.png'; im=Image.open(f).convert('RGBA'); a=im.getchannel('A')
    rgb=ImageEnhance.Color(ImageEnhance.Contrast(im.convert('RGB')).enhance(1.08)).enhance(1.1); rgb.putalpha(a); rgb.thumbnail((400,400)); rgb.save(f)
s=Image.new('RGB',(1640,820),'#f3e4c8')
for i,n in enumerate(OBJ):
    im=Image.open('art/'+n+'.png').convert('RGBA'); s.paste(im,(i%4*410+5,i//4*410+5),im)
s.save('/tmp/asr/novos.png')
