# Sounds of the personal skills, synthesised from scratch (no recordings). One file; each clip starts on a known second.
# Usage: python3 skillsound.py <folder>, then ffmpeg -i skill.wav -b:a 56k skill-vN.mp3 (needs numpy). Copy the printed times to skillClips in sound.js.
import sys,wave,json,numpy as np
SR=44100;pi=np.pi;rng=np.random.default_rng(5);T=lambda d:np.arange(int(d*SR))/SR
def lp(x,fc,o=2):f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(np.fft.rfft(x)/(1+(f/fc)**(2*o))**.5,len(x))
def hp(x,fc,o=2):f=np.fft.rfftfreq(len(x),1/SR);f[0]=1e-6;return np.fft.irfft(np.fft.rfft(x)/(1+(fc/f)**(2*o))**.5,len(x))
def noise(d):return rng.normal(size=int(d*SR))
def new(d):return np.zeros(int(d*SR))
def add(b,t,s,g=1):i=int(t*SR);n=min(len(s),len(b)-i);b[i:i+max(0,n)]+=s[:max(0,n)]*g;return b
def ring(f,d,parts,att=.0015):u=T(d);return sum(a*np.sin(2*pi*f*r*u+rng.random()*6.28)*np.exp(-u*q) for r,a,q in parts if f*r<18000)*np.minimum(1,u/att)
def room(x,sec,wet,fc=6000):
    n=int(sec*1.2*SR);u=np.arange(n)/SR;ir=lp(rng.normal(size=n)*10**(-3*u/sec),fc,1);ir/=np.sqrt((ir**2).sum());k=1<<int(np.ceil(np.log2(len(x)+n)));return x+wet*np.fft.irfft(np.fft.rfft(x,k)*np.fft.rfft(ir,k),k)[:len(x)]
