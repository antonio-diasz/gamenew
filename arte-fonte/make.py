import bpy, sys, math, random
from mathutils import Vector, noise
OUT='godot/piquenique/art4/'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=16; s.cycles.use_denoising=True
    s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.view_settings.exposure=-.18 if 'toalha' in sys.argv else 0
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.75,.83,1,1); bg.inputs[1].default_value=.55
    M.clear()
def lin(h):
    f=lambda c: c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
M={}
def mat(h,rough=.55,bump=.35,metal=0,coat=0,patch=None,sss=0):
    key=(h,rough,bump,metal,coat,patch,sss)
    if key in M: return M[key]
    m=bpy.data.materials.new(h); m.use_nodes=True; nt=m.node_tree; n=nt.nodes; L=nt.links
    p=n['Principled BSDF']; p.inputs['Base Color'].default_value=lin(h); p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat
    p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Scale'].default_value=.08
    tc=n.new('ShaderNodeNewGeometry')
    if patch:
        no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.35; no.inputs['Detail'].default_value=1
        L.new(tc.outputs['Position'],no.inputs['Vector'])
        r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.54; e[0].color=lin(h); e[1].position=.56; e[1].color=lin(patch)
        L.new(no.outputs['Fac'],r.inputs['Fac']); L.new(r.outputs['Color'],p.inputs['Base Color'])
    a=n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=7; a.inputs['Detail'].default_value=3
    L.new(tc.outputs['Position'],a.inputs['Vector'])
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.07
    L.new(a.outputs['Fac'],b.inputs['Height']); L.new(b.outputs['Normal'],p.inputs['Normal'])
    M[key]=m; return m
def link(o): bpy.context.collection.objects.link(o); return o
def finish(o,m):
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    return o
def ball(loc,sc,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,location=loc,rotation=rot)
    o=bpy.context.object; o.scale=sc if isinstance(sc,tuple) else (sc,)*3
    return finish(o,m)
def cyl(loc,r,d,m,rot=(0,0,0),bev=.05,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=d,location=loc,rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=r,radius2=r2,depth=d,location=loc,rotation=rot)
    o=bpy.context.object; finish(o,m)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5
    return o
def box(loc,sc,m,bev=.2,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=2,location=loc,rotation=rot); o=bpy.context.object; o.scale=sc
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); finish(o,m)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=8; return o
def tube(pts,r,m,radii=None):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.use_fill_caps=True; c.resolution_u=24
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i,(bp,p) in enumerate(zip(s.bezier_points,pts)):
        bp.co=p; bp.handle_left_type=bp.handle_right_type='AUTO'
        if radii: bp.radius=radii[i]
    o=link(bpy.data.objects.new('t',c)); c.materials.append(m)
    if not radii:
        ball(pts[0],r,m); ball(pts[-1],r,m)
    return o
def fuse(objs,vox=.035,sm=6):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    bpy.ops.object.join(); o=bpy.context.object
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH'); s.iterations=sm; s.factor=.8
    return o
def eye(x,y,z,r):
    ball((x,y,z),r,mat('FFFFFF',.2,0))
    ball((x*.97,y-r*.62,z-r*.05),r*.62,mat('2A1A12',.08,0,coat=1,sss=0))
    w=mat('FFFFFF',.1,0); ball((x*.97+r*.2,y-r*1.19,z+r*.25),r*.17,w); ball((x*.97-r*.18,y-r*1.2,z-r*.24),r*.08,w)
def cheek(x,y,z): ball((x,y,z),(.17,.06,.11),mat('F4828C',.6,.2))
def smile(y,z,w,d,r=.035): tube([(-w,y+.05,z),(0,y-.03,z-d),(w,y+.05,z)],r,mat('5A2A22',.5,0))
def both(f):
    for s in (-1,1): f(s)
