#!/usr/bin/env python3
"""SKYWARD 75 – selbst erzeugte, nahtlos kachelnde Bodentexturen (Farbe + Normalen), 512 × 512.
Gras, trockenes Gras/Erde, Fels, Sand. Rein prozedural (periodisches Rauschen über FFT), keine fremden Vorlagen.
Aufruf: python3 tools/make_ground_textures.py   → assets/textures/boden_<name>_{farbe,normal}.jpg"""
import numpy as np, os
from PIL import Image
N=512; OUT=os.path.join(os.path.dirname(__file__),'..','assets','textures')
rng=np.random.default_rng(75)
def noise(scale,power=2.0):
    """periodisches Rauschen: weißes Rauschen im Frequenzraum gefiltert (kachelt nahtlos)"""
    f=np.fft.fftfreq(N)[:,None]**2+np.fft.fftfreq(N)[None,:]**2; f[0,0]=1
    spec=np.fft.fft2(rng.standard_normal((N,N)))/(f**(power/2))*np.exp(-f*(N/scale)**-2*0)
    spec*=np.exp(-(np.sqrt(f)*scale/N*0)); n=np.real(np.fft.ifft2(spec*(np.sqrt(f)<scale/N*8)))
    n-=n.min(); n/=n.max(); return n
def band(lo,hi,power=1.0):
    f=np.sqrt(np.fft.fftfreq(N)[:,None]**2+np.fft.fftfreq(N)[None,:]**2)
    spec=np.fft.fft2(rng.standard_normal((N,N)))*((f>lo/N)&(f<hi/N))/np.maximum(f,1e-3)**power
    n=np.real(np.fft.ifft2(spec)); n-=n.min(); return n/n.max()
def strokes(n,length,width,ang_spread,col_var):
    """kurze Halme/Striche, periodisch umlaufend gezeichnet"""
    h=np.zeros((N,N)); 
    for _ in range(n):
        x,y=rng.uniform(0,N,2); a=rng.normal(-1.57,ang_spread); L=rng.uniform(.5,1)*length; v=rng.uniform(1-col_var,1)
        for t in np.linspace(0,1,int(L)):
            xi=int(x+np.cos(a)*t*L)%N; yi=int(y+np.sin(a)*t*L)%N
            for w in range(width): h[yi,(xi+w)%N]=max(h[yi,(xi+w)%N],v*(1-t*.5))
    return h
def normal(hgt,strength):
    gx=(np.roll(hgt,-1,1)-np.roll(hgt,1,1))*strength; gy=(np.roll(hgt,-1,0)-np.roll(hgt,1,0))*strength
    n=np.dstack([-gx,-gy,np.ones_like(hgt)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return ((n*.5+.5)*255).astype(np.uint8)
def save(name,col,hgt,strength):
    Image.fromarray(np.clip(col*255,0,255).astype(np.uint8)).save(os.path.join(OUT,f'boden_{name}_farbe.jpg'),quality=88)
    Image.fromarray(normal(hgt,strength)).save(os.path.join(OUT,f'boden_{name}_normal.jpg'),quality=90)
def tint(v,c0,c1):return np.dstack([c0[i]+(c1[i]-c0[i])*v for i in range(3)])
# Gras: grüne und gelbliche Flecken, viele Halme
big=band(1,6);mid=band(4,30);fine=band(30,200)
bl=strokes(9000,14,1,.45,.5)
v=np.clip(.35*big+.25*mid+.25*bl+.15*fine,0,1)
col=tint(v,(.20,.27,.11),(.55,.60,.30))*(.85+.3*fine[...,None])
save('gras',col,bl*.6+mid*.3+fine*.1,9)
# trockenes Gras / Erde: goldene Halme über brauner Erde
soil=np.clip(.5*band(2,20)+.5*band(20,180),0,1);bl2=strokes(6000,12,1,.7,.6)
v=np.clip(.45*bl2+.35*soil+.2*big,0,1);col=tint(soil,(.30,.23,.15),(.48,.38,.25))*(1-np.clip(bl2,0,1)[...,None]*.0)
col=col*(1-bl2[...,None]*.6)+tint(bl2,(.55,.45,.25),(.80,.68,.40))*bl2[...,None]*.6
save('trocken',col,bl2*.5+soil*.5,8)
# Fels: grobe Schichten, Risse, Flechten
r1=band(1,8,.6);r2=band(8,60);r3=band(60,250);ridg=1-np.abs(band(3,24)*2-1)
cr=np.clip((np.abs(band(6,40)*2-1)<.035)*1.0,0,1)
h=.45*r1+.25*ridg+.2*r2+.1*r3-.25*cr
col=tint(np.clip(h,0,1),(.30,.28,.26),(.62,.58,.52))
lich=np.clip((band(10,80)-.62)*4,0,1)[...,None];col=col*(1-lich*.5)+np.array([.55,.56,.42])*lich*.5
save('fels',col,h,14)
# Sand: feines Korn und Rippeln
rip=(np.sin((np.arange(N)[:,None]*np.ones((1,N)))/N*2*np.pi*24+band(1,6)*9)*.5+.5)
gr=band(120,256);h=.35*rip+.4*gr+.25*band(4,30)
col=tint(np.clip(h,0,1),(.62,.55,.42),(.86,.79,.63))
save('sand',col,h,6)
print('fertig:',sorted(os.listdir(OUT)))
