import sys
exec(open('arte-fonte/make2.py').read().split("\nif __name__")[0])
# chao em y crescente = longe. camera em perspectiva olhando do sul
def nuvem(x,y,z,s,c='FFFFFF'):
    w=mat(c,.9,.2); [ball((x+a*s,y,z+b*s),(r*s,r*s*.6,r*s*.8),w) for a,b,r in [(0,0,1),(-1,-.2,.7),(1.05,-.15,.75),(.4,.45,.7)]]
def arvore(x,y,s,c='4FA83A',t='8A5430',z=0):
    cyl((x,y,z+.8*s),.22*s,1.7*s,mat(t,.8,.8),(0,0,0),.05,.15*s); m=mat(c,.85,1.0)
    [ball((x+a*s,y-.1*s,z+b*s),r*s,m) for a,b,r in [(0,2.4,1.0),(-.7,1.95,.7),(.7,1.95,.72),(0,3.05,.62)]]
def chao(c,h=1.0): 
    o=box((0,20,-1),(60,40,1),mat(c,.95,h),.05); return o
def cerca(x0,x1,y,s=1):
    w=mat('FFF6E4',.7,.6); n=int((x1-x0)/(.9*s))
    for i in range(n+1): box((x0+i*.9*s,y,.55*s),(.13*s,.08*s,.6*s),w,.06)
    for z in (.4,.85): box(((x0+x1)/2,y+.05,z*s),((x1-x0)/2,.05,.08*s),w,.04)
def tufo(x,y,c='5CB83A',s=1):
    [tube([(x+k*.1*s,y,0),(x+k*.2*s,y-.05,.45*s)],.05*s,mat(c,.8,.4),[1,.4]) for k in (-1,0,1)]
def flo(x,y,c,s=.28): 
    tube([(x,y,0),(x,y,.35)],.03,mat('5CB83A')); florzinha(x,y-.05,.45,s,c)
def fazenda():
    chao('9ED36A'); 
    for x,y,r,c in [(-9,30,9,'86C65A'),(8,34,11,'78BC52'),(0,40,10,'94CE66')]: ball((x,y,-1.5),(r,5,r*.55),mat(c,.95,.8))
    red=mat('D9473C',.7,.7); w=mat('FFF6E4',.7,.4); roof=mat('8C4A3A',.6,.6)
    X,Y=3.4,17; box((X,Y,1.6),(2.1,1.5,1.7),red,.12); prisma([(X-2.15,3.2),(X-1.4,4.7),(X,5.5),(X+1.4,4.7),(X+2.15,3.2)],1.5,red,.08,Y)
    for a,b in [((X-2.35,3.1),(X-1.5,4.85)),((X-1.5,4.85),(X,5.75)),((X,5.75),(X+1.5,4.85)),((X+1.5,4.85),(X+2.35,3.1))]:
        dx,dz=b[0]-a[0],b[1]-a[1]; box(((a[0]+b[0])/2,Y,(a[1]+b[1])/2),(math.hypot(dx,dz)/2+.08,1.75,.13),roof,.08,(0,-math.atan2(dz,dx),0))
    box((X,Y-1.52,1.2),(.95,.06,1.2),w,.04); box((X,Y-1.58,1.2),(.8,.06,1.05),mat('B83A30',.7,.6),.03)
    for k in (-1,1): box((X,Y-1.66,1.2),(1.25,.03,.07),w,.02,(0,k*.92,0))
    ball((X,Y-1.55,4.05),(.45,.08,.45),w); ball((X,Y-1.62,4.05),(.3,.06,.3),mat('6B3E22'))
    cerca(-8.5,.4,14.5,1.15); cerca(6.5,12,14.5,1.15)
    hay=mat('F0C95A',.95,1.0)
    for x,y,r in [(-4.2,17,.95),(-2.7,18,.85)]: cyl((x,y,r),r,1.3,hay,(math.pi/2,0,0),.15); torus((x,y-.66,r),r*.55,.05,mat('D3A93E'),(math.pi/2,0,0)); torus((x,y-.66,r),r*.25,.05,mat('D3A93E'),(math.pi/2,0,0))
    arvore(-7,20,1.35); arvore(9,22,1.5,'5DB544'); nuvem(-3,38,9.5,1.4); nuvem(5,42,13,1.4); ball((-6.5,45,13.5),1.8,mat('FFD94A',.5,0))
    for i in range(16): random.seed(i); s=random.choice((-1,1)); tufo(s*random.uniform(2.3,4),random.uniform(1,11),'7CBF4A')
    for x,y,c in [(-2.35,2.2,'FFFFFF'),(2.4,2.6,'FFD23F'),(-2.7,5,'FFD23F'),(2.9,5.5,'FFFFFF'),(-3.6,9,'FFFFFF')]: flo(x,y,c)
