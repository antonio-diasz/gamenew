import base64,io,json,glob,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from PIL import Image
art={}
for n in ['bg','caca_idle','caca_happy','caca_oops','apple','basket']:
    im=Image.open(f'art/{n}.png'); b=io.BytesIO()
    if n=='bg': im.convert('RGB').save(b,'JPEG',quality=85); mt='jpeg'
    else: im.save(b,'WEBP',quality=88); mt='webp'
    art[n]=f'data:image/{mt};base64,'+base64.b64encode(b.getvalue()).decode()
for n in ['vaca','sapo','pato','porco','shower','toothbrush','banana','sponge','lama','balao_azul','balao_vermelho','balao_amarelo','bolha','coelho','gato','urso','panda','cachorro','leao','elefante','macaco','laranja','uva','pera','melancia','carro','casa','estrela','placa','fala','pedra','mao','bacia','espuma','play']+(['toalha'] if os.path.exists('art/toalha.png') else []):
    im=Image.open(f'art/{n}.png').convert('RGBA'); im=im.crop(im.getbbox()); b=io.BytesIO(); im.save(b,'WEBP',quality=90)
    art[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
b=io.BytesIO(); Image.open('art/estrategia_bg_calmo.jpg').convert('RGB').save(b,'JPEG',quality=85); art['bg_calmo']='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
for n in ['fecha','boca']:
    b=io.BytesIO(); Image.open(f'art/caca_{n}.png').save(b,'WEBP',quality=90); art['caca_'+n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
N5=['laco','bone','palha','coroa','lenco','oculos','cachecol','capa','capa_no','carro_azul','carro_amarelo','bandeira','bola','toalha_azul','pipa','barraca','flor','florcabeca','chapeu_pato','gravata','lenco_porco','cadeado','lojinha','pote','prato','joaninha','concha','peixe','borboleta','morango']
# brincadeiras das fases 11 a 50 (arte-fonte/make5.py)
N6=['toca','terra','regador','broto','planta','balde','copo','rede','nenufar','lotus','ninho','casquinha','gelado_rosa','gelado_amarelo','gelado_azul','barco','ilha','torre','castelo','pazinha','lanterna','vagalume','lua','copa','urso_dorme','coelho_dorme','elefante_dorme','gato_dorme','peixe_azul','peixe_rosa','abelha']
TAM=dict(copa=760,lua=480,ilha=480,castelo=520)
for n in N5+N6:
    im=Image.open(f'art/{n}.png').convert('RGBA'); im=im.crop(im.getbbox()); im.thumbnail((TAM.get(n,400),)*2); b=io.BytesIO(); im.save(b,'WEBP',quality=88)
    art[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
for n in ['fazenda','lago','praia','noite']:
    b=io.BytesIO(); Image.open(f'art/bg_{n}.png').convert('RGB').save(b,'JPEG',quality=84); art['bg_'+n]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
voice={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in glob.glob('audio/*.mp3')}
# CSP: o jogo nao usa rede; so corre o que vem dentro do proprio ficheiro
html='''<!doctype html>
<!-- O passeio da Cacá © 2027 Antonio Dias. Todos os direitos reservados. Proibido copiar ou redistribuir sem autorização. -->
<html lang="pt-BR"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><title>O passeio da Cacá</title>
<style>html,body{margin:0;height:100%;overflow:hidden;background:#8fd16a}canvas{position:fixed;inset:0;width:100%;height:100%;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#err{position:fixed;left:0;right:0;bottom:0;padding:12px;background:#fff;color:#b00;font:14px sans-serif}</style></head>
<body><canvas id="c"></canvas><div id="err" hidden></div>
<script>const ART='''+json.dumps(art)+''';const VOICE='''+json.dumps(voice)+''';</script>
<script>
'''+open('src/caca_viva.js').read()+open('src/brincadeiras.js').read()+'const CURSO='+json.dumps(json.load(open('src/letras.json')),ensure_ascii=False,separators=(',',':'))+';\n'+open('src/letras.js').read()+open('src/game.js').read()+'</script></body></html>\n'
open('index.html','w',encoding='utf-8').write(html); print(len(html), len(voice))
