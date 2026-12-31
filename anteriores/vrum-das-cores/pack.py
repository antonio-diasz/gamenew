import json,glob,base64,struct,io
from PIL import Image
A='assets/'
names=['hex_grass','hex_water','building_windmill_red','building_home_A_blue','building_home_A_red','building_home_B_yellow','building_home_B_green',
'building_market_yellow','building_market_red','building_castle_blue','building_church_red','building_grain','building_tent','tent','barrel','crate_open','sack',
'building_bridge_A','fence_wood_straight','trees_A_large','trees_B_medium','trees_A_medium','tree_single_A','tree_single_B','hills_A_trees','hills_B','hills_C_trees',
'mountain_A_grass_trees','mountain_B_grass','mountain_C_grass_trees','cloud_big','waterlily_A','rock_single_A',
'building_A','building_B','building_C','building_E','trafficlight_A','car_taxi','car_police','car_hatchback','bench','bush']
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def b64(fmt,v):return base64.b64encode(struct.pack('<%d%s'%(len(v),fmt),*v)).decode()
out={'tex':{},'m':{}}
for n in names:
    f=glob.glob(A+f'hex/**/{n}.gltf',recursive=True) or glob.glob(A+f'city/addons/**/gltf/{n}.gltf',recursive=True)
    if not f: print('sem',n);continue
    f=f[0];d=f.rsplit('/',1)[0]+'/';j=json.load(open(f));bins=[open(d+b['uri'],'rb').read() for b in j['buffers']]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c=N[a['type']];t=CT[a['componentType']];sz=struct.calcsize(t)*c
        st=v.get('byteStride',sz);o=v.get('byteOffset',0)+a.get('byteOffset',0);out_=[]
        for k in range(a['count']):out_+=struct.unpack_from('<%d%s'%(c,t),bins[v['buffer']],o+k*st)
        return out_
    img=j['images'][0]['uri'];key='city' if 'city' in img else 'hex'
    if key not in out['tex']:
        im=Image.open(d+img).convert('RGB').resize((512,512),Image.LANCZOS);bf=io.BytesIO();im.save(bf,'PNG',optimize=True)
        out['tex'][key]='data:image/png;base64,'+base64.b64encode(bf.getvalue()).decode()
    parts=[]
    def walk(ni,off):
        nd=j['nodes'][ni];t=nd.get('translation',[0,0,0]);o=[off[i]+t[i] for i in range(3)]
        if nd.get('rotation') or nd.get('scale'):print('aviso transform',n,nd.get('rotation'),nd.get('scale'))
        if 'mesh' in nd:
            for p in j['meshes'][nd['mesh']]['primitives']:
                P=acc(p['attributes']['POSITION']);mx=max(map(abs,P)) or 1
                parts.append({'name':nd.get('name',''),'o':[round(x,4) for x in o],'s':mx,'p':b64('h',[round(x/mx*32767) for x in P]),
                  'n':b64('b',[round(x*127) for x in acc(p['attributes']['NORMAL'])]),'u':b64('H',[round(min(max(x,0),1)*65535) for x in acc(p['attributes']['TEXCOORD_0'])]),'i':b64('H',acc(p['indices']))})
        for c in nd.get('children',[]):walk(c,o)
    for r in j['scenes'][0]['nodes']:walk(r,[0,0,0])
    out['m'][n]={'t':key,'parts':parts}
json.dump(out,open('src/models.json','w'),separators=(',',':'))
import os;print(len(out['m']),os.path.getsize('src/models.json'))
