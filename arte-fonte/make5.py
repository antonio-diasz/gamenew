# arte das brincadeiras novas (fases 11 a 50): python3 arte-fonte/make5.py [nomes]
import sys
src=open('arte-fonte/make4.py').read().split("\nOBJ=")[0]
TAM=dict(copa=1000,castelo=620,ilha=620,lua=620,barco=560,nenufar=420)
_abre=open
def open(f,*a,**k):  # o render() de make.py usa tamanho fixo; aqui cada arte tem o seu
    r=_abre(f,*a,**k)
    if str(f).endswith('/make.py'):
        import io; return io.StringIO(r.read().replace("R=200 if","R=TAM[name] if name in TAM else 200 if"))
    return r
exec(src)
m2=_abre('arte-fonte/make2.py').read(); exec('def torus'+m2.split('def torus')[1].split('def bow')[0])
exec('def estrela'+_abre('arte-fonte/make.py').read().split('def estrela')[1].split('\ndef ')[0])
random.seed(3)
def copa():
    a,b,c=mat('4FA83A',.85,1.0),mat('62B648',.85,1.0),mat('3F9430',.85,1.0)
    random.seed(4)
    for i in range(46):
        x=random.uniform(-7,7); z=random.uniform(.2,4); ball((x,z*.25,z+.25*math.cos(x)),random.uniform(1,1.5),random.choice((a,b)))
    for i in range(15): x=-7+i; ball((x,-.5,.15*math.sin(i*2.1)),random.uniform(.8,1.1),(a,c,b)[i%3])
def toca():
    m,d=mat('A9714A',.95,1.0),mat('8A5636',.95,1.0)
    ball((0,0,-.55),(2.5,2.0,.95),m); torus((0,0,.15),1.35,.42,d,(0,0,0),(1,.85,1)); ball((0,0,.3),(1.28,1.02,.14),mat('3A2116',1,.2))
    for i in range(9): a=random.uniform(0,math.tau); ball((2.2*math.cos(a),1.7*math.sin(a),-.5),random.uniform(.12,.25),d)
    g=mat('5CB83A',.8,.4)
    for x in (-1.9,1.9,-1.5,1.6):
        for k in (-1,0,1): tube([(x+k*.1,-1.3,-.6),(x+k*.28,-1.45,.05)],.07,g,[1,.3])
def terra():
    m,d=mat('8A5636',.95,1.0),mat('6E4128',.95,1.0); ball((0,0,0),(1.7,1.2,.55),m)
    for i in range(16): a=i*math.tau/16; ball((1.5*math.cos(a),1.05*math.sin(a),-.1),random.uniform(.18,.32),random.choice((m,d)))
    ball((0,-.2,.5),(.5,.34,.1),mat('4A2A18',1,.3))
def regador():
    b=mat('3F8FE8',.3,.15,coat=.5); y=mat('FFD23F',.35,.1,coat=.4)
    cyl((0,0,0),1.05,1.7,b,(0,0,0),.15); torus((0,0,.85),1.0,.12,y); torus((0,0,-.8),1.03,.1,y); ball((0,0,.72),(.9,.9,.06),mat('A9E4FF',.05,.1,coat=1))
    tube([(-.9,0,-.45),(-1.7,0,.25),(-2.35,0,1.05)],.2,b,[1.3,1,.9]); cyl((-2.5,0,1.2),.5,.35,y,(0,-.9,0),.08,.3)
    tube([(.1,0,.95),(.5,0,1.85),(1.5,0,1.5),(1.75,0,.3),(1.0,0,-.45)],.15,y)
def broto():
    g=mat('5CB83A',.6,.3); tube([(0,0,-1),(.05,0,0),(0,0,.5)],.13,g)
    for s in (-1,1): ball((s*.55,0,.75),(.62,.2,.3),mat('7ACB4A',.5,.3),(0,-s*.55,0))
def planta():
    a,b=mat('4FA83A',.8,.8),mat('67BF49',.8,.8); random.seed(6)
    tube([(0,0,-1.6),(0,0,0)],.16,mat('8A5430',.8,.8))
    for x,z,r in ((0,.3,1.05),(-.85,.05,.75),(.85,.05,.75),(-.5,.95,.75),(.55,.95,.75),(0,1.35,.65)): ball((x,0,z),(r,r*.7,r),random.choice((a,b)))
def _balde(c,f):
    m=mat(c,.3,.15,coat=.5); w=mat(f,.35,.1,coat=.4)
    cyl((0,0,0),.95,2.0,m,(0,0,0),.1,1.35); torus((0,0,1.0),1.34,.13,w); ball((0,0,.96),(1.24,1.24,.08),mat('8ED8F5',.05,.1,coat=1))
    return m,w