def vaca():
    white='FBF4EA'; cm=mat(white,patch='3A2C28'); pink=mat('F7A8B0'); hoof=mat('4A342B')
    fuse([ball((0,.1,.95),(.95,.8,.95),cm)]+[ball((s*.72,.05,.45),(.48,.55,.45),cm) for s in (-1,1)])
    for s in (-1,1):
        tube([(s*.35,-.55,1.15),(s*.38,-.82,.3)],.22,mat(white)); ball((s*.38,-.85,.2),(.27,.29,.2),hoof)
        ball((s*.95,-.35,.22),(.32,.34,.22),hoof)
        ball((s*1.08,.05,2.62),(.48,.16,.24),mat('3A2C28'),(0,s*-.35,0)); ball((s*1.12,-.07,2.62),(.3,.08,.14),pink,(0,s*-.35,0))
        tube([(s*.45,0,3.02),(s*.62,0,3.32),(s*.55,0,3.55)],.15,mat('EBCB8B'),[1,.8,.35])
    ball((0,-.05,2.35),(1.02,.85,.9),mat(white))
    ball((-.42,-.6,2.72),(.42,.3,.42),mat('3A2C28'))
    ball((0,-.72,1.98),(.72,.45,.46),pink)
    both(lambda s: ball((s*.27,-1.14,2.05),(.09,.06,.12),mat('8A4A52')))
    smile(-1.14,1.83,.25,.09)
    both(lambda s: eye(s*.37,-.76,2.58,.21)); both(lambda s: cheek(s*.76,-.68,2.22))
    tube([(.8,.6,.6),(1.55,.3,.55),(1.5,.2,1.3)],.07,mat(white)); ball((1.5,.2,1.4),(.15,.15,.22),mat('3A2C28'))
def sapo():
    g1=mat('6CC232'); g2=mat('D8EC8C'); d=mat('57A828')
    fuse([ball((0,.1,1.05),(1.15,.85,.95),g1),ball((0,-.05,1.85),(1.2,.82,.7),g1)]+[ball((s*.58,-.05,2.45),.48,g1) for s in (-1,1)],.035,8)
    ball((0,-.55,.9),(.72,.36,.66),g2)
    both(lambda s: eye(s*.58,-.42,2.55,.31))
    for s in (-1,1):
        fuse([ball((s*1.08,.05,.62),(.55,.6,.55),d,(0,s*.5,0))])
        tube([(s*.62,-.55,1.3),(s*.78,-.88,.35)],.17,g1)
        for k in (-1,0,1):
            ball((s*.8+k*.19,-1.02,.2),(.11,.24,.11),g1); ball((s*.8+k*.21,-1.2,.2),.12,g1)
            ball((s*1.42+k*.18,-.55,.16),(.11,.26,.1),d)
        cheek(s*.83,-.8,1.68); ball((s*.14,-.86,2.02),(.035,.03,.035),mat('2F6014'))
    smile(-.9,1.72,.55,.25,.045)
def pato():
    y=mat('FFD21F'); o=mat('FF8A1C',.45); y2=mat('F9BE10')
    fuse([ball((0,.1,.95),(1.05,.9,.82),y),ball((.75,.45,1.15),(.55,.45,.4),y,(0,-.7,0))])
    ball((0,-.1,2.15),.86,y)
    for s in (-1,1):
        ball((s*.98,-.05,1.05),(.25,.55,.48),y2,(0,s*-.45,0))
        tube([(s*.35,-.1,.45),(s*.38,-.3,.12)],.1,o)
        for k in (-1,0,1): ball((s*.45+k*.17,-.62,.1),(.11,.34,.09),o,(0,0,k*.35))
    fuse([ball((0,-1.0,2.02),(.46,.42,.17),o)],.025,3); ball((0,-.95,1.87),(.34,.32,.11),mat('E86E10'))
    both(lambda s: ball((s*.11,-1.27,2.15),(.035,.05,.025),mat('A04A08')))
    both(lambda s: eye(s*.32,-.77,2.38,.19)); both(lambda s: cheek(s*.6,-.69,2.05))
    for k in (-1,0,1): tube([(k*.05,-.1,2.95),(k*.2,-.15,3.2),(k*.36,-.2,3.25)],.07,y,[1,.8,.4])
