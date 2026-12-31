import glob,sys
from PIL import Image,ImageDraw
F=sorted(glob.glob('godot/piquenique/art4/*.png'))
S=Image.new('RGB',(1500,300*((len(F)+4)//5)),(143,190,100)); d=ImageDraw.Draw(S)
for i,f in enumerate(F):
    im=Image.open(f).convert('RGBA'); im.thumbnail((290,280)); x,y=i%5*300,i//5*300
    S.paste(im,(x+150-im.width//2,y+150-im.height//2),im); d.text((x+5,y+5),f.split('/')[-1],fill=(0,0,0))
S.save('art4_src/sheet.png')
