# gera rostos novos da Caca a partir das 2 artes que ja existem (sem gastar)
import cv2, numpy as np
A='godot/piquenique/art/'
I=cv2.imread(A+'caca_idle.png',-1).astype(np.float32); H=cv2.imread(A+'caca_happy.png',-1).astype(np.float32)
h,w=I.shape[:2]
src=np.float32([[180,179],[405,116],[280,198],[365,174]]); dst=np.float32([[123,168],[360,136],[212,196],[300,183]])
M,_=cv2.estimateAffinePartial2D(src,dst); print(M, np.abs((src@M[:,:2].T+M[:,2])-dst).max())
W=cv2.warpAffine(H,M,(w,h),flags=cv2.INTER_CUBIC,borderValue=(0,0,0,0)).clip(0,255)
def mask(els,f):
    m=np.zeros((h,w),np.float32)
    for (c,ax,a) in els: cv2.ellipse(m,c,ax,a,0,360,1,-1)
    return cv2.GaussianBlur(m,(0,0),f)[...,None]
def blend(base,m):
    # iguala a cor da pelagem na borda da mascara
    ring=((m[...,0]>.05)&(m[...,0]<.5)&(W[...,3]>250)&(base[...,3]>250))
    d=(base[ring][:,:3]-W[ring][:,:3]).mean(0); s=W.copy(); s[...,:3]=(s[...,:3]+d).clip(0,255)
    o=base.copy(); mm=m*(W[...,3:]/255); o[...,:3]=base[...,:3]*(1-mm)+s[...,:3]*mm; return o
eyeL=mask([((122,168),(40,50),0)],6); eyeR=mask([((358,136),(36,48),0)],6)
def feche(b): return blend(blend(b,eyeL),eyeR)
boca=mask([((262,250),(96,72),-8)],8)
out={'idle':I,'fecha':feche(I),'boca':blend(I,boca)}
out['riso']=feche(out['boca'])
for k,v in out.items(): cv2.imwrite(f'caca_{k}.png',v.clip(0,255).astype(np.uint8))
bg=np.full((h,w*4,3),(120,170,120),np.float32)
for n,v in enumerate(out.values()):
    a=v[...,3:]/255; bg[:,n*w:(n+1)*w]=bg[:,n*w:(n+1)*w]*(1-a)+v[...,:3]*a
cv2.imwrite('folha.png',bg)