def porco():
    p=mat('F9A9B4'); d=mat('E9818F'); h=mat('A85560')
    fuse([ball((0,.15,.95),(1.05,.85,.92),p)]+[ball((s*.7,.1,.5),(.45,.55,.45),p) for s in (-1,1)])
    for s in (-1,1):
        tube([(s*.4,-.55,1.0),(s*.42,-.82,.32)],.23,p); ball((s*.42,-.84,.2),(.26,.27,.18),h); ball((s*.98,-.4,.2),(.3,.32,.2),h)
        cyl((s*.72,.05,3.0),.42,.75,p,(.15,s*.55,0),.12,.04); cyl((s*.71,-.12,2.98),.25,.55,d,(.2,s*.55,0),.08,.03)
    ball((0,-.05,2.25),(1.1,.9,.92),p)
    cyl((0,-.95,2.08),.43,.34,d,(math.pi/2,0,0),.14)
    both(lambda s: ball((s*.17,-1.13,2.08),(.085,.05,.15),mat('8A3A48')))
    smile(-.88,1.62,.3,.12)
    both(lambda s: eye(s*.43,-.8,2.52,.21)); both(lambda s: cheek(s*.8,-.68,2.08))
    tube([(.9,.3,.9),(1.35,0,1.0),(1.45,0,1.3),(1.2,0,1.35),(1.22,0,1.1),(1.55,0,1.12),(1.7,0,1.4)],.075,d)
def banana():
    pts=[(-1.55,0,.9),(-1.05,0,.2),(0,0,-.15),(1.05,0,.15),(1.6,0,.85)]
    tube(pts,.56,mat('FFD426',.45,.2),[.3,.82,1,.82,.3])
    for k,z in ((-.2,-.02),(.2,.02)):
        tube([(-1.35,-.2,.6),(-.9,-.42,.17+z+k),(0,-.47,-.14+k),(.9,-.42,.13+k),(1.4,-.2,.6)],.018,mat('E9B514'))
    tube([(-1.5,0,.84),(-1.72,0,1.12),(-1.8,0,1.45)],.14,mat('A8B030'),[1.1,.9,.8]); ball((-1.8,0,1.47),(.13,.13,.07),mat('5A4018'))
    ball((1.62,0,.88),.13,mat('4A2C14'))
def sponge():
    b=box((0,0,.2),(1.45,.7,.75),mat('FFD83D',.8,1.0),.3)
    g=box((0,0,-.68),(1.45,.7,.22),mat('3FAE6A',.9,1.0),.16)
    random.seed(3)
    for i in range(46):
        x=random.uniform(-1.2,1.2); z=random.uniform(-.25,.72); r=random.uniform(.045,.12)
        ball((x,-.69,z),(r,.035,r*.85),mat('D9A416',.9,0))
    w=mat('F4FBFF',.15,0,coat=1,sss=.4)
    for x,y,z,r in [(-1.1,-.2,1.05,.34),(-.68,-.3,1.1,.24),(-.82,-.1,1.4,.2),(1.05,-.3,.98,.27),(1.35,-.1,.85,.18),(.75,-.4,1.02,.15),(1.55,-.6,-.2,.2),(-1.55,-.5,.1,.16)]:
        ball((x,y,z),r,w)
