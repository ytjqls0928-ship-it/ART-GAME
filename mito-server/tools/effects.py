# Effects, also synthesised from scratch. One file; each clip starts on a known second.
# Usage: python3 effects.py <folder>, then ffmpeg -i fx.wav -b:a 64k fx-vN.mp3 (needs numpy). Copy the printed times to clips in sound.js.
import sys, numpy as np, wave, json
SR=44100;rng=np.random.default_rng(9);T=lambda d:np.arange(int(d*SR))/SR
def lp(x,fc,o=2):f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(np.fft.rfft(x)/(1+(f/fc)**(2*o))**.5,len(x))
def hp(x,fc):f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(np.fft.rfft(x)*(f/fc)**2/(1+(f/fc)**4)**.5,len(x))
def noise(n):return rng.normal(size=n)
def add(b,t,s,g=1):i=int(t*SR);n=min(len(s),len(b)-i);b[i:i+n]+=s[:n]*g
def ring(f,d,parts,att=.0015):
    u=T(d);return sum(a*np.sin(2*np.pi*f*r*u+rng.random()*6.28)*np.exp(-u*q) for r,a,q in parts if f*r<19000)*np.minimum(1,u/att)
def room(x,sec,wet,fc=6000):
    n=int(sec*1.3*SR);u=np.arange(n)/SR;ir=lp(noise(n)*10**(-3*u/sec),fc,1);ir/=np.sqrt((ir**2).sum());m=len(x)+n;k=1<<int(np.ceil(np.log2(m)))
    y=np.fft.irfft(np.fft.rfft(x,k)*np.fft.rfft(ir,k),k)[:len(x)];return x+wet*y
