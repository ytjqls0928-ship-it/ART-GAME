# The lights that circle a finished artist of cost 4 or 5 (three stars), computed from scratch: python3 grand.py <folder>
# Left: cost 4 (rose). Right: cost 5 (gold). Seen from above; size.css lays them flat and turns them clockwise, heads first.
import sys,numpy as np
from PIL import Image,ImageFilter
N=320;S=3;pi=np.pi
def noise(x,y,wrap,seed):  # smooth random values; x comes round again after `wrap`
    r=np.random.default_rng(seed).random((64,wrap));i,j=np.floor(x).astype(int),np.floor(y).astype(int);a,b=x-i,y-j;a,b=a*a*(3-2*a),b*b*(3-2*b);h=lambda p,q:r[q%64,p%wrap]
    return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b
v=(np.arange(N*S)+.5)/(N*S)*2-1;X,Y=np.meshgrid(v,v);R=np.hypot(X,Y);T=np.arctan2(Y,X);st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def blur(m,n):
    f=np.pad(m,n*3);t=np.arange(-n*3,n*3+1);k=np.exp(-.5*(t/n)**2);k/=k.sum()
    for axis in(0,1):f=np.apply_along_axis(lambda q:np.convolve(q,k,'same'),axis,f)
    return f[n*3:-n*3,n*3:-n*3]
def lights(hue,seed):
    u=np.mod(T/(2*pi)+.5,1);g=.65*noise(u*21,R*34,21,seed)+.35*noise(u*42,R*68+9,42,seed+1);m=np.exp(-((R-.74)/.011)**2)*.26
    for i in range(3):
        t=np.mod(T-2*pi*i/3,2*pi)/(2*pi/3)/.95;f=np.clip(t,0,1);w=.006+.074*f**1.7*np.clip((1-t)/.11,0,1)**.55;lane=.74+.06*np.sin(f*pi)*(.2+g);q=np.abs(R-lane)/w
        m=np.maximum(m,np.where(t<1,(.80*np.exp(-q*q)*(.35+1.1*st(.34,.66,g))+.75*np.exp(-(q/.42)**2)*f**2.2+.35*np.exp(-((q-.85)/.16)**2)*f)*(.06+1.1*f**1.6),0))
    m=np.clip(m+.55*blur(m,7)+.30*blur(m,26)+.10*np.exp(-(R/.6)**2),0,1.4)
    tone=(hue**2)*(1-st(0,.55,m))[...,None]+hue*st(0,.55,m)[...,None];heart=st(.80,1.32,m)[...,None];light=(tone*(1-heart)+heart)*np.clip(m,0,1)[...,None]
    shade=.42*(1-st(.35,.98,R));a=np.clip(np.maximum(shade,np.clip(m,0,1)*.95),0,1)*(1-st(.92,.995,R));rgb=np.clip(light+np.array([.045,.03,.09])*(shade*(1-np.clip(m,0,1)))[...,None],0,1)
    p=np.concatenate([np.minimum(rgb,a[...,None]),a[...,None]],-1).reshape(N,S,N,S,4).mean((1,3));q=np.maximum(p[...,3:],1e-4);return np.concatenate([p[...,:3]/q,p[...,3:]],-1)
a=np.concatenate([lights(np.array([1,.40,.70]),4),lights(np.array([1,.70,.20]),11)],1)
Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(sys.argv[1]+'/grand-v1.webp',quality=82,alpha_quality=82,method=6)