def shower():
    c=mat('C9D6E2',.22,.05,1,.5,sss=0); blue=mat('3FA9F5',.3,.1)
    tube([(1.5,0,2.9),(.9,0,3.15),(.25,0,2.85),(0,0,2.35)],.17,c)
    cyl((0,-.05,2.0),.35,.6,c,(0,0,0),.12,.25) if False else cyl((0,0,2.05),.62,.55,c,(-.35,0,0),.18,.3)
    cyl((0,-.1,1.72),1.02,.3,c,(-.35,0,0),.13)
    cyl((0,-.16,1.55),.88,.08,mat('5FB8F0',.35,.1),(-.35,0,0),.03)
    for i in range(-2,3):
        for j in range(3):
            x=i*.36+(j%2)*.1
            yb=-.16-(j-1)*.36; zb=1.5-(j-1)*.13
            if abs(x)<.8: ball((x,yb,zb),.06,mat('FFFFFF',.3,0))
    w=mat('55BDFF',.08,0,coat=1,sss=.3)
    random.seed(5)
    for i in range(-2,3):
        for j in range(3):
            x=i*.4*(1+j*.14)+random.uniform(-.06,.06); z=1.05-j*.48+random.uniform(-.12,.12)
            ball((x,-.55,z),(.1,.1,.14),w); cyl((x,-.55,z+.16),.085,.2,w,(0,0,0),0,.01)
def toothbrush():
    h=mat('2F9BEA',.3,.1,coat=.5); 
    ball((-2.1,0,0),.28,h); tube([(-2.1,0,0),(-1.0,0,.08),(0,0,-.02),(.55,0,.05)],.24,h,[1.15,1.2,.75,.65])
    box((1.25,0,.05),(.82,.3,.17),h,.15)
    tube([(-1.95,-.23,0),(-1.2,-.29,.07),(-.6,-.23,.03)],.07,mat('FFD43B',.4,.1))
    random.seed(1)
    for i in range(9):
        for j in (-1,0,1):
            x=.6+i*.16; tube([(x,j*.17,.2),(x,j*.19,.78)],.075,mat('FFFFFF' if i%3 else '8FE0C0',.45,.1))
    tube([(.65,-.1,.92),(1.05,-.14,1.08),(1.45,-.08,.94),(1.8,-.1,1.04),(1.95,-.08,1.28)],.17,mat('FFFFFF',.25,.1),[.7,1.1,1,.8,.15])
    tube([(.68,-.26,.93),(1.05,-.31,1.1),(1.45,-.25,.96),(1.8,-.25,1.06)],.05,mat('F0504A',.25,0))
def lama():
    m=mat('7A4724',.22,.8,coat=.6,sss=.05); random.seed(11)
    parts=[ball((0,0,0),(1.0,.3,.82),m)]
    for i in range(10):
        a=i*math.tau/10+random.uniform(-.2,.2); d=random.uniform(.8,1.1)
        parts.append(ball((math.cos(a)*d,0,math.sin(a)*d*.82),(random.uniform(.24,.42),.22,random.uniform(.24,.38)),m))
    fuse(parts,.03,10)
    for x,z,r in [(1.55,.55,.14),(-1.5,-.35,.17),(-1.15,1.0,.1),(1.2,-.95,.12),(.2,1.35,.09)]: ball((x,0,z),(r,r*.6,r),m)
    for x,z,r in [(-.35,.2,.22),(.4,-.25,.16),(.15,.35,.1)]: ball((x,-.24,z),(r,r*.6,r),m)
def balloon(h):
    def f():
        m=mat(h,.12,0,coat=1,sss=.1)
        o=ball((0,0,0),(1.15,1.15,1.38),m)
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        for v in o.data.vertices:
            k=(v.co.z/1.38+1)/2; s=.72+.28*min(1,k*1.7); v.co.x*=s; v.co.y*=s
        cyl((0,0,-1.47),.2,.2,m,(0,0,0),.06,.07)
        bpy.ops.mesh.primitive_torus_add(location=(0,0,-1.4),major_radius=.11,minor_radius=.05); finish(bpy.context.object,m)
    return f
