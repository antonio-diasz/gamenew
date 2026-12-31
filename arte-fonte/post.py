from PIL import Image,ImageEnhance
import glob
for f in glob.glob('godot/piquenique/art4/*.png'):
    if f.endswith('bolha.png'): continue
    im=Image.open(f).convert('RGBA'); a=im.getchannel('A')
    rgb=ImageEnhance.Color(ImageEnhance.Contrast(im.convert('RGB')).enhance(1.08)).enhance(1.1)
    rgb.putalpha(a); rgb.save(f)
