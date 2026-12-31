import numpy as np
from PIL import Image
N=460; y,x=np.mgrid[0:N,0:N]; x=(x+.5)/N*2-1; y=(y+.5)/N*2-1; x/=.96; y/=.96
r=np.hypot(x,y); z=np.sqrt(np.clip(1-r*r,0,1)); f=(1-z)**1.6; a=np.arctan2(y,x)
ph=f*9+a*1.0+np.sin(x*4+y*2)*.8
col=np.stack([.78+.22*np.cos(ph),.82+.18*np.cos(ph-2.1),.92+.08*np.cos(ph-4.2)],-1)
al=.16+.78*f
def blob(cx,cy,sx,sy,rot,k):
    c,s=np.cos(rot),np.sin(rot); u=(x-cx)*c+(y-cy)*s; v=-(x-cx)*s+(y-cy)*c
    return np.clip(1.3-((u/sx)**2+(v/sy)**2),0,1)**.8*k
h=np.clip(blob(-.42,-.46,.27,.15,-.75,1)+blob(-.62,-.13,.07,.07,0,.9)+blob(.45,.5,.3,.09,-.75,.6),0,1)
col=col*(1-h[...,None])+h[...,None]; al=np.clip(al+h*(1-al),0,1)
al*=np.clip((1-r)*N*.48,0,1)
Image.fromarray((np.dstack([col,al])*255).clip(0,255).astype(np.uint8),'RGBA').save('godot/piquenique/art4/bolha.png')