def lago():
    chao('8FCB66'); water=mat('63BFE8',.08,.25,coat=1)
    for x,y,r,c in [(-9,46,9,'6FB65A'),(7,50,12,'5FA850'),(0,55,10,'7FC468')]: ball((x,y,-1),(r,5,r*.6),mat(c,.95,.8))
    ball((0,28,.02),(12,10,.1),water)
    for i in range(30): random.seed(i+50); a=i*math.tau/30; ball((12*math.cos(a),28+10*math.sin(a),.05),(random.uniform(.5,.9),.6,random.uniform(.3,.45)),mat('C9BFA8' if i%2 else 'B4AA96',.8,.8))
    lp=mat('4FAE4A',.5,.3)
    for x,y,r in [(-3.2,22,.9),(2.8,23.5,1.0),(-.6,27,1.0),(4.3,28,.9),(-5,29,1.1)]: ball((x,y,.13),(r,r,.08),lp); 
    for x,y in [(-3,21.9),(4.4,27.9),(-.5,26.9)]:
        for k in range(8): a=k*math.tau/8; ball((x+math.cos(a)*.3,y+math.sin(a)*.3,.42),(.26,.12,.12),mat('FF9CC4',.5,.2),(0,-.6,a))
        ball((x,y,.5),(.17,.17,.14),mat('FFD23F'))
    for s in (-1,1):
        for k in range(6): x=s*(5.2+k*.35); y=18+k%3*.5; tube([(x,y,0),(x+s*.1,y,2.2+k%2*.6)],.05,mat('5DA53C')); cyl((x+s*.1,y,2.3+k%2*.6),.13,.6,mat('8A5430',.9,.6),(0,0,0),.05)
    arvore(-9,41,1.9,'4FA83A'); arvore(-5.5,43,1.6,'62B648'); arvore(9.5,42,2.0,'58AE40'); nuvem(5,55,13,2); nuvem(-6,60,17.5,1.8)
    for i in range(14): random.seed(i+9); s=random.choice((-1,1)); tufo(s*random.uniform(2.3,3.6),random.uniform(1,8),'6DB545')
    for x,y,c in [(-2.4,2.4,'FF9CC4'),(2.45,2.2,'FFFFFF'),(2.8,5.2,'FF9CC4'),(-2.8,5.5,'FFFFFF')]: flo(x,y,c)
def praia():
    chao('F3DCA4',.7); sea=mat('2FC0E6',.45,.6,coat=.2)
    box((0,45,.06),(60,24,.1),sea,.02); 
    for y,c in ((21,'EAF9FF'),(24.5,'8AD8EE')): tube([(-14,y,.12),(-7,y-.7,.12),(-2,y+.3,.12),(4,y-.6,.12),(9,y+.3,.12),(15,y-.3,.12)],.33 if y<22 else .12,mat(c,.4,.6))
    tr=mat('A86F42',.8,.8); lf=mat('45A84A',.6,.5)
    tube([(-5.6,17,0),(-5.2,17,2.4),(-4.2,17,5.6)],.32,tr,[1.2,.9,.7]); 
    for k in range(8): a=k*math.tau/8+.2; tube([(-4.2,17,5.7),(-4.2+math.cos(a)*1.5,17+math.sin(a)*1.2,6.3),(-4.2+math.cos(a)*2.7,17+math.sin(a)*2,5.1)],.3,lf,[.5,1.1,.2])
    for x,z in ((-4.5,5.35),(-3.9,5.3)): ball((x,16.6,z),.28,mat('7A4A28',.7,.5))
    X,Y=4.2,17; tube([(X,Y,0),(X-.3,Y,4)],.09,mat('FFFFFF'))
    for i in range(8):
        a0=i*math.tau/8; ball((X-.3+math.cos(a0)*1.05,Y+math.sin(a0)*1.05,3.75),(1.05,.62,.42),mat('E8433B' if i%2 else 'FFF6E4',.6,.3),(0,.32,a0))
    ball((X-.3,Y,4.15),.16,mat('FFD23F'))
    fuse([ball((1.2,14.8,.35),(.8,.6,.6),mat('E8C27A',.95,1)),ball((1.2,14.8,.0),(1.2,.9,.4),mat('E8C27A',.95,1))])
    ball((5.5,70,19),2.6,mat('FFD94A',.5,0)); nuvem(-6,60,13,2); nuvem(8,62,10,1.4)
    for i in range(26): random.seed(i+3); s=random.choice((-1,1)); ball((s*random.uniform(2.1,4.5),random.uniform(1,13),.0),random.uniform(.06,.16),mat(random.choice(['E4C587','D9B878','FFFFFF']),.8,.5))
    for x,y,c in [(-2.5,2.6,'FF8E7A'),(2.6,4.2,'FFB3A0'),(3.1,8,'FF8E7A')]:
        for k in range(-2,3): ball((x+k*.12,y,.12),(.11,.12,.3),mat(c,.5,.3),(0,k*.35,0))