def carro():
    red=mat('EC3B33',.35,.15,coat=.6); dark=mat('33363E',.6,.4); y=mat('FFD23F',.3,.1)
    box((0,0,.75),(1.85,.8,.46),red,.4)
    box((1.3,0,1.2),(.55,.72,.22),red,.2)
    box((-1.45,0,1.3),(.3,.72,.32),red,.22)
    tube([(.72,-.7,1.2),(.55,-.7,2.0)],.09,mat('D8E4EE',.2,0,1)); tube([(.72,.7,1.2),(.55,.7,2.0)],.09,mat('D8E4EE',.2,0,1)); tube([(.55,-.7,2.0),(.55,.7,2.0)],.09,mat('D8E4EE',.2,0,1))
    for x in (-1.15,1.15):
        for s in (-1,1):
            cyl((x,s*.85,.45),.55,.4,dark,(math.pi/2,0,0),.17); cyl((x,s*1.06,.45),.27,.08,y,(math.pi/2,0,0),.04); ball((x,s*1.11,.45),(.1,.06,.1),mat('FFFFFF',.3,0))
            tube([(x-.66,s*.8,.55),(x-.45,s*.8,1.02),(x,s*.8,1.14),(x+.45,s*.8,1.02),(x+.66,s*.8,.55)],.11,y)
    ball((1.86,-.45,.92),(.14,.2,.2),mat('FFF3A0',.15,0)); box((1.9,0,.5),(.14,.82,.12),y,.1); box((-1.9,0,.5),(.14,.82,.12),y,.1)
def casa():
    wall=mat('FFE9B8',.7,.6); roof=mat('E4533A',.55,.5); wood=mat('8A5430',.7,.8); glass=mat('8FD4F5',.12,0,coat=1)
    box((0,0,.95),(1.25,.9,.95),wall,.18)
    me=bpy.data.meshes.new('g'); me.from_pydata([(-1.2,-.88,1.85),(1.2,-.88,1.85),(0,-.88,2.9),(-1.2,.88,1.85),(1.2,.88,1.85),(0,.88,2.9)],[],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1)])
    finish(link(bpy.data.objects.new('g',me)),wall).data.polygons.foreach_set('use_smooth',[False]*5)
    for s in (-1,1):
        box((s*.75,0,2.4),(1.08,1.12,.16),roof,.13,(0,s*.72,0))
    box((.8,.2,2.75),(.22,.22,.45),wood,.08)
    box((-.45,-.92,.65),(.36,.07,.65),wood,.2); ball((-.22,-1.02,.65),.07,mat('FFD23F',.3,0,1))
    box((.6,-.92,1.05),(.36,.06,.36),mat('FFFFFF'),.08); box((.6,-.97,1.05),(.27,.04,.27),glass,.05)
    box((.6,-1.02,1.05),(.03,.02,.28),mat('FFFFFF'),.015); box((.6,-1.02,1.05),(.28,.02,.03),mat('FFFFFF'),.015)
    ball((0,-.9,2.25),(.27,.06,.27),mat('FFFFFF')); ball((0,-.95,2.25),(.18,.05,.18),glass)
    for x,z in [(-1.2,.12),(-.98,.08),(.4,.1),(.65,.14),(.95,.1),(1.2,.12)]: ball((x,-.98,z),(.2,.18,.18),mat('5CB83A',.8,.9))
def estrela():
    pts=[((1.6 if i%2==0 else .82)*math.sin(i*math.pi/5),(1.6 if i%2==0 else .82)*math.cos(i*math.pi/5)) for i in range(10)]
    V=[(x,-.3,z) for x,z in pts]+[(x,.3,z) for x,z in pts]
    F=[tuple(range(10)),tuple(range(19,9,-1))]+[(i,i+10,(i+1)%10+10,(i+1)%10) for i in range(10)]
    me=bpy.data.meshes.new('s'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('s',me)); me.materials.append(mat('FFC21A',.3,.3,coat=.6))
    b=o.modifiers.new('b','BEVEL'); b.width=.24; b.segments=8; b.limit_method='NONE' if False else 'ANGLE'
    for p in me.polygons: p.use_smooth=True
