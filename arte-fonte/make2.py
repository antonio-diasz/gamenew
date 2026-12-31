# arte da v24: acessorios da loja, carro, piquenique, amigos, itens novos e 4 mundos. Usa as pecas de make.py
import sys,os
exec(open('art4_src/make.py').read().split("\nfor n in (sys.argv")[0])
OUT='godot/piquenique/art5/'
def torus(loc,R,r,m,rot=(0,0,0),sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(location=loc,rotation=rot,major_radius=R,minor_radius=r,major_segments=72,minor_segments=18); o=bpy.context.object; o.scale=sc; return finish(o,m)
def prisma(pts,d,m,bev=.1,y=0):
    n=len(pts); V=[(x,y-d,z) for x,z in pts]+[(x,y+d,z) for x,z in pts]
    F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    me=bpy.data.meshes.new('p'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('p',me)); me.materials.append(m)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=6; b.limit_method='ANGLE'
    for p in me.polygons: p.use_smooth=True
    return o
def florzinha(x,y,z,r,h,miolo='FFD23F'):
    for k in range(5):
        a=k*math.tau/5+.3; ball((x+math.cos(a)*r*.62,y,z+math.sin(a)*r*.62),(r*.46,r*.2,r*.46),mat(h,.6,.2))
    ball((x,y-r*.18,z),(r*.33,r*.2,r*.33),mat(miolo,.5,.2))
def bow(h,h2,x=0,z=0,s=1):
    m=mat(h,.5,.3)
    for k in (-1,1):
        fuse([ball((x+k*.72*s,0,z+.18*s),(.5*s,.24*s,.34*s),m,(0,-k*.35,0)),ball((x+k*.72*s,0,z-.18*s),(.5*s,.24*s,.34*s),m,(0,k*.35,0)),ball((x+k*.32*s,0,z),(.32*s,.2*s,.2*s),m)],.03,5)
        for q,w in ((.55,.2),(.92,.2),(.75,-.16)): ball((x+k*q*s,-.24*s,z+w*s*.8),(.075*s,.04*s,.075*s),mat(h2,.5,.1))
    ball((x,-.1*s,z),(.24*s,.26*s,.27*s),mat(h,.4,.2,coat=.4))
def laco(): bow('FF5C8D','FFFFFF')
def gravata(): bow('E8433B','FFE27A')
def bone():
    b=mat('2F7BEA',.6,.4); y=mat('FFD23F',.5,.3)
    fuse([ball((0,.1,.15),(1.12,1.0,.95),b)]); box((0,.1,-.62),(1.5,1.3,.45),mat('2F7BEA',.6,.4),.1).hide_render=True
    o=ball((0,-.95,-.2),(.95,.85,.13),y,(.28,0,0)); torus((0,.1,-.1),1.08,.08,y,(0,0,0),(1,.92,1))
    ball((0,.1,1.1),(.14,.14,.09),y)
    for s in (-1,1): tube([(0,.1-.0,1.08),(s*.62,-.55,.72),(s*.82,-.72,.05)],.025,mat('2464C4',.6,.2))
def palha():
    p=mat('F2CF7A',.85,1.0); r=mat('E8433B',.6,.4)
    ball((0,0,0),(2.1,1.7,.16),p); cyl((0,0,.55),1.12,1.05,p,(0,0,0),.38,.98)
    torus((0,0,.28),1.1,.17,r,(0,0,0),(1.02,.92,1))
    for k in range(3): torus((0,0,.02),1.35+k*.27,.035,mat('D9AE52',.85,.6),(0,0,0),(1,.81,1))
    florzinha(.8,-.75,.35,.36,'FFFFFF')
def coroa():
    A=[(1.5*math.cos(a),-.05*1,.55*math.sin(a)*1.35) for a in [math.pi*(1-i/8) for i in range(9)]]
    tube(A,.12,mat('5CB83A',.7,.5))
    cs=['FF7FA8','FFFFFF','FFB03B','B98BFF','FF7FA8','FFFFFF','FFB03B']
    for i,c in enumerate(cs):
        a=math.pi*(1-(i+.5)/7); florzinha(1.5*math.cos(a),-.2,.74*math.sin(a),.42 if i!=3 else .48,c)
    for i in range(8):
        a=math.pi*(1-(i+.02)/7); ball((1.55*math.cos(a),-.1,.8*math.sin(a)),(.2,.07,.12),mat('6CC232',.6,.3),(0,-a,0))
def arco(r,m,sag=.55,w=1.65): return tube([(-w,.5,.3),(-w*.72,-.3,-.12),(0,-.7,-sag),(w*.72,-.3,-.12),(w,.5,.3)],r,m)
def lenco(h='E8433B',p='FFFFFF'):
    m=mat(h,.75,.6); arco(.2,m)
    prisma([(-1.05,-.32),(-.5,-.52),(0,-.6),(.5,-.52),(1.05,-.32),(.06,-1.55),(-.06,-1.55)],.09,m,.08,-.72)
    for x,z in [(-.6,-.62),(0,-.85),(.6,-.62),(-.28,-1.08),(.28,-1.08),(0,-1.32)]: ball((x,-.83,z),(.08,.03,.08),mat(p,.7,.1))
def cachecol():
    m=mat('3FAE6A',.9,1.0); w=mat('FFF3D6',.9,1.0)
    arco(.33,m,.6,1.62)
    for x,z,a in [(-1.28,.0,.75),(-.62,-.36,.35),(.62,-.36,-.35),(1.28,.0,-.75)]: 
        cyl((x,-.33-.35*(1-abs(x)/1.6),z),.345,.2,w,(0,math.pi/2+a,0),.04)
    box((.45,-.98,-1.25),(.33,.13,.68),m,.12,(0,-.08,0)); box((.46,-1.0,-1.55),(.34,.14,.12),w,.05,(0,-.08,0)); box((.42,-1.0,-1.15),(.34,.14,.1),w,.05,(0,-.08,0))
    for k in range(5): tube([(.24+k*.13,-1,-1.9),(.24+k*.135,-1,-2.15)],.05,w)
    ball((.42,-.9,-.58),(.42,.28,.34),m)
def oculos():
    m=mat('FFB300',.25,.05,coat=1)
    for s in (-1,1): torus((s*1.0,0,0),.36,.07,m,(math.pi/2,0,0),(1,1.12,1)); tube([(s*1.36,.02,.06),(s*1.5,.35,.1)],.06,m)
    tube([(-.66,0,.1),(0,-.14,.26),(.66,0,.1)],.06,m)
def capa():
    main=mat('7A5BE0',.8,.6); band=mat('FFD23F',.7,.5); NX,NZ=80,60
    def P(i,j):
        u=i/NX*2-1; v=j/NZ; w=1.15+.95*(1-v)**.8
        return (u*w,.18*math.sin(u*11)*(1.1-v)+.1*abs(u),v*3.3-1.65+.06*math.cos(u*11)*(1-v)-.16*u*u*v)
    V=[P(i,j) for j in range(NZ+1) for i in range(NX+1)]; F=[(j*(NX+1)+i,j*(NX+1)+i+1,(j+1)*(NX+1)+i+1,(j+1)*(NX+1)+i) for j in range(NZ) for i in range(NX)]
    me=bpy.data.meshes.new('t'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('t',me)); me.materials.append(main); me.materials.append(band)
    for n,p in enumerate(me.polygons): p.use_smooth=True; p.material_index=1 if 3<=n//NX<8 else 0
    so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.12
    tube([P(i,0) for i in range(0,NX+1,5)],.08,main)
def capa_no():
    m=mat('7A5BE0',.8,.6); arco(.17,m); 
    for s in (-1,1): ball((s*.3,-.85,-.55),(.3,.16,.2),m,(0,s*.4,0)); tube([(s*.05,-.85,-.6),(s*.2,-.88,-1.05)],.08,m)
    ball((0,-.95,-.55),(.19,.17,.19),mat('FFD23F',.4,.2,coat=.5))
def carro_cor(body,fend):
    def f():
        global mat; old=mat
        mat=lambda h,*a,**k: old({'EC3B33':body,'FFD23F':fend}.get(h,h),*a,**k)
        try: carro()
        finally: mat=old
    return f
def bandeira():
    tube([(0,0,-1.6),(0,0,1.5)],.07,mat('FFF3D6',.5,.3)); ball((0,0,1.55),.14,mat('FFD23F',.4,.2,coat=.6))
    prisma([(.05,1.4),(1.9,.85),(.05,.25)],.07,mat('FF7A2F',.7,.5),.07); 
    ball((.62,-.09,.83),(.24,.05,.24),mat('FFFFFF',.6,.2))
def bola():
    cs=['E8433B','FFF6E4','2F7BEA','FFF6E4','FFC928','FFF6E4']; bpy.ops.mesh.primitive_uv_sphere_add(segments=72,ring_count=36,radius=1.3,rotation=(.7,.45,.2)); o=bpy.context.object
    for c in cs: o.data.materials.append(mat(c,.35,.2,coat=.6))
    for p in o.data.polygons: p.use_smooth=True; p.material_index=int(((math.atan2(p.center.y,p.center.x)+math.pi)/math.tau)*5.999)
    a=Vector((0,0,1.3)); a.rotate(o.rotation_euler); ball(tuple(a),(.2,.2,.1),mat('FFFFFF',.4,.1),(.7,.45,.2))
def toalha_azul():
    a=mat('3E86E8',.95,.8); b=mat('EAF4FF',.95,.8); c=mat('8DBBF5',.95,.8); N=48
    V=[((i/N*2-1)*2.4,(j/N*2-1)*1.7,.04*math.sin(i*.5)+.04*math.sin(j*.6)) for j in range(N+1) for i in range(N+1)]
    F=[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(N) for i in range(N)]
    me=bpy.data.meshes.new('t'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('t',me))
    for m in (a,b,c): me.materials.append(m)
    for n,p in enumerate(me.polygons): i,j=n%N//6,n//N//6; p.use_smooth=True; p.material_index=0 if i%2 and j%2 else 1 if not(i%2 or j%2) else 2
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.12
def pipa():
    cs=[('E8433B',[(0,1.5),(0,0),(-1.05,.25)]),('FFC928',[(0,1.5),(1.05,.25),(0,0)]),('2F7BEA',[(-1.05,.25),(0,0),(0,-1.5)]),('3FAE6A',[(0,0),(1.05,.25),(0,-1.5)])]
    for c,p in cs: prisma(p[::-1],.06,mat(c,.7,.4),.04)
    tube([(0,-.09,1.5),(0,-.09,-1.5)],.04,mat('FFF3D6')); tube([(-1.05,-.09,.25),(1.05,-.09,.25)],.04,mat('FFF3D6'))
    tube([(0,0,-1.5),(.35,0,-1.95),(-.15,0,-2.4),(.3,0,-2.9)],.035,mat('FFF3D6'))
    for x,z,c in [(.3,-1.95,'FF7FA8'),(-.1,-2.42,'FFC928'),(.3,-2.9,'3FAE6A')]:
        for s in (-1,1): ball((x+s*.17,-.05,z),(.17,.06,.12),mat(c,.6,.2),(0,s*.4,0))
def barraca():
    a=mat('FF8A3C',.8,.6); b=mat('FFF1D2',.8,.6); 
    prisma([(-1.9,0),(0,2.3),(1.9,0)],1.0,a,.16,.9)
    prisma([(-1.35,.02),(-.05,1.95),(-.62,.02)],.06,b,.05,-.2); prisma([(.62,.02),(.05,1.95),(1.35,.02)],.06,b,.05,-.2)
    prisma([(-.62,.02),(0,1.95),(.62,.02)],.05,mat('6B3E22',.9,.3),.03,-.14)
    for s in (-1,1): tube([(s*1.95,-.35,0),(s*.0,-.3,2.42)],.07,b)
    ball((0,-.25,2.5),.13,mat('E8433B',.4,.2)); 
    for x in (-1.9,1.9): ball((x,-.5,.02),(.2,.16,.1),mat('5CB83A',.8,.9))
def flor(): 
    tube([(0,0,-.5),(.06,0,-1.1),(0,0,-1.7)],.09,mat('5CB83A')); ball((.35,0,-1.15),(.34,.08,.15),mat('6CC232'),(0,-.5,0)); ball((-.3,0,-1.35),(.3,.08,.14),mat('6CC232'),(0,.5,0)); florzinha(0,-.05,.1,1.0,'FF6FA3')
def florcabeca(): florzinha(0,0,0,1.0,'FF6FA3')
def chapeu_pato():
    b=mat('2F7BEA',.6,.4); w=mat('FFF6E4',.6,.4); cyl((0,0,.75),1.0,2.0,b,(0,0,0),.06,.08)
    for z,r in ((.15,.82),(.8,.5)): torus((0,0,z),r,.1,w)
    ball((0,0,1.85),.27,mat('FFC928',.5,.4)); torus((0,0,-.2),1.0,.13,mat('FFC928',.5,.3))
def lenco_porco(): lenco('3FAE6A','FFF3D6')
def cadeado():
    y=mat('FFC21A',.35,.2,coat=.6); tube([(-.62,0,.2),(-.62,0,1.0),(0,0,1.65),(.62,0,1.0),(.62,0,.2)],.17,mat('D3DCE6',.25,.05,.6)); box((0,0,-.45),(1.05,.35,.82),y,.3)
    ball((0,-.36,-.3),(.21,.06,.21),mat('6B3E22',.5,0)); box((0,-.36,-.62),(.09,.05,.25),mat('6B3E22',.5,0),.04)
def lojinha():
    w=mat('E8A55A',.7,.8); d=mat('B97638',.7,.8)
    box((0,0,.55),(1.6,.55,.55),w,.12); box((0,-.1,1.14),(1.75,.72,.1),d,.07)
    for s in (-1,1): tube([(s*1.5,0,1.1),(s*1.5,0,2.75)],.1,d)
    cs=['E8433B','FFF6E4']
    for i in range(7):
        x=-1.65+i*.55; m=mat(cs[i%2],.7,.4); box((x,-.15,2.85),(.275,.95,.14),m,.08,(.5,0,0)); ball((x,-.98,2.38),(.27,.12,.27),m)
    ball((-.95,-.2,1.45),(.28,.25,.27),mat('2F7BEA',.6,.3)); ball((-.95,-.42,1.3),(.3,.26,.05),mat('FFD23F',.6,.3))
    bow('FF5C8D','FFFFFF',-.05,1.5,.42); 
    for k in (-1,1): torus((.85+k*.2,-.3,1.45),.15,.04,mat('FFB300',.3,.05),(math.pi/2,0,0))
    bpy.data.objects[0]; pts=[((.42 if i%2==0 else .2)*math.sin(i*math.pi/5),(.42 if i%2==0 else .2)*math.cos(i*math.pi/5)+.52) for i in range(10)]
    prisma(pts,.08,mat('FFC21A',.3,.2,coat=.6),.06,-.58)
def pote():
    m=mat('BFE6F5',.05,0,coat=1); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Alpha'].default_value=.38
    fuse([cyl((0,0,0),1.25,2.4,m,(0,0,0),.3)],.05,4); torus((0,0,1.25),1.12,.13,mat('EAF7FC',.1,0,coat=1)); torus((0,0,.98),1.2,.12,mat('E8433B',.6,.4)); 
def prato():
    w=mat('FFFFFF',.2,.05,coat=.8); cyl((0,0,0),1.7,.16,w,(0,0,0),.08); torus((0,0,.1),1.72,.12,mat('5AA9F0',.25,.05,coat=.8)); cyl((0,0,.1),1.15,.05,mat('F3F6FA',.25,.05),(0,0,0),.02)
def joaninha():
    r=mat('E8322B',.25,.1,coat=.9); k=mat('2C2624',.4,.1)
    ball((0,0,0),(1.2,.6,1.15),r); ball((0,-.05,1.05),(.66,.5,.5),k); tube([(0,-.6,.95),(0,-.68,0),(0,-.4,-1.05)],.05,k)
    for x,z in [(-.55,.45),(.55,.45),(-.6,-.25),(.6,-.25),(-.32,-.78),(.32,-.78)]: ball((x,-.5 if abs(x)<.5 else -.46,z),(.2,.1,.2),k)
    for s in (-1,1): ball((s*.3,-.46,1.15),.17,mat('FFFFFF',.2,0)); ball((s*.29,-.6,1.14),.085,mat('1A1210',.1,0,coat=1)); tube([(s*.25,0,1.45),(s*.42,0,1.8),(s*.6,0,1.9)],.05,k)
def concha():
    m=mat('FFB3A0',.5,.3); m2=mat('FF8E7A',.5,.3)
    for i in range(7):
        a=(i-3)*.33; tube([(0,0,-1.0),(math.sin(a)*1.0,-.18,-1+math.cos(a)*1.15),(math.sin(a)*1.35,0,-1+math.cos(a)*2.0)],.27,m if i%2 else m2,[.45,1,.95])
    ball((0,0,-1.05),(.42,.25,.25),m)
def peixe():
    o=mat('FF8A2B',.35,.2,coat=.5); w=mat('FFF3E0',.4,.2)
    ball((0,0,0),(1.35,.6,.95),o); 
    for z,a in ((.45,.6),(-.45,-.6)): ball((1.55,0,z),(.6,.16,.3),mat('FFB347',.5,.3),(0,-a,0))
    ball((.1,0,.95),(.6,.14,.35),mat('FFB347',.5,.3),(0,.25,0)); ball((-.05,-.6,-.2),(.3,.12,.2),mat('FFB347',.5,.3),(0,.5,0))
    torus((.35,0,0),.88,.1,w,(0,math.pi/2,0),(1,.62,1)); torus((-.35,0,0),.88,.09,w,(0,math.pi/2,0),(1,.62,1))
    eye(-.85,-.42,.22,.22); 
def borboleta():
    for s in (-1,1):
        ball((s*.85,.1,.55),(.85,.12,.72),mat('8E6BF0',.5,.3),(0,-s*.5,0)); ball((s*.68,.1,-.55),(.6,.12,.52),mat('FF8FB8',.5,.3),(0,s*.5,0)); ball((s*.95,-.02,.62),(.35,.08,.3),mat('FFD23F',.5,.2)); ball((s*.72,-.02,-.55),(.22,.08,.2),mat('FFF3D6',.5,.2))
        tube([(s*.08,0,.95),(s*.25,0,1.35),(s*.42,0,1.45)],.045,mat('4A342B'))
    tube([(0,-.08,-.85),(0,-.12,0),(0,-.08,.7)],.17,mat('6B4A3A',.6,.3)); ball((0,-.12,.85),.26,mat('6B4A3A',.6,.3)); 
    for s in (-1,1): ball((s*.1,-.35,.9),.06,mat('FFFFFF',.2,0))
def morango():
    r=mat('F0323C',.3,.2,coat=.6); o=ball((0,0,-.05),(1,1,1),r)
    for v in o.data.vertices:
        z=v.co.z; k=(z+1)/2; w=(.28+.78*min(1,k*1.25)**.8)*(1 if z<.55 else 1); v.co.x*=w; v.co.y*=w*.8; v.co.z=z*1.2 if z<0 else z*.95
    random.seed(4)
    for x,z in [(-.55,.4),(0,.45),(.55,.4),(-.3,.05),(.3,.05),(-.5,-.25),(0,-.3),(.5,-.25),(-.2,-.7),(.22,-.7)]: ball((x,-.84+.35*abs(x)+(.12 if z<-.2 else 0)+(.1 if z<-.6 else 0),z),(.05,.04,.08),mat('FFE27A',.4,0))
    for k in range(5): a=(k-2)*.62; ball((math.sin(a)*.5,-.15,.98-.12*abs(k-2)),(.38,.16,.15),mat('5CB83A',.6,.4),(0,a*.75,0))
    tube([(0,0,1.0),(.08,0,1.4)],.09,mat('5CB83A'))
OBJ=dict(laco=laco,gravata=gravata,bone=bone,palha=palha,coroa=coroa,lenco=lenco,cachecol=cachecol,oculos=oculos,capa=capa,capa_no=capa_no,carro_azul=carro_cor('2F7BEA','FFD23F'),carro_amarelo=carro_cor('FFC21A','E8433B'),
 bandeira=bandeira,bola=bola,toalha_azul=toalha_azul,pipa=pipa,barraca=barraca,flor=flor,florcabeca=florcabeca,chapeu_pato=chapeu_pato,lenco_porco=lenco_porco,cadeado=cadeado,lojinha=lojinha,pote=pote,prato=prato,
 joaninha=joaninha,concha=concha,peixe=peixe,borboleta=borboleta,morango=morango)
VIEW=dict(carro_azul=(8,12),carro_amarelo=(8,12),bone=(0,14),palha=(0,14),oculos=(0,0),coroa=(0,0),laco=(0,0),gravata=(0,0),lenco=(0,6),lenco_porco=(0,6),cachecol=(0,6),capa=(0,0),capa_no=(0,6),toalha_azul=(0,32),bandeira=(6,4),pipa=(-10,0),barraca=(10,8),lojinha=(12,10),prato=(0,38),pote=(0,8),cadeado=(8,4),chapeu_pato=(0,12),flor=(0,0),florcabeca=(0,0),concha=(0,0),joaninha=(0,0),borboleta=(0,0),peixe=(8,6),bola=(0,8),morango=(0,4))
if __name__=='__main__':
    from PIL import Image,ImageEnhance
    for n in (sys.argv[1:] or OBJ):
        render(n); f=OUT+n+'.png'; im=Image.open(f).convert('RGBA'); a=im.getchannel('A')
        rgb=ImageEnhance.Color(ImageEnhance.Contrast(im.convert('RGB')).enhance(1.08)).enhance(1.1) if n!='pote' else im.convert('RGB'); rgb.putalpha(a); rgb.save(f)
