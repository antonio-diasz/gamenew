import base64,io,json,glob,os
from PIL import Image
art={}
for n in ['bg','caca_idle','caca_happy','caca_oops','apple','basket']:
    im=Image.open(f'/home/claude/godot/piquenique/art/{n}.png'); b=io.BytesIO()
    if n=='bg': im.convert('RGB').save(b,'JPEG',quality=85); mt='jpeg'
    else: im.save(b,'WEBP',quality=88); mt='webp'
    art[n]=f'data:image/{mt};base64,'+base64.b64encode(b.getvalue()).decode()
for n in ['vaca','sapo','pato','porco','shower','toothbrush','banana','sponge','lama','balao_azul','balao_vermelho','balao_amarelo','bolha','carro','casa','estrela','placa','fala','pedra','mao','bacia','espuma','play']+(['toalha'] if os.path.exists('/home/claude/godot/piquenique/art4/toalha.png') else []):
    im=Image.open(f'/home/claude/godot/piquenique/art4/{n}.png').convert('RGBA'); im=im.crop(im.getbbox()); b=io.BytesIO(); im.save(b,'WEBP',quality=90)
    art[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
b=io.BytesIO(); Image.open('estrategia_bg_calmo.jpg').convert('RGB').save(b,'JPEG',quality=85); art['bg_calmo']='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
for n in ['fecha','boca']:
    b=io.BytesIO(); Image.open(f'/home/claude/web2/prova_caca/caca_{n}.png').save(b,'WEBP',quality=90); art['caca_'+n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
voice={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in glob.glob('/home/claude/godot/piquenique/audio/*.mp3')}
html='''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><title>O passeio da Cacá</title>
<meta name="claude:search" content="Jogo infantil com uma capivara em sete brincadeiras de duas fases: memória, sombras, achar os bichos, dar fruta, contar maçãs, dar banho e estourar balões por cor. Um mapa leva de uma fase a outra. Arte em estilo massinha.">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#8fd16a}canvas{position:fixed;inset:0;width:100%;height:100%;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#err{position:fixed;left:0;right:0;bottom:0;padding:12px;background:#fff;color:#b00;font:14px sans-serif}</style></head>
<body><canvas id="c"></canvas><div id="err" hidden></div>
<script>const ART='''+json.dumps(art)+''';const VOICE='''+json.dumps(voice)+''';</script>
<script>
'''+open('caca_viva.js').read()+open('game.js').read()+'</script></body></html>\n'
open('index.html','w').write(html); print(len(html), len(voice))
