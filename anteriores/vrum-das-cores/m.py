from PIL import Image
ims=[Image.open(f'k_{n}.png') for n in ['map','find','feed','light','wash','bubbles']]
c=Image.new('RGB',(1170,1520),'white')
for i,im in enumerate(ims):c.paste(im,((i%3)*390,(i//3)*760))
c.save('m.png')