def placa():
    cyl((0,.1,0),1.6,.45,mat('E8A54B',.6,.8),(math.pi/2,0,0),.2)
    cyl((0,-.14,0),1.36,.2,mat('FFF3D6',.65,.5),(math.pi/2,0,0),.09)
def fala():
    m=mat('FFF8EA',.6,.4)
    a=box((0,0,.2),(1.5,.3,1.2),m,.6)
    bpy.context.view_layer.objects.active=a; bpy.ops.object.modifier_apply(modifier='b')
    b=cyl((-.9,0,-1.15),.02,1.0,m,(0,.5,0),0,.5); b.scale=(1,.55,1)
    fuse([a,b],.03,5)
def pedra():
    m=mat('E7C998',.8,1.0); fuse([ball((0,0,0),(1.3,.3,1.0),m),ball((.6,0,.2),(.8,.28,.8),m),ball((-.55,0,-.2),(.85,.27,.75),m)],.04,8)
def mao():
    s=mat('F2B98A',.55,.3)
    fuse([ball((0,0,0),(.75,.45,.8),s),tube([(-.28,0,.3),(-.3,0,1.75)],.27,s),ball((-.3,0,1.75),.27,s),ball((-.28,0,.3),.27,s)]+
         [ball((x,-.1,z),(.27,.36,.36),s) for x,z in [(.12,.6),(.48,.45),(.72,.18)]]+[ball((-.72,-.05,.1),(.25,.3,.55),s,(0,-.6,0))],.028,4)
    cyl((0,0,-.95),.6,.55,mat('F0504A',.7,.8),(0,0,0),.18)
def bacia():
    bl=mat('3F9FE0',.25,.15,coat=.5); water=mat('A9E4FF',.05,.1,coat=1)
    o=cyl((0,0,-.35),2.25,.8,bl,(0,0,0),.25,2.6)
    ball((0,0,.02),(2.4,2.4,.12),water)
    bpy.ops.mesh.primitive_torus_add(location=(0,0,.08),major_radius=2.58,minor_radius=.2,major_segments=96,minor_segments=24); finish(bpy.context.object,bl)
    w=mat('FFFFFF',.15,0,coat=1,sss=0); random.seed(8)
    for i in range(34):
        a=random.uniform(0,math.tau); ball((math.cos(a)*random.uniform(1.7,2.2),math.sin(a)*random.uniform(1.7,2.2),.14),random.uniform(.12,.3),w)
def espuma():
    w=mat('F6FCFF',.18,.05,coat=1,sss=0); random.seed(2); ball((0,0,0),.85,w)
    for i in range(20):
        a=random.uniform(0,math.tau); d=random.uniform(.5,1.1); ball((math.cos(a)*d*1.2,random.uniform(-.5,.2),math.sin(a)*d*.75),random.uniform(.24,.5),w)
def play():
    V=[(-.8,-.3,1.1),(1.2,-.3,0),(-.8,-.3,-1.1)]; V+=[(x,.3,z) for x,y,z in V]
    me=bpy.data.meshes.new('p'); me.from_pydata(V,[],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)]); o=link(bpy.data.objects.new('p',me)); me.materials.append(mat('4CBB45',.3,.3,coat=.6))
    b=o.modifiers.new('b','BEVEL'); b.width=.22; b.segments=8
    for p in me.polygons: p.use_smooth=True
