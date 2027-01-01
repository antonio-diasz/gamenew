import base64,io,json,glob,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from PIL import Image
art={}
for n in ['bg','caca_idle','caca_happy','caca_oops','apple','basket']:
    im=Image.open(f'art/{n}.png'); b=io.BytesIO()
    if n=='bg': im.convert('RGB').save(b,'JPEG',quality=85); mt='jpeg'
    else: im.save(b,'WEBP',quality=88); mt='webp'
    art[n]=f'data:image/{mt};base64,'+base64.b64encode(b.getvalue()).decode()
for n in ['vaca','sapo','pato','porco','shower','toothbrush','banana','sponge','lama','balao_azul','balao_vermelho','balao_amarelo','bolha','coelho','gato','urso','panda','carro','casa','estrela','placa','fala','pedra','mao','bacia','espuma','play']+(['toalha'] if os.path.exists('art/toalha.png') else []):
    im=Image.open(f'art/{n}.png').convert('RGBA'); im=im.crop(im.getbbox()); b=io.BytesIO(); im.save(b,'WEBP',quality=90)
    art[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
b=io.BytesIO(); Image.open('art/estrategia_bg_calmo.jpg').convert('RGB').save(b,'JPEG',quality=85); art['bg_calmo']='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
for n in ['fecha','boca']:
    b=io.BytesIO(); Image.open(f'art/caca_{n}.png').save(b,'WEBP',quality=90); art['caca_'+n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
N5=['laco','bone','palha','coroa','lenco','oculos','cachecol','capa','capa_no','carro_azul','carro_amarelo','bandeira','bola','toalha_azul','pipa','barraca','flor','florcabeca','chapeu_pato','gravata','lenco_porco','cadeado','lojinha','pote','prato','joaninha','concha','peixe','borboleta','morango']
for n in N5:
    im=Image.open(f'art/{n}.png').convert('RGBA'); im=im.crop(im.getbbox()); im.thumbnail((400,400)); b=io.BytesIO(); im.save(b,'WEBP',quality=88)
    art[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
for n in ['fazenda','lago','praia','noite']:
    b=io.BytesIO(); Image.open(f'art/bg_{n}.png').convert('RGB').save(b,'JPEG',quality=84); art['bg_'+n]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
le=lambda d:{os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in glob.glob(d+'/*.mp3')}
voice={'pt':le('audio')}
# um idioma so aparece no painel quando tem todas as falas; os sons de bicho sao os mesmos
for l in ('en','es'):
    v=le('audio/'+l)
    if all(k in v for k in voice['pt'] if not k.startswith('som_')): voice[l]=v
html='''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><title>O passeio da Cacá</title>
<style>html,body{margin:0;height:100%;overflow:hidden;background:#8fd16a}canvas{position:fixed;inset:0;width:100%;height:100%;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#err{position:fixed;left:0;right:0;bottom:0;padding:12px;background:#fff;color:#b00;font:14px sans-serif}</style></head>
<body><canvas id="c"></canvas><div id="err" hidden></div>
<script>const ART='''+json.dumps(art)+''';const VOZES='''+json.dumps(voice)+''';</script>
<script>
'''+open('src/caca_viva.js').read()+open('src/game.js').read()+'</script></body></html>\n'
open('index.html','w').write(html); print(len(html), {l:len(v) for l,v in voice.items()})