def balde():
    m,w=_balde('E8433B','FFF3D6'); tube([(-1.35,0,1.0),(-1.0,-.1,2.1),(0,-.15,2.5),(1.0,-.1,2.1),(1.35,0,1.0)],.09,w)
def copo():
    m=mat('E8433B',.35,.2,coat=.4); w=mat('FFF3D6',.5,.2); cyl((0,0,0),1.45,2.3,m,(0,0,0),.18,1.05); torus((0,0,-1.1),1.44,.15,w); torus((0,0,.35),1.22,.09,w); ball((0,0,1.2),(.24,.24,.2),mat('FFD23F',.3,.1,coat=.4))
def rede():
    b=mat('3F8FE8',.35,.1,coat=.4); torus((0,0,0),1.3,.13,b,(math.pi/2,0,0)); w=mat('FFFFFF',.6,0)
    for k in range(-4,5):
        q=k*.28; h=math.sqrt(max(0,1.28**2-q*q))
        tube([(q,0,-h),(q,.5,0),(q,0,h)],.022,w); tube([(-h,0,q),(0,.5,q),(h,0,q)],.022,w)
    tube([(.9,0,.95),(2.5,0,2.7)],.15,mat('D9964A',.6,.5))
def nenufar(flor=False):
    pts=[(0,0)]+[(2*math.cos(a),2*math.sin(a)) for a in [-.95+(-.25+ (math.tau-.5)*i/40) for i in range(41)]]
    o=prisma(pts,.13,mat('4FAE4A',.5,.35),.1); o.rotation_euler=(-math.pi/2,0,0); o.scale=(1,1,1)
    for i in range(7): a=-.6+(i+.5)*math.tau/7.6; tube([(0,0,.14),(1.6*math.cos(a),1.6*math.sin(a),.14)],.03,mat('7CCB62',.5,.1))
def lotus():
    p=mat('FF9CC4',.5,.2)
    for n,r,z,e in ((8,.75,.1,.55),(6,.42,.3,1.0)):
        for k in range(n): a=k*math.tau/n; ball((r*math.cos(a),r*math.sin(a),z+.2),(.5,.26,.14),p,(0,-e,a))
    ball((0,0,.45),(.3,.3,.25),mat('FFD23F',.5,.3))
def ninho():
    random.seed(2); cs=[mat(c,.9,.5) for c in ('C99A52','B07F3C','DDB36A')]; ball((0,0,-.3),(1.9,1.5,.4),cs[1])
    for i in range(80):
        a=random.uniform(0,math.tau); R=random.uniform(1.5,1.95); z=random.uniform(-.35,.45); d=random.uniform(.5,.9)
        tube([(R*math.cos(a-d/2),.8*R*math.sin(a-d/2),z),(1.05*R*math.cos(a),.84*R*math.sin(a),z+random.uniform(-.1,.15)),(R*math.cos(a+d/2),.8*R*math.sin(a+d/2),z)],.07,random.choice(cs))
def casquinha():
    m=mat('E9AE5E',.7,.4); d=mat('C98A3E',.7,.3); cyl((0,0,0),.1,3.0,m,(0,0,0),.05,1.15); torus((0,0,1.5),1.12,.15,m)
    for s in (-1,1):
        for k in range(-3,4):
            P=[]
            for j in range(13):
                z=-1.3+j*2.7/12; r=.1+(z+1.5)/3*1.05; a=-math.pi/2+s*(z*.55)+k*.42
                P.append((r*math.cos(a)*1.02,r*math.sin(a)*1.02,z))
            tube(P,.03,d)
def gelado(c,k):
    def f():
        m=mat(c,.55,1.0); random.seed(k); ball((0,0,.15),(1.3,1.15,1.1),m)
        for i in range(13): a=i*math.tau/13; ball((1.15*math.cos(a),1.0*math.sin(a),-.55+random.uniform(-.1,.06)),random.uniform(.27,.4),m)
    return f
def barco():
    r=mat('E8433B',.35,.2,coat=.3); w=mat('FFF6E4',.5,.3); t=mat('B9783E',.7,.6)
    o=prisma([(-2.6,.55),(2.6,.55),(2.0,-.75),(-1.8,-.75)],.85,r,.3); prisma([(-2.75,.75),(2.75,.75),(2.6,.42),(-2.6,.42)],.95,w,.12)
    tube([(-.9,.3,.5),(-.9,.3,4.6)],.11,t); prisma([(-.72,1.15),(-.72,4.4),(.1,3.6),(.55,2.4),(.6,1.15)],.07,mat('FFD23F',.7,.3),.06,.25); prisma([(-1.08,1.3),(-1.08,4.0),(-2.2,1.3)],.07,w,.06,.25)
    ball((-.9,.3,4.65),.17,r)
