# bonecos novos da loja (coelho, gato, urso, panda). Usa as pecas de make.py
import sys
exec(open('arte-fonte/make.py').read().split("\nfor n in (sys.argv")[0])
OUT='art/'
def corpo(m,pata,barriga):
    fuse([ball((0,.1,.95),(.95,.8,.95),m)]+[ball((s*.72,.05,.45),(.48,.55,.45),m) for s in (-1,1)])
    ball((0,-.56,.9),(.55,.22,.62),barriga)
    for s in (-1,1):
        tube([(s*.42,-.6,1.2),(s*.4,-.85,.35)],.21,m); ball((s*.4,-.9,.22),(.27,.3,.2),pata)
        ball((s*.96,-.35,.2),(.32,.36,.21),pata)
def rosto(x=.40,z=2.5,r=.22):
    both(lambda s: eye(s*x,-.8,z,r)); both(lambda s: cheek(s*.76,-.7,z-.4))
def focinho(c,nariz,z=2.02):
    ball((0,-.74,z),(.5,.34,.34),c); ball((0,-1.08,z+.12),(.15,.09,.1),nariz); smile(-1.07,z-.08,.2,.1)
def coelho():
    w=mat('F4EFE8'); p=mat('F7A8B0')
    corpo(w,w,mat('FFFFFF')); ball((0,-.05,2.3),(1.05,.88,.9),w)
    for s in (-1,1):
        ball((s*.45,0,3.55),(.3,.2,.85),w,(0,s*.17,0)); ball((s*.45,-.16,3.55),(.15,.08,.62),p,(0,s*.17,0))
    rosto(); focinho(mat('FFFFFF'),p)
    for s in (-1,1): box((s*.08,-1.06,1.8),(.07,.04,.11),mat('FFFFFF',.2,0),.03)
def gato():
    o=mat('F59A3C'); d=mat('D97A22'); c=mat('FFF0DA')
    corpo(o,c,c); ball((0,-.05,2.3),(1.12,.88,.88),o)
    for s in (-1,1):
        cyl((s*.7,0,3.1),.42,.7,o,(0,s*.45,0),.1,.03); cyl((s*.7,-.2,3.08),.22,.5,mat('F7A8B0'),(0,s*.45,0),.05,.02)
        for dz in (0,.17): tube([(s*.5,-.95,2.05+dz*.6),(s*1.3,-.75,2.0+dz*1.4)],.018,mat('5A3A28',.5,0))
    for k in (-1,0,1): tube([(k*.22,-.78,3.0),(k*.17,-.9,2.78)],.06,d)
    rosto(.42); focinho(c,mat('E8637A'))
    tube([(.85,.3,.5),(1.55,.1,.6),(1.6,0,1.35),(1.35,0,1.75)],.17,o)
def urso():
    b=mat('A9714A'); c=mat('EBCB9E')
    corpo(b,c,c); ball((0,-.05,2.3),(1.1,.9,.92),b)
    for s in (-1,1):
        ball((s*.85,0,3.05),(.38,.24,.38),b); ball((s*.85,-.18,3.05),(.21,.1,.21),c)
    rosto(); focinho(c,mat('3A2418'))
def panda():
    w=mat('F7F4EE'); k=mat('33302F')
    corpo(w,k,w)
    for s in (-1,1): tube([(s*.72,-.35,1.5),(s*.42,-.82,.5)],.25,k)
    ball((0,-.05,2.3),(1.12,.9,.92),w)
    for s in (-1,1):
        ball((s*.85,0,3.05),(.37,.24,.37),k); ball((s*.42,-.72,2.48),(.34,.2,.43),k,(0,-s*.45,0))
    both(lambda s: eye(s*.40,-.86,2.52,.19)); both(lambda s: cheek(s*.76,-.7,2.1)); focinho(mat('FFFFFF'),k)
OBJ=dict(coelho=coelho,gato=gato,urso=urso,panda=panda)
VIEW=dict(coelho=(0,8),gato=(0,8),urso=(0,8),panda=(0,8))
if __name__=='__main__':
    from PIL import Image,ImageEnhance
    for n in (sys.argv[1:] or OBJ):
        render(n); f=OUT+n+'.png'; im=Image.open(f).convert('RGBA'); a=im.getchannel('A')
        rgb=ImageEnhance.Color(ImageEnhance.Contrast(im.convert('RGB')).enhance(1.08)).enhance(1.1); rgb.putalpha(a); rgb.save(f)