def sweep(d,f0,f1,shape,wide=.55,f2=None):  # a moving band of noise; f2: comes back to this
    n=int(d*SR);out=np.zeros(n+2048);x=rng.normal(size=n+2048);h=2048;w=np.hanning(h);f=np.fft.rfftfreq(h,1/SR)
    for i in range(0,n,h//4):
        p=i/n;fc=f0*(f1/f0)**p if f2 is None else (f0*(f1/f0)**(2*p) if p<.5 else f1*(f2/f1)**(2*p-1));out[i:i+h]+=np.fft.irfft(np.fft.rfft(x[i:i+h]*w)*np.exp(-(np.log2(np.maximum(f,1)/fc)/wide)**2),h)*w
    out=out[:n]/abs(out[:n]).max();return out*shape(np.linspace(0,1,n))
def drum(d,f,drop,q,click=1.):u=T(d);x=np.sin(2*pi*np.cumsum(f+drop*np.exp(-u*30))/SR)*np.exp(-u*q);return np.tanh(1.6*(x+lp(noise(d),1500)*np.exp(-u*60)*click))
def tone(f,d,a=.01,q=6,k=8,s=1.3,vib=0,wob=5.5):  # f: pitch or a curve of pitch
    u=T(d);f=np.broadcast_to(f,u.shape)*(1+vib*np.sin(2*pi*wob*u));ph=2*pi*np.cumsum(f)/SR;return sum(np.sin(j*ph+j)/j**s for j in range(1,k+1))*np.minimum(1,u/a)*np.exp(-u*q)
def click(d,lo,hi,q):u=T(d);return hp(lp(noise(d),hi),lo)*np.exp(-u*q)
def pluck(f,d,bright=.5):  # a string: a short noise going round and dying away
    n=int(SR/f);b=lp(rng.normal(size=4*n),f*14*bright+800)[:n];out=np.empty(int(d*SR));
    for i in range(0,len(out),n):m=min(n,len(out)-i);out[i:i+m]=b[:m];b=.5*(b+np.roll(b,1))*.996
    return out/abs(out).max()
def shape(*p):  # corner points of loudness: (part of the length, level)...
    xs,ys=zip(*p);return lambda v:np.interp(v,xs,ys)
def shimmer(d,g=1):return g*hp(noise(d),6500)*np.sin(pi*np.linspace(0,1,int(d*SR))**.5)**2
hz=lambda m:440*2**((m-69)/12);glint=lambda f,d=.09,q=30:ring(f,d,[(1,1,q),(1.002,.35,q*1.2),(2.01,.08,q*2)],.003)
bell=[(.5,.5,2.2),(1,1,3),(1.19,.6,4),(1.5,.35,5),(2,.7,5),(2.74,.4,7),(3.76,.22,10),(5.1,.12,15)];plate=[(1,1,6),(1.58,.8,7),(2.24,.7,9),(2.92,.55,11),(3.9,.4,14),(5.1,.3,18),(6.7,.2,24)];wood=[(1,1,42),(1.71,.55,55),(2.63,.4,70)];mallet=[(1,1,11),(3.93,.35,30),(9.2,.1,60)];soft=[(1,1,4),(2,.4,6),(3.01,.2,9),(4.2,.1,14)]
C={}
def clip(name,x,sec=.6,wet=.22,fc=6500):C[name]=room(x,sec,wet,fc)
# Metal: a shield struck; a blade; a church bell.
x=new(.85);add(x,0,drum(.4,82,120,13,1.6),.75);add(x,0,ring(392,.85,plate),.5);add(x,0,ring(523,.7,plate),.22);add(x,0,click(.06,1800,9000,70),.5);clip('shield',x,.8,.25)
x=new(.62);add(x,0,sweep(.2,900,6500,shape((0,0),(.55,1),(1,0)),.6),.9);add(x,.13,ring(2350,.48,[(1,1,9),(1.51,.8,11),(2.36,.6,14),(3.4,.4,19)]),.2);add(x,.13,click(.05,2500,11000,80),.6);add(x,.13,drum(.2,110,90,22,.6),.4);clip('slash',x,.5,.2,8000)
x=new(.98);add(x,0,ring(587,.98,bell),.7);add(x,0,ring(880,.9,bell),.28);add(x,0,click(.02,2000,8000,160),.4);clip('bell',x,1.1,.32,7000)
# Air: a gust, steam, "shh".
x=new(.85);add(x,0,sweep(.8,420,1900,shape((0,0),(.4,1),(.7,.6),(1,0)),.5,600),.9);add(x,.1,sweep(.65,2600,5200,shape((0,0),(.45,1),(1,0)),.35,3000),.22);clip('wind',x,.8,.25)
x=new(.95)
for i in range(4):add(x,.115*i,sweep(.15,500+90*i,1500,shape((0,0),(.12,1),(1,0)),.9),.75+.08*i)
add(x,.32,sweep(.6,3500,6500,shape((0,0),(.15,1),(1,0)),.8),.4)
for f in(622,740,932):add(x,.36,tone(f,.55,.05,4.2,4,1.5,.006),.11)
add(x,0,drum(.5,55,40,7,.6),.5);clip('steam',x,.8,.24)
x=new(.62);add(x,0,sweep(.4,4200,5600,shape((0,0),(.18,1),(.7,.8),(1,0)),.42),1);add(x,.36,glint(2349,.26,12),.28);add(x,.4,glint(3520,.22,14),.16);clip('hush',x,.5,.2,9000)
# Blows: a shell, an axe, a comic bang, a double shot, a hunting rifle.
x=new(.95);n=T(.9);r=noise(.9)*np.exp(-n*5.2);r=lp(r,2600)*np.exp(-n*3)+lp(r,420,3)*2.2;add(x,.004,np.tanh(1.5*r/abs(r).max()),.95);add(x,0,drum(.8,44,130,5,2.4),1)
for t in np.sort(rng.random(16))*.5+.12:add(x,t,click(.03,900,5000,150),.16*rng.random()+.05)
clip('boom',x,.9,.26,4500)
x=new(.85);add(x,0,sweep(.13,500,2600,shape((0,0),(.85,1),(1,0)),.6),.45);add(x,.11,drum(.7,46,150,6.5,2.6),1);add(x,.11,click(.18,700,6500,26),.6);add(x,.115,ring(236,.4,plate),.16)
for t in np.sort(rng.random(12))*.4+.2:add(x,t,click(.035,600,3600,120),.22*rng.random()+.05)
clip('slam',x,.7,.25,4500)
x=new(.62);u=T(.5);add(x,0,np.tanh(2.2*tone(np.interp(u,[0,.05,.5],[520,196,70]),.5,.002,9,14,.9)),.75);add(x,0,click(.16,500,7000,28),.8);add(x,0,drum(.45,62,160,9,2),.8);clip('bang',x,.4,.18)
x=new(.5)
for t,f in((0,1),(.115,1.13)):u=T(.12);add(x,t,np.sin(2*pi*np.cumsum(230*f+900*np.exp(-u*75))/SR)*np.exp(-u*32),.8);add(x,t,click(.07,1200,9000,62),.75)
add(x,.13,glint(2637,.3,13),.14);clip('pistol',x,.4,.2)
x=new(.68);add(x,0,click(.05,900,12000,70),1);add(x,0,drum(.35,95,220,14,2),.7);add(x,.012,sweep(.45,3800,1100,shape((0,.9),(.2,.45),(1,0)),.8),.42);add(x,.03,glint(2093,.45,8),.16);add(x,.06,glint(2637,.45,8),.13);clip('rifle',x,.9,.34)
# Strings and voices.
x=new(.6);add(x,0,pluck(147,.32,.9)*np.exp(-T(.32)*9),.7);add(x,.0,sweep(.16,1500,5200,shape((0,.4),(.3,1),(1,0)),.5),.55);add(x,.15,ring(480,.2,wood),.42);add(x,.15,click(.03,1500,8000,130),.4);clip('bow',x,.4,.2)
x=new(.98)
for i,m in enumerate((74,78,81,86,90)):add(x,.055*i,pluck(hz(m),.8,.55)*np.exp(-T(.8)*4),.42);add(x,.055*i,ring(hz(m),.7,soft),.16)
add(x,.18,shimmer(.7,.05));clip('chime',x,1,.3,8000)
x=new(1);u=T(1);voice=0
for m in(62,66,69,74):
    f=hz(m);ph=2*pi*np.cumsum(f*(1+.004*np.sin(2*pi*5.2*u+m)))/SR
    voice=voice+sum(np.sin(j*ph+j)*(np.exp(-((j*f-720)/170)**2)+.55*np.exp(-((j*f-1150)/200)**2)+.2*np.exp(-((j*f-2700)/420)**2)+.03) for j in range(1,int(4200/f)))
add(x,0,voice*np.interp(u,[0,.13,.6,1],[0,1,.7,0]),.3);clip('choir',x,1.2,.4)
# Stone, wood, earth.
x=new(.8);add(x,0,drum(.3,120,150,18,1.2),.7)
for f,g in((410,.6),(655,.5),(930,.35)):add(x,0,ring(f,.2,[(1,1,34),(1.63,.5,46),(2.7,.3,60)]),g)
add(x,0,click(.12,900,6500,42),.8)
for t in np.sort(rng.random(11))**1.3*.5+.09:f=500+900*rng.random();add(x,t,ring(f,.08,[(1,1,60),(1.7,.5,80)]),.3*rng.random()+.08);add(x,t,click(.02,1200,5000,170),.25*rng.random()+.05)
clip('stone',x,.6,.24,5000)
x=new(.7)
for i,f in enumerate((640,590,540,490,440)):add(x,.085*i,ring(f,.14,wood),.7);add(x,.085*i,drum(.1,130,60,38,.8),.4)
clip('stairs',x,.4,.2)
x=new(.72)
for t in np.sort(rng.random(22)**.8)*.34:add(x,t,click(.022,2400,8500,210),.4*rng.random()+.15)
add(x,.3,drum(.3,105,50,17,.5),.55);add(x,.34,ring(hz(69),.35,mallet),.3);add(x,.42,ring(hz(76),.3,mallet),.3);clip('grain',x,.5,.2)
# Water, colour, fire.
def drop(f,d=.13):u=T(d);return np.sin(2*pi*np.cumsum(f*(1+1.1*u/d))/SR)*np.sin(pi*np.minimum(1,u/d))**.6*np.exp(-u*16)
x=new(.8)
for t,f,g in((0,520,.9),(.1,760,.75),(.17,610,.6),(.29,980,.6),(.4,820,.4)):add(x,t,drop(f),g)
add(x,.02,sweep(.55,1400,700,shape((0,0),(.15,1),(1,0)),.7),.2);add(x,.12,glint(1976,.5,7),.08);clip('water',x,.8,.32)
x=new(.98);add(x,0,sweep(.9,260,1500,shape((0,0),(.3,.8),(.42,1),(1,0)),.9,380),1);add(x,.28,sweep(.65,3200,5600,shape((0,0),(.12,1),(1,0)),.8),.42);add(x,.27,drum(.5,58,50,9,.8),.55);clip('wave',x,.7,.22)
x=new(.55);u=T(.3);add(x,0,np.sin(2*pi*np.cumsum(np.interp(u,[0,.06,.3],[150,420,95]))/SR)*np.exp(-u*13),.8);add(x,0,lp(noise(.3),1700)*np.exp(-u*17)*(1+.8*np.sin(2*pi*38*u)),.7);add(x,.13,drop(330,.12),.55);add(x,.22,drop(270,.12),.4);clip('paint',x,.35,.16,4500)
x=new(.95);u=T(.95);r=lp(noise(.95),900,1)*(1+.5*lp(noise(.95),14)*9);r/=abs(r).max();add(x,0,r*np.interp(u,[0,.16,.45,.95],[0,1,.6,0]),1);add(x,0,sweep(.5,240,1300,shape((0,0),(.5,1),(1,0)),.8),.55)
for t in np.sort(rng.random(26))*.75+.08:add(x,t,click(.012,1500,9000,330),.5*rng.random()+.12)
clip('fire',x,.5,.16)
# Paper, brush, print, scissors, camera, clockwork.
x=new(.55);u=T(.42);r=hp(lp(noise(.42),7000),1300)*(.25+np.clip(np.sin(2*pi*(17*u+14*u*u)),0,1)**1.5)*np.interp(u,[0,.05,.42],[0,1,.25]);add(x,0,r/abs(r).max(),.9);add(x,.36,click(.1,700,6000,48),.8);add(x,.36,drum(.12,170,60,32,.8),.35);clip('paper',x,.35,.16)
x=new(.62)
for t,d,f in((0,.2,2300),(.16,.19,3000),(.31,.27,2600)):r=sweep(d,f,f*1.5,shape((0,0),(.25,1),(.75,.8),(1,0)),.7);add(x,t,r*(1+.7*lp(noise(d),190)*2.4),.8)
clip('brush',x,.35,.15)
x=new(.62)
for i in range(4):add(x,.095*i,drum(.16,150-9*i,90,26,1.6),.75);add(x,.095*i,click(.05,1000,6000,85),.6);add(x,.095*i+.02,click(.07,3000,9000,60),.22)
clip('stamp',x,.35,.16)
x=new(.5)
for t,g in((0,.85),(.17,1)):add(x,t,sweep(.085,3000,7800,shape((0,0),(.8,1),(1,0)),.6),.6*g);add(x,t+.075,ring(3300,.2,[(1,1,26),(1.42,.8,32),(2.1,.6,40)]),.36*g);add(x,t+.075,click(.02,3000,12000,190),.6*g)
clip('snip',x,.3,.14,9000)
x=new(.52)
for t,f,g in((0,1500,.9),(.018,2300,.6),(.092,1150,1),(.108,1900,.6)):add(x,t,ring(f,.06,[(1,1,95),(1.9,.7,120),(3.1,.5,150)]),.5*g);add(x,t,click(.022,1500,10000,230),g)
u=T(.36);add(x,.13,np.sin(2*pi*np.cumsum(np.interp(u,[0,.36],[5200,7600]))/SR)*np.sin(pi*u/.36)**2,.05);add(x,0,drum(.12,140,40,36,.4),.35);clip('shutter',x,.35,.16)
x=new(.75);t=0
for i in range(11):add(x,t,ring(900+(i%2)*260,.05,[(1,1,110),(2.3,.7,140),(3.7,.4,170)]),.55);add(x,t,click(.012,2000,9000,330),.6);t+=.074-.0036*i
u=T(.62);add(x,0,np.tanh(3*np.sin(2*pi*np.cumsum(np.interp(u,[0,.62],[58,96]))/SR))*np.interp(u,[0,.1,.5,.62],[0,1,1,0]),.17);add(x,t,ring(1568,.2,[(1,1,14),(2.76,.5,19)]),.4);clip('machine',x,.4,.16)
x=new(.98)
for t,f in((0,1250),(.24,930)):add(x,t,ring(f,.12,wood),.75);add(x,t,click(.012,2500,9000,300),.6)
u=T(.62);g=np.interp(u,[0,.1,.62],[1046,1046,392]);add(x,.36,sum(a*np.sin(2*pi*np.cumsum(g*r)/SR)*np.exp(-u*q) for r,a,q in((1,1,3),(2.01,.4,4.5),(2.98,.25,6)))*np.minimum(1,u/.004),.5);clip('clock',x,.9,.3)
# Glass, geometry, notes, dots, stars, neon.
x=new(.85)
for i in range(13):t=.0 if i<4 else rng.random()**1.5*.38;f=2100*2**(rng.random()*1.9);add(x,t,ring(f,.4,[(1,1,13+9*rng.random()),(1.53,.5,22),(2.41,.3,30)]),.32*(1-.8*t))
add(x,0,click(.05,2600,12000,85),.45);clip('glass',x,.8,.28,9500)
x=new(.62)
for i,m in enumerate((76,83,88,95)):add(x,.062*i,ring(hz(m),.22,[(1,1,17),(3,.18,28)]),.5);add(x,.062*i,click(.008,3000,9000,420),.35)
u=T(.4);add(x,0,hp(lp(noise(.4),5200),2400)*(.6+.4*np.sin(2*pi*27*u))*np.interp(u,[0,.05,.3,.4],[0,1,.7,0]),.13);clip('grid',x,.5,.2)
x=new(.85)
for t,m,g in((0,48,.75),(0,60,.45),(.085,67,.5),(.17,76,.6),(.17,71,.3)):add(x,t,tone(hz(m),.68,.004,5,7,1.5),g*.34);add(x,t,ring(hz(m)*2,.3,mallet),g*.16)
clip('note',x,.8,.28)
x=new(.72)
for i,m in enumerate((77,81,84,79,86,89,84,93)):add(x,.052*i,ring(hz(m),.3,mallet),.55);add(x,.052*i,click(.006,1800,7000,480),.25)
clip('dots',x,.5,.22)
x=new(1)
for i in range(18):p=i/17;add(x,.035*i,glint(hz((86,90,93,98,102,105)[i*5%6]),.32,9),.42*(1-.45*p))
add(x,0,sweep(.75,900,5200,shape((0,0),(.5,1),(1,0)),.45),.13);add(x,.5,ring(hz(74),.5,soft),.2);clip('star',x,1.1,.34,9000)
x=new(.62)
for i,f in enumerate((440,554,740)):u=T(.13);add(x,.125*i,np.tanh(2.4*tone(f*(1+.05*np.sin(2*pi*31*u)),.13,.004,9,10,1)),.42)
add(x,.25,shimmer(.35,.08));clip('zap',x,.35,.16)
# Light rises; something falls; drums for a dance.
x=new(.95);u=T(.92)
for m,g in((50,.5),(62,.6),(66,.45),(69,.5),(74,.35)):
    f=hz(m);add(x,0,sum(np.sin(2*pi*f*j*u+j)/j*np.exp(-j*f/(500+3600*np.minimum(1,u/.35))) for j in range(1,13))*np.interp(u,[0,.32,.5,.92],[0,1,.75,0]),g*.4)
add(x,.18,shimmer(.7,.09));add(x,.3,glint(hz(86),.55,6),.14);clip('light',x,1,.32,8000)
x=new(.78);u=T(.27);add(x,0,np.sin(2*pi*np.cumsum(np.interp(u,[0,.27],[1500,430]))/SR)*np.interp(u,[0,.03,.22,.27],[0,1,.8,0]),.34);add(x,.26,drum(.4,74,140,11,2),1);add(x,.26,ring(300,.2,wood),.5);u=T(.3);add(x,.3,np.sin(2*pi*np.cumsum(210+60*np.sin(2*pi*13*u)*np.exp(-u*7))/SR)*np.exp(-u*11),.3);clip('drop',x,.4,.18)
x=new(.85)
for t,f,g in((0,84,1),(.15,128,.65),(.25,128,.6),(.36,84,.95)):add(x,t,drum(.32,f,50,12,1.2),g*.85);add(x,t,ring(f*2.3,.1,[(1,1,40),(1.6,.5,55)]),.2*g)
for t in(.075,.15,.25,.36,.43):add(x,t,click(.09,5200,12000,42),.24)
clip('drum',x,.5,.2)
# Under the skill of a finished artist of cost 4 or 5: a breath in, one deep blow and light above it.
x=new(1.35);add(x,0,sweep(.3,260,1900,shape((0,0),(.9,1),(1,0)),.6),.42);add(x,.2,drum(1.1,41,120,4.2,1.8),1)
u=T(1.1)
for m,g in((38,.5),(45,.42),(50,.36),(57,.3),(62,.2)):f=hz(m);add(x,.2,sum(np.sin(2*pi*f*j*u+j)/j**1.1*np.exp(-j*f/1300) for j in range(1,12))*np.minimum(1,u/.03)*np.exp(-u*3.2),g*.34)
add(x,.24,shimmer(.9,.1));add(x,.26,glint(hz(93),.8,5),.12);add(x,.3,glint(hz(98),.8,5),.09);clip('grand',x,1.2,.34,7000)
# One loudness for all: the loudest tenth of a second, weighed roughly the way ears do.
def loud(x):y=.35*hp(x,120)+.75*hp(x,320)+.5*hp(x,2200);w=int(.1*SR);e=np.convolve(y*y,np.ones(w)/w,'same');return np.sqrt(e.max())
full=[];at={};pos=.1
for k,x in C.items():
    n=len(x);x=x*.24/loud(x);p=abs(x).max();x=np.tanh(x/.9)*.9 if p>.9 else x;f=int(.07*SR);x[-f:]*=np.linspace(1,0,f)**1.5
    at[k]=[round(float(pos),2),round(n/SR,2)];full.append((pos,x));pos=np.ceil((pos+n/SR+.08)*20)/20
b=np.zeros(int((pos+.1)*SR))
for t,x in full:add(b,t,x)
w=wave.open(sys.argv[1]+'/skill.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(b,-1,1)*32767).astype('<i2').tobytes());w.close()
json.dump(at,open(sys.argv[1]+'/skill.json','w'));print(len(at),round(pos,1),json.dumps(at,separators=(',',':')).replace('"',''))