def ilha():
    s=mat('F0D08E',.95,.9); ball((0,0,0),(3.2,2.3,.7),s); ball((0,-.1,-.25),(3.7,2.7,.35),mat('F8E4B4',.9,.5)); ball((0,-.1,-.4),(4.0,3.0,.25),mat('C9F2FA',.3,.2))
    tr=mat('A86F42',.8,.8); lf=mat('45A84A',.6,.5); tube([(-1.9,.6,.3),(-1.8,.6,2.0),(-1.2,.6,3.9)],.25,tr,[1.2,.9,.7])
    for k in range(8): a=k*math.tau/8+.2; tube([(-1.2,.6,3.95),(-1.2+math.cos(a)*1.1,.6+math.sin(a)*.9,4.4),(-1.2+math.cos(a)*1.9,.6+math.sin(a)*1.4,3.6)],.24,lf,[.5,1.1,.2])
    for x in (-1.4,-.98): ball((x,.3,3.7),.2,mat('7A4A28',.7,.5))
SAND='E9BE72'
def torre():
    m=mat(SAND,.95,1.0); cyl((0,0,0),1.15,2.2,m,(0,0,0),.1,.95); cyl((0,0,1.2),1.15,.35,m,(0,0,0),.08)
    for k in range(6): a=k*math.tau/6+.3; box((.9*math.cos(a),.9*math.sin(a),1.5),(.24,.24,.24),m,.08,(0,0,a))
    for s in (0,): box((s,-1.02,.1),(.2,.12,.38),mat('8A5A30',.95,.5),.1)
def castelo():
    m=mat(SAND,.95,1.0); box((0,0,0),(2.9,.9,1.15),m,.15)
    for i in range(7): box((-2.5+i*.83,-.1,1.3),(.27,.7,.25),m,.08)
    k=mat('8A5A30',.95,.5); cyl((0,-.9,-.1),.62,.14,k,(math.pi/2,0,0),.03); box((0,-.9,-.65),(.62,.08,.55),k,.03)
    for s in (-1,1): cyl((s*1.75,-.9,.1),.3,.14,k,(math.pi/2,0,0),.03)
    random.seed(1)
    for i in range(22): ball((random.uniform(-3.1,3.1),random.uniform(-1.3,-.8),-1.15),random.uniform(.15,.4),m)
def pazinha():
    b=mat('3F8FE8',.3,.1,coat=.5); y=mat('FFD23F',.35,.1,coat=.4); prisma([(-.75,.3),(.75,.3),(.75,-.9),(.35,-1.5),(-.35,-1.5),(-.75,-.9)],.13,b,.14)
    tube([(0,0,.2),(0,0,2.0)],.17,y); tube([(-.5,0,2.2),(0,0,1.95),(.5,0,2.2),(.35,0,2.7),(-.35,0,2.7),(-.5,0,2.2)],.14,y)
def lanterna():
    r=mat('E8433B',.3,.1,coat=.5); g_=mat('5A6475',.4,.1); cyl((0,0,-.8),.5,2.3,r,(0,0,0),.12); cyl((0,0,.75),.52,.8,g_,(0,0,0),.08,.95); torus((0,0,1.15),.93,.12,r); ball((0,0,1.14),(.85,.85,.2),mat('FFF3B0',.1,0,coat=1)); ball((0,-.5,-.3),(.17,.1,.22),mat('FFD23F',.4,.1))
def vagalume():
    k=mat('5A4338',.6,.4); ball((0,0,.55),(.72,.65,.65),k); ball((0,.1,-.5),(.78,.7,.95),mat('FFE45C',.35,.1,coat=.3))
    for z in (-.25,-.7): torus((0,.1,z),.74 if z>-.5 else .7,.05,mat('F2B92E',.5,.1),(0,0,0),(1,.9,1))
    for s in (-1,1): ball((s*.95,.35,.1),(.62,.1,.95),mat('DDF2FF',.15,0,coat=1),(0,s*.55,0)); tube([(s*.25,0,1.1),(s*.5,-.1,1.6)],.05,k); ball((s*.5,-.1,1.65),.11,mat('FFD23F',.4,0))
    both(lambda s: eye(s*.3,-.5,.68,.2)); both(lambda s: cheek(s*.5,-.48,.38)); smile(-.66,.36,.13,.07)