def toalha():
    main=mat('FFD166',.95,1.0); stripe=mat('FFFFFF',.95,1.0); band=mat('F4777F',.95,1.0)
    NX,NZ=90,80
    def P(i,j):
        u=i/NX*2-1; v=j/NZ*2-1
        x=u*(1.82+.22*(1-v)/2)+.05*math.sin(v*3); z=v*1.7+.07*math.sin(u*3.5)*(1 if v<0 else .5)
        y=.45*math.sin(u*6.5+.6)*(.35+.65*(1-v)/2)+.05*math.sin(v*5+u*3)
        return (x,y,z)
    V=[P(i,j) for j in range(NZ+1) for i in range(NX+1)]
    F=[(j*(NX+1)+i,j*(NX+1)+i+1,(j+1)*(NX+1)+i+1,(j+1)*(NX+1)+i) for j in range(NZ) for i in range(NX)]
    me=bpy.data.meshes.new('t'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('t',me))
    for m in (main,stripe,band): me.materials.append(m)
    for n,p in enumerate(me.polygons):
        j=n//NX; p.use_smooth=True
        p.material_index=2 if 8<=j<18 or 62<=j<72 else 1 if 21<=j<25 or 55<=j<59 else 0
    so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.22; so.offset=0
    b=o.modifiers.new('b','BEVEL'); b.width=.08; b.segments=4; b.limit_method='ANGLE'
    for j in (0,NZ): tube([P(i,j) for i in range(0,NX+1,6)],.14,main)
    for i in (0,NX): tube([P(i,j) for j in range(0,NZ+1,5)],.13,main)
    for i in range(3,NX,6):
        x,y,z=P(i,0); tube([(x,y,z-.05),(x+.03,y-.03,z-.36)],.065,stripe)
OBJ=dict(toalha=toalha,bacia=bacia,espuma=espuma,play=play,vaca=vaca,sapo=sapo,pato=pato,porco=porco,banana=banana,sponge=sponge,shower=shower,toothbrush=toothbrush,lama=lama,
 balao_azul=balloon('1E7BE8'),balao_vermelho=balloon('E8262B'),balao_amarelo=balloon('FFC400'),carro=carro,casa=casa,estrela=estrela,placa=placa,fala=fala,pedra=pedra,mao=mao)
VIEW=dict(toalha=(10,8),bacia=(0,24),play=(8,6),carro=(8,12),casa=(14,14),banana=(0,8),toothbrush=(0,14),sponge=(14,18),shower=(0,4),lama=(0,0),placa=(0,0),fala=(0,0),pedra=(0,0),estrela=(8,6),mao=(0,6))
def render(name):
    reset(); OBJ[name]()
    s=bpy.context.scene; dg=bpy.context.evaluated_depsgraph_get()
    az,el=VIEW.get(name,(0,10)); az=math.radians(az); el=math.radians(el)
    d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)))
    q=d.to_track_quat('Z','Y'); right=q@Vector((1,0,0)); up=q@Vector((0,1,0))
    P=[]
    for o in s.objects:
        e=o.evaluated_get(dg)
        for c in e.bound_box: P.append(e.matrix_world@Vector(c))
    xs=[p.dot(right) for p in P]; ys=[p.dot(up) for p in P]; zs=[p.dot(d) for p in P]
    w=(max(xs)-min(xs))*1.06; h=(max(ys)-min(ys))*1.06
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=max(w,h)
    c=link(bpy.data.objects.new('c',cam)); c.rotation_euler=q.to_euler()
    c.location=right*(max(xs)+min(xs))/2+up*(max(ys)+min(ys))/2+d*(max(zs)+10); s.camera=c
    ctr=right*(max(xs)+min(xs))/2+up*(max(ys)+min(ys))/2
    for pos,e,size,col in [((-4,-6,6),520,4,(1,.92,.8)),((6,-4,1),130,5,(.85,.9,1)),((2,5,5),420,3,(1,.95,.85))]:
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=col
        o=link(bpy.data.objects.new('l',l)); o.location=ctr+Vector(pos); o.rotation_euler=Vector(pos).to_track_quat('Z','Y').to_euler()
    R=200 if name=='pedra' else 800 if name=='toalha' else 460
    s.render.resolution_x=int(R*w/max(w,h)); s.render.resolution_y=int(R*h/max(w,h))
    s.render.filepath=OUT+name+'.png'; bpy.ops.render.render(write_still=True); print('OK',name,flush=True)
for n in (sys.argv[1:] or OBJ): 
    try: render(n)
    except Exception as ex: print('ERR',n,ex,flush=True)