def sweep(d,f0,f1,shape):  # moving band of noise
    n=int(d*SR);out=np.zeros(n);x=noise(n);h=2048;w=np.hanning(h);f=np.fft.rfftfreq(h,1/SR)
    for i in range(0,n-h,h//4):
        p=i/(n-h);fc=f0*(f1/f0)**p;out[i:i+h]+=np.fft.irfft(np.fft.rfft(x[i:i+h]*w)*np.exp(-(np.log2(np.maximum(f,1)/fc)/.55)**2),h)*w
    out/=abs(out).max();return out*shape(np.linspace(0,1,n))
def drum(d,f,drop,q,click):
    u=T(d);x=np.sin(2*np.pi*np.cumsum(f+drop*np.exp(-u*30))/SR)*np.exp(-u*q);return np.tanh(1.6*(x+lp(noise(len(u)),1500)*np.exp(-u*60)*click))
def shimmer(d,g):
    return g*hp(noise(int(d*SR)),6500)*np.sin(np.pi*np.linspace(0,1,int(d*SR))**.5)**2
bell=[(1,1,3.2),(2.01,.6,4.5),(2.76,.55,5.5),(4.1,.3,8),(5.43,.28,10),(8.2,.12,18)]
C={}
# Opponents cross over: war drums run up, wind rises, everything lands at one second.
x=np.zeros(int(2.3*SR));add(x,0,sweep(1.02,220,2600,lambda p:p**2.2*(1-np.clip((p-.96)/.04,0,1))),.55)
for t,g in((0,.5),(.25,.55),(.5,.68),(.75,.8),(.875,.7)):add(x,t,drum(.7,62,75,8,1.6),g*.6)
add(x,1.0,drum(1.3,44,110,3.4,2.2),1.05);add(x,1.0,sweep(1.1,1800,240,lambda p:(1-p)**3),.4)
u=T(1.2);h=sum(sum(np.sin(2*np.pi*f*k*u+k)/k**1.15*np.exp(-k*f/1500) for k in range(1,16)) for f in(73.4,110,146.8,220.6));add(x,1.0,h*np.minimum(1,u/.02)*np.exp(-u*3),.13)
C['arrive']=(room(x,1.6,.35,3500),.9)
# One figure steps on stone in battle: very short and soft.
u=T(.2);x=np.sin(2*np.pi*np.cumsum(170+150*np.exp(-u*70))/SR)*np.exp(-u*38)+hp(lp(noise(len(u)),3800),700)*np.exp(-u*85)*.55;C['step']=(room(x,.18,.25),.55)
# Setting a piece down by hand: a weighty stone tock.
u=T(.42);x=np.sin(2*np.pi*np.cumsum(128+190*np.exp(-u*55))/SR)*np.exp(-u*19)+.45*ring(610,.42,[(1,1,42),(1.71,.6,55),(2.63,.4,70)])+lp(noise(len(u)),5200)*np.exp(-u*150)*.7;C['place']=(room(x,.35,.28),.8)
# "Ting!" when an opponent falls.
x=np.zeros(int(1.5*SR));add(x,0,ring(2093,1.5,bell));add(x,0,ring(3136,1.4,bell),.42);add(x,.004,hp(noise(int(.03*SR)),5000)*np.exp(-T(.03)*160),.35);add(x,0,drum(.25,95,120,17,.4),.4);C['kill']=(room(x,1.1,.3,9000),.78)
soft=[(1,1,3),(2,.4,4.5),(3.01,.22,6),(4.2,.12,9)]
hzm=lambda m:440*2**((m-69)/12)
x=np.zeros(int(1.6*SR))
for i,m in enumerate((74,78,81)):add(x,.1*i,ring(hzm(m),1.2,soft),.6+.1*i);add(x,.1*i,ring(hzm(m+12),.9,bell),.16)
add(x,0,sweep(.5,900,6000,lambda p:np.sin(np.pi*p)**2),.1);add(x,0,drum(.7,70,80,8,1),.75);add(x,.12,shimmer(.8,.09));C['star2']=(room(x,1,.35,7000),.8)
# Three stars: a spray of glints, then one heavy blow with a long rumble and light rising out of it.
# The two brightest sounds have their own random stream, so changing them leaves every other clip as it was.
glint=lambda f,d=.09,q=30:ring(f,d,[(1,1,q),(1.002,.35,q*1.2),(2.01,.08,q*2)],.003)
shared,rng=rng,np.random.default_rng(31)
x=np.zeros(int(1.55*SR))
for t,f,g in((0,4699,.8),(.03,7902,.25),(.05,5920,.4),(.062,7040,.7),(.075,3520,.35),(.088,4699,.5),(.1,5274,.35)):add(x,t,glint(f,.12,24),g*.8)
add(x,.115,drum(1.2,46,120,9,2.6),.95);n=int(1.1*SR);p=np.linspace(0,1,n);r=lp(noise(n),330,3);add(x,.115,r/abs(r).max()*(1-p)**2.8*np.minimum(1,p*60)*(.85+.15*np.sin(2*np.pi*9*p)),1.25)
add(x,.112,hp(lp(noise(int(.3*SR)),11000),900)*np.exp(-T(.3)*17),.36)
for i,f in enumerate((5920,7040,7902,9397,10548)):add(x,.3+.045*i,glint(f,.75,6),.1)
add(x,.12,ring(587,1.2,soft),.16);add(x,.12,ring(880,1.2,soft),.12);add(x,.25,shimmer(.9,.1));C['star3']=(room(x,1.2,.32,6500),.95)
shared.bit_generator.advance(164261);rng=shared
# Experience: a warm rising glow. Reroll: cards flicking past, then a coin.
x=np.zeros(int(.8*SR));u=T(.42);x[:len(u)]+=.4*np.sin(2*np.pi*np.cumsum(330*2**(u/.42*1.0))/SR)*np.sin(np.pi*u/.42)**2;
for i,m in enumerate((69,76,81)):add(x,.07*i,ring(hzm(m),.6,[(1,1,7),(2,.35,10),(3,.15,14)]),.5)
add(x,0,drum(.45,78,90,11,1),.8);add(x,.1,shimmer(.4,.07));C['xp']=(room(x,.5,.25),.68)
x=np.zeros(int(.62*SR))
for i in range(5):n=int(.05*SR);add(x,.036*i,hp(lp(noise(n),7500),1500)*np.sin(np.linspace(0,np.pi,n))**.6*np.exp(-np.linspace(0,3,n)),.55+.09*i)
add(x,.19,ring(1568,.4,[(1,1,14),(2.76,.5,18),(5.4,.25,26)]),.55);add(x,0,drum(.25,95,80,18,.6),.4);C['roll']=(room(x,.35,.2),.62)
# The surviving side cheers: a short bright brass call with a drum under it.
x=np.zeros(int(1.7*SR))
for t,d,ms,g in((0,.16,(62,69,74),.6),(.17,.16,(62,69,74),.6),(.34,1.2,(66,69,74,78),.8)):
    u=T(d+.25)
    for m in ms:
        f=hzm(m);add(x,t,sum(np.sin(2*np.pi*f*k*u*(1+c)+k)/k**1.05*np.exp(-k*f/2300*(1+1.5*np.exp(-u[0]*9))) for k in range(1,14) for c in(-.0018,.0018))*np.minimum(1,u/.018)*np.exp(-np.maximum(0,u-d*.55)*6),g*.2)
    add(x,t,drum(.5,72,85,8,1.3),.55)
add(x,.34,shimmer(1,.08));C['cheer']=(room(x,1.2,.32,6000),.8)
# An artist is unlocked: quick glints scatter over a soft low breath and settle into one clear high interval.
rng=np.random.default_rng(32);x=np.zeros(int(1.35*SR))
for t,fs,g in((0,(3520,9397),.75),(.022,(4699,),.8),(.052,(7902,9397),.75),(.085,(7040,5920),.85),(.118,(7040,),.7),(.145,(5274,5920),.8),(.185,(10548,7902),.5),(.2,(5920,4699),.45)):
    for f in fs:add(x,t,glint(f,.12,26),g*.5)
for f,g in((7040,.36),(9397,.26),(3520,.1),(1760,.07)):add(x,.262,glint(f,1,6.5),g)
n=int(.42*SR);r=lp(noise(n),420,2);add(x,0,r/abs(r).max()*np.sin(np.pi*np.linspace(0,1,n)**.45)**1.5,.55)
add(x,0,ring(1175,.5,[(1,1,9),(1.5,.6,11)]),.14);add(x,.02,shimmer(.6,.05));C['unlock']=(room(x,.9,.26,9500),.85)
full=[];at={};pos=.15
for k,(x,g) in C.items():
    n=len(x);x=x*g/abs(x).max();f=int(.06*SR) if n>SR*.5 else int(.02*SR);x[-f:]*=np.linspace(1,0,f)
    at[k]=[round(float(pos),3),round(n/SR,3)];full.append((pos,x));pos=np.ceil((pos+n/SR+.12)*20)/20
b=np.zeros(int((pos+.1)*SR))
for t,x in full:add(b,t,x)
w=wave.open(sys.argv[1]+'/fx.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(b,-1,1)*32767).astype('<i2').tobytes());w.close()
json.dump(at,open(sys.argv[1]+'/fx.json','w'));print(at)