def abelha():
    am,k=mat('FFC928',.5,.4,coat=.2),mat('4A342B',.6,.4)
    ball((0,.15,-.55),(1.0,.9,1.0),am)
    for z,r in ((-.3,.97),(-.85,.94)): torus((0,.15,z),r-.06,.15,k,(0,0,0),(1,.9,1))
    ball((0,.15,-1.55),(.14,.14,.2),k); ball((0,-.1,.75),(1.02,.88,.9),am)
    for s in (-1,1):
        ball((s*1.35,.45,.05),(.85,.14,.6),mat('DDF2FF',.2,.1,coat=1),(0,s*-.5,0)); ball((s*1.15,.4,-.65),(.55,.12,.4),mat('C6E8FA',.2,.1,coat=1),(0,s*.45,0))
        tube([(s*.35,0,1.5),(s*.5,-.1,1.95),(s*.72,-.15,2.1)],.07,k); ball((s*.72,-.15,2.12),.17,k)
        ball((s*.72,-.6,-.3),(.24,.24,.24),am); ball((s*.42,-.5,-1.4),(.25,.3,.2),k)
    both(lambda s: eye(s*.38,-.72,.9,.27)); both(lambda s: cheek(s*.68,-.72,.5)); smile(-.93,.55,.2,.12)
def lua():
    n=40; V=[]; F=[]; d=.55
    for i in range(n+1):  # tira de quatro pontos por passo: meia-lua deitada
        x=-math.cos(math.pi*i/n); q=math.sin(math.pi*i/n); ze,zd=.5*abs(x)**3-2.9*q,.5*abs(x)**3-1.25*q
        V+=[(3*x,-d,ze),(3*x,d,ze),(3*x,d,zd+.03),(3*x,-d,zd+.03)]
    for i in range(n):
        for k in range(4): F.append((i*4+k,i*4+(k+1)%4,i*4+4+(k+1)%4,i*4+4+k))
    F+=[(3,2,1,0),(n*4,n*4+1,n*4+2,n*4+3)]
    me=bpy.data.meshes.new('l'); me.from_pydata(V,[],F); me.update(); o=link(bpy.data.objects.new('l',me)); me.materials.append(mat('FFE08A',.6,.5))
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    b=o.modifiers.new('b','BEVEL'); b.width=.16; b.segments=6; b.limit_method='ANGLE'
    for p in me.polygons: p.use_smooth=True
    for x,z,r in ((-1.2,-1.9,.3),(.6,-2.2,.38),(1.7,-1.4,.24)): ball((x,-.55,z),(r,.06,r),mat('F2C964',.7,.3))
OBJ=dict(copa=copa,toca=toca,terra=terra,regador=regador,broto=broto,planta=planta,balde=balde,copo=copo,rede=rede,nenufar=nenufar,lotus=lotus,ninho=ninho,casquinha=casquinha,gelado_rosa=gelado('FF8FB0',1),gelado_amarelo=gelado('FFD84F',2),gelado_azul=gelado('7CC8F2',3),barco=barco,ilha=ilha,torre=torre,castelo=castelo,pazinha=pazinha,lanterna=lanterna,vagalume=vagalume,abelha=abelha,lua=lua)
VIEW=dict(copa=(0,0),toca=(0,34),terra=(0,24),regador=(0,14),broto=(0,4),planta=(0,4),balde=(0,18),copo=(0,10),rede=(0,0),nenufar=(0,46),lotus=(0,24),ninho=(0,38),casquinha=(0,6),gelado_rosa=(0,4),gelado_amarelo=(0,4),gelado_azul=(0,4),barco=(0,8),ilha=(0,20),torre=(0,14),castelo=(0,10),pazinha=(8,0),lanterna=(0,24),vagalume=(0,6),abelha=(0,4),lua=(0,0))
# amigos a dormir: o mesmo desenho, de olhos fechados
_eye=eye
def dorme(f):
    def g_():
        global eye
        def fecha(x,y,z,r): tube([(x-r*.95,y-r*.55,z+.02),(x,y-r*.8,z-r*.5),(x+r*.95,y-r*.55,z+.02)],.04,mat('3A2418',.5,0))
        globals()['eye']=fecha; f(); globals()['eye']=_eye
    return g_
for n in ('urso','coelho','elefante','gato'): OBJ[n+'_dorme']=dorme(globals()[n]); VIEW[n+'_dorme']=(0,8)
from PIL import Image,ImageEnhance
if __name__=='__main__':
    for n in (sys.argv[1:] or OBJ):
        render(n); f=OUT+n+'.png'; im=Image.open(f).convert('RGBA'); a=im.getchannel('A')
        rgb=ImageEnhance.Color(ImageEnhance.Contrast(im.convert('RGB')).enhance(1.08)).enhance(1.1); rgb.putalpha(a); rgb.save(f)
    # peixes de outras cores: a mesma arte, com a cor laranja rodada
    import numpy as np
    for n,dh in (('peixe_azul',.5),('peixe_rosa',-.14)):
        im=Image.open('art/peixe.png').convert('RGBA'); a=im.getchannel('A'); h=np.array(im.convert('RGB').convert('HSV')).astype(int)
        forte=h[...,1]>95; h[...,0]=np.where(forte,(h[...,0]+int(dh*255))%256,h[...,0]); o=Image.fromarray(h.astype('uint8'),'HSV').convert('RGB'); o.putalpha(a); o.save(f'art/{n}.png')
