# Original score, synthesised from scratch: D minor, 72 bpm, 24 bars. Everything wraps, so the loop has no seam.
# Usage: python3 score.py <folder>, then ffmpeg -i music.wav -b:a 48k -ar 24000 music-vN.mp3 (needs numpy). Keep loop.length in sound.js equal to the printed loop.
import sys, numpy as np, wave
SR=24000;BEAT=60/72;BAR=4*BEAT;N=int(round(24*BAR*SR));rng=np.random.default_rng(5)
hz=lambda m:440*2**((m-69)/12)
def bus():return np.zeros((2,N))
def put(b,t,s,g=1,pan=0):
    i=(int(round(t*SR))+np.arange(len(s)))%N;a=(pan+1)*np.pi/4
    np.add.at(b[0],i,s*g*np.cos(a));np.add.at(b[1],i,s*g*np.sin(a))
def env(n,a,r):
    a=max(1,int(a*SR));r=max(1,int(r*SR));e=np.ones(n);a=min(a,n//2);r=min(r,n-a)
    e[:a]=np.sin(np.linspace(0,np.pi/2,a))**2;e[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2;return e
def lowpass(x,fc,order=2):
    f=np.fft.rfftfreq(x.shape[-1],1/SR);return np.fft.irfft(np.fft.rfft(x)/(1+(f/fc)**(2*order))**.5,x.shape[-1])
def highpass(x,fc):
    f=np.fft.rfftfreq(x.shape[-1],1/SR);return np.fft.irfft(np.fft.rfft(x)*(f/fc)**2/(1+(f/fc)**4)**.5,x.shape[-1])
def tone(f,d,amps,vib=.0,cents=0,rate=5.2,late=.4):
    n=int(d*SR);t=np.arange(n)/SR;f=f*2**(cents/1200);w=vib*np.clip((t-late)/.5,0,1)*np.sin(2*np.pi*(rate*t+rng.random()))
    ph=2*np.pi*np.cumsum(f*(1+w))/SR+rng.random()*6.28;s=np.zeros(n)
    for k,a in enumerate(amps,1):
        if f*k<SR*.46 and a>1e-4:s+=a*np.sin(k*ph+rng.random()*.6)
    return s
CH=[[38,45,50,53,57],[34,41,50,53,58],[41,48,53,57,60],[36,43,52,55,60],[31,43,50,55,58],[38,45,50,53,57],[39,46,51,55,58],[33,45,49,52,57]]
pads,strs,bells,horn,choir,drum,air=[bus() for _ in range(7)]
def section(b):return b//8
for b in range(24):
    s=section(b);c=CH[b%8];t=b*BAR
    # Warm string bed: three slightly detuned players per note.
    for j,m in enumerate(c):
        for k,ct in enumerate((-7,1,8)):
            d=BAR+1.5;x=tone(hz(m),d,[1/h**1.55*np.exp(-h*hz(m)/(1500+500*s)) for h in range(1,19)],.0025,ct+rng.normal()*1.5)
            put(pads,t-.5,x*env(len(x),1.1,1.35),[.2,.17,.14,.13,.12][j],(-.7+.35*j)*(1 if k else -1)*.9)
    # Low drone gives the size of a hall.
    x=tone(hz(c[0]),BAR+1,[1,.35,.1],0,0);put(pads,t-.3,x*env(len(x),.7,1),.3)
    # Glass bells: a slow broken chord, sparse at first.
    up=[c[2]+12,c[3]+12,c[4]+12,c[2]+24,c[4]+12,c[3]+24,c[2]+24,c[3]+12]
    for i in range(8):
        if s==0 and i in(1,4,6) or s==1 and i%2 or s==2 and i in(1,5):continue
        f=hz(up[i]);n=int(3.2*SR);u=np.arange(n)/SR
        x=sum(a*np.sin(2*np.pi*f*r*u+rng.random()*6)*np.exp(-u*q) for r,a,q in((1,1,1.6),(2.0,.35,2.6),(2.76,.28,4),(5.4,.12,8)) if f*r<SR*.45)*np.minimum(1,u/.004)
        put(bells,t+i*BEAT/2+rng.normal()*.008,x,[.15,.1,.12][s]*(1 if i==0 else .72),np.sin(i*1.9+b)*.75)
    # Pulsing low strings from the second section.
    if s:
        for i in range(8):
            m=c[0]+12 if i%4 in(0,3) else c[1]+(12 if c[1]<41 else 0) if i%4==1 else c[0]+24
            x=tone(hz(m),.36,[1/h**1.1*np.exp(-h*hz(m)/1900) for h in range(1,20)]);x=x*np.exp(-np.arange(len(x))/SR*7)*env(len(x),.012,.1)
            put(strs,t+i*BEAT/2,x,(.24 if s==1 else .34)*(1.25 if i in(0,3,6) else .8),-.35+.1*(i%3))
mel=[(0,0,2,62),(0,2,1,64),(0,3,1,65),(1,0,3,62),(1,3,1,60),(2,0,1,60),(2,1,1,65),(2,2,2,69),(3,0,3,67),(3,3,1,64),(4,0,1,62),(4,1,1,67),(4,2,2,70),(5,0,3,69),(5,3,1,65),(6,0,2,67),(6,2,2,70),(7,0,2.6,69),(7,3,1,61)]
end=[(6,0,1.5,70),(6,1.5,.5,67),(6,2,2,63),(7,0,1.5,64),(7,1.5,2.5,61)]
def sing(b,m,t,d,g,horned):
    f=hz(m);d+=.35
    if horned:
        for ct in(-4,5):
            x=tone(f,d,[1,.75,.5,.3,.17,.1,.05,.03],.004,ct);put(horn,t,x*env(len(x),.09,.4),g*.5,.25)
    else:
        for ct,p in((-9,-.6),(-3,-.2),(4,.25),(10,.6)):
            am=[(.25/h+np.exp(-((h*f-720)/260)**2)+.55*np.exp(-((h*f-1150)/260)**2)+.12*np.exp(-((h*f-2800)/500)**2))/h**.35 for h in range(1,17)]
            x=tone(f,d,am,.0065,ct+rng.normal()*2,4.9+rng.random()*.6,.25);put(choir,t,x*env(len(x),.22,.5),g*.25,p)
for b,q,d,m in mel:sing(b,m,(8+b)*BAR+q*BEAT,d*BEAT,.34,True)
for b,q,d,m in [e for e in mel if e[0]<6]+end:
    sing(b,m,(16+b)*BAR+q*BEAT,d*BEAT,.36*(1 if b<6 else .8),True);sing(b,m+12,(16+b)*BAR+q*BEAT,d*BEAT,.3*(1 if b<6 else .7),False)
# A distant choir answers in the first section too.
for b,m in((2,69),(3,67),(6,70),(7,69)):sing(b,m,b*BAR,BAR*.96,.17,False)
def taiko(g,low=1):
    n=int(1.5*SR);u=np.arange(n)/SR;f=52*low+70*np.exp(-u*26);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-u*3.6)
    x+=.35*np.sin(2*np.pi*np.cumsum(f*1.62)/SR)*np.exp(-u*9);k=lowpass(rng.normal(size=n),900)*np.exp(-u*42)*2.2;return np.tanh((x+k)*1.3)*g
for b in range(24):
    s=section(b);p=[[(0,.5)] if b%4==0 else [],[(0,.75),(2.5,.36),(3.5,.45)],[(0,1),(.75,.45),(1.5,.6),(2,.8),(3,.5),(3.5,.62)] if b<22 else [(0,.7)]][s]
    for q,g in p:put(drum,b*BAR+q*BEAT,taiko(g,1 if q in(0,2) else 1.18),.62,(-.25 if q%1 else .1))
for b,g in((8,.10),(16,.2)):
    d=2*BAR;n=int(d*SR);u=np.linspace(0,1,n);x=highpass(lowpass(rng.normal(size=n),5200),900)*u**3.2;put(air,b*BAR-d,x,g,0)
    n=int(4*SR);u=np.arange(n)/SR;x=highpass(lowpass(rng.normal(size=n),7500),1400)*np.exp(-u*1.5);put(air,b*BAR,x,g*.9,0)
def hall(b,sec=3.4,fc=4200,seed=1):
    r=np.random.default_rng(seed);n=int(sec*1.6*SR);u=np.arange(n)/SR;out=np.zeros_like(b)
    for ch in(0,1):
        ir=np.zeros(N);k=r.normal(size=n)*10**(-3*u/sec)*np.minimum(1,u/.03);ir[int(.022*SR):int(.022*SR)+n]=k;ir=lowpass(ir,fc,1);ir=highpass(ir,140);ir/=np.sqrt((ir**2).sum())
        out[ch]=np.fft.irfft(np.fft.rfft(b[ch]*.8+b[1-ch]*.2)*np.fft.rfft(ir),N)
    return out
def fit(b,r):return b*r/np.sqrt((b**2).mean())
def loud(b,r):  # level while sounding, not over silence
    e=np.sqrt((b**2).mean(0));return b*r/np.sqrt((b[:,e>e.max()*.05]**2).mean())
stems={'pads':(loud(pads,.075),.35),'strs':(loud(strs,.06),.3),'bells':(loud(bells,.05),.75),'horn':(loud(horn,.062),.5),'choir':(loud(choir,.05),.8),'drum':(loud(drum,.13),.35),'air':(loud(air,.02),.5)}
dry=sum(b for b,_ in stems.values());send=sum(b*w for b,w in stems.values())
mix=dry*.8+hall(send)*.85;mix=highpass(mix,32);mix=np.tanh(mix/np.quantile(abs(mix),.9995)*.95)*.82
pad=int(.2*SR);full=np.concatenate([mix[:,-pad:],mix,mix[:,:pad]],1)
w=wave.open(sys.argv[1]+'/music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((full.T*32767).astype('<i2').tobytes());w.close()
print('loop',N/SR,'rms by section dB',[round(20*np.log10(np.sqrt((mix[:,i*N//3:(i+1)*N//3]**2).mean())),1) for i in range(3)],'peak',abs(mix).max(),'seam',abs(mix[:,0]-mix[:,-1]).max())