def noite():
    chao('4E7F86',.8)
    for x,y,r,c in [(-9,34,9,'3B6680'),(8,38,12,'355C78'),(0,46,11,'2F5270')]: ball((x,y,-1.2),(r,5,r*.62),mat(c,.95,.8))
    ball((5.2,48,14.6),2.1,mat('FFF1B8',.6,.5)).data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0
    for m in (mat('FFF1B8',.6,.5),mat('FFE680',.6,.0)):
        p=m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=lin('FFE9A0'); p.inputs['Emission Strength'].default_value=.75
    for i in range(34): random.seed(i*7+1); ball((random.uniform(-13,13),52,random.uniform(8,20)),random.uniform(.08,.24),mat('FFE680',.6,.0))
    arvore(-7,20,1.5,'2F7A66','5A4238'); arvore(7.2,21,1.7,'2B7060','5A4238'); arvore(-3.8,25,1.1,'37866E','5A4238')
    X,Y=2.6,18; a=mat('F08A4A',.8,.6)
    n=nuvem(-5,50,14.5,1.5,'8FA6CF')
    cerca(-7,-1.5,16,1.0)
    for i in range(9): random.seed(i+31); s=random.choice((-1,1)); ball((s*random.uniform(1.8,3.6),random.uniform(3,14),random.uniform(.5,2)),.07,mat('FFE680',.6,.0))
    for i in range(14): random.seed(i+9); s=random.choice((-1,1)); tufo(s*random.uniform(2.3,3.6),random.uniform(1,10),'3F8A78')
    for x,y,c in [(-2.4,2.4,'BFA8FF'),(2.45,2.2,'FFFFFF'),(2.8,5.2,'BFA8FF'),(-2.8,5.5,'FFFFFF')]: flo(x,y,c)
CEU=dict(fazenda=('8FD3F5','DDF3FB'),lago=('86CDF2','D9F2EE'),praia=('7CCBF0','FFF0D0'),noite=('1E2A5E','56689E'))
def cena(n):
    reset(); s=bpy.context.scene; globals()[n](); s.cycles.samples=40
    s.render.film_transparent=True; s.view_settings.exposure=-.12 if n!='noite' else -.25
    w=s.world.node_tree.nodes['Background']; w.inputs[1].default_value=.6
    if n=='noite': w.inputs[0].default_value=(.45,.58,1,1); w.inputs[1].default_value=.6
    cam=bpy.data.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.angle=math.radians(52); c=link(bpy.data.objects.new('c',cam)); c.location=(0,-6.5,7.2); c.rotation_euler=(math.radians(74),0,0); s.camera=c
    L=bpy.data.lights.new('l','SUN'); L.energy=2.6 if n!='noite' else 1.1; L.angle=.35; L.color=(1,.95,.85) if n!='noite' else (.8,.88,1); o=link(bpy.data.objects.new('l',L)); o.rotation_euler=(math.radians(48),math.radians(-28),0)
    s.render.resolution_x=864; s.render.resolution_y=1536; s.render.filepath='/tmp/w_'+n+'.png'; bpy.ops.render.render(write_still=True)
    from PIL import Image
    import numpy as np
    im=Image.open('/tmp/w_'+n+'.png').convert('RGBA'); A,B=[np.array([int(h[i:i+2],16) for i in (0,2,4)],float) for h in CEU[n]]
    k=np.clip(np.linspace(0,2.2,im.height),0,1)[:,None,None]; sky=np.broadcast_to(A*(1-k)+B*k,(im.height,im.width,3)); q=np.asarray(im,float); al=q[...,3:]/255
    Image.fromarray((q[...,:3]*al+sky*(1-al)).clip(0,255).astype('uint8')).save(OUT+'bg_'+n+'.png'); print('OK',n,flush=True)
for n in (sys.argv[1:] or CEU): cena(n)
