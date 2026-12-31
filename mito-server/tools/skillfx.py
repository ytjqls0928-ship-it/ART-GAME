# Light shapes for the personal skills. Every shape is computed here; no picture is copied or traced.
# White means light: skillfx.js gives each artist a color. Usage: python3 skillfx.py <folder> (needs numpy and Pillow).
import sys, json, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
rng=np.random.default_rng(7);pi=math.pi;S={}
def grid(n):
    a=(np.arange(n)+.5)/n*2-1;x,y=np.meshgrid(a,a);return x,y,np.hypot(x,y),np.arctan2(y,x)
def step(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lattice(u,v,pu,pv,seed):  # value noise that repeats every pu, pv
    g=np.random.default_rng(seed).random((pv,pu));i=np.floor(u).astype(int);j=np.floor(v).astype(int);f=u-i;h=v-j;f=f*f*(3-2*f);h=h*h*(3-2*h)
    a=lambda p,q:g[(j+q)%pv,(i+p)%pu];return (a(0,0)*(1-f)+a(1,0)*f)*(1-h)+(a(0,1)*(1-f)+a(1,1)*f)*h
def fbm(u,v,pu,pv,seed,o=4):
    s=0;k=0
    for n in range(o):w=.5**n;s=s+w*lattice(u*2**n,v*2**n,pu*2**n,pv*2**n,seed+n);k+=w
    return s/k
def around(r,th,a,b,seed,o=4):  # noise bent into a circle: a cells around, b outward
    return fbm((th/(2*pi)+.5)*a,r*b,a,64,seed,o)
def flat(n,a,b,seed,o=4):x,y,_,_=grid(n);return fbm((x+1)*a/2,(y+1)*b/2,64,64,seed,o)
def blur(m,s):
    if s<=0:return m
    k=int(s*3)+1;t=np.arange(-k,k+1);g=np.exp(-t*t/(2*s*s));g/=g.sum();n=m.shape
    f=lambda a:np.fft.irfft(np.fft.rfft(np.pad(a,((0,0),(k,k))),axis=1)*np.fft.rfft(g,a.shape[1]+2*k),a.shape[1]+2*k,axis=1)[:,2*k:2*k+a.shape[1]]
    return f(f(m).T).T
class Pen:  # draws in -1..1 at three times the size
    def __init__(s,n):s.n=n*3;s.im=Image.new('L',(s.n,s.n));s.d=ImageDraw.Draw(s.im)
    def q(s,p):return [((a+1)*s.n/2,(b+1)*s.n/2) for a,b in p]
    def poly(s,p,v=1):s.d.polygon(s.q(p),fill=int(255*v));return s
    def line(s,p,w=.03,v=1):
        q=s.q(p);w=w*s.n/2;s.d.line(q,fill=int(255*v),width=max(1,round(w)),joint='curve')
        for a,b in (q[0],q[-1]):s.d.ellipse((a-w/2,b-w/2,a+w/2,b+w/2),fill=int(255*v))
        return s
    def dot(s,a,b,r,v=1):
        (a,b),=s.q([(a,b)]);r=r*s.n/2;s.d.ellipse((a-r,b-r,a+r,b+r),fill=int(255*v));return s
    def out(s):n=s.n//3;return np.asarray(s.im,float).reshape(n,3,n,3).mean((1,3))/255
def lit(m,near=.012,far=.05,a=.55,b=.45):  # a drawn shape that glows
    n=m.shape[0];return np.clip(m+a*blur(m,near*n)+b*blur(m,far*n),0,1.6)
def ell(r1,r2=None,a=0,b=2*pi,n=90,cx=0,cy=0):r2=r1 if r2 is None else r2;return [(cx+r1*math.cos(t),cy+r2*math.sin(t)) for t in np.linspace(a,b,n)]
def turn(p,t,cx=0,cy=0,k=1):c,s=math.cos(t),math.sin(t);return [(cx+k*(a*c-b*s),cy+k*(a*s+b*c)) for a,b in p]
B,L=256,128
# --- energy
x,y,r,th=grid(B);edge=step(1,.9,r)
n1=around(r,th,7,5,1);n2=around(r,th,18,9,5)
t=n1*.62+n2*.38;d=(r-.7)/.16;S['ring']=np.clip(step(.46,.86,t+.30*np.exp(-d*d)-.55*np.abs(d)**1.5*.5)*np.exp(-d*d*.55)*1.35+np.exp(-((r-.7)/.03)**2)*(.35+.9*n1),0,1.4)*edge
S['halo']=(np.exp(-((r-.88)/.014)**2)+.32*np.exp(-np.abs(r-.88)/.07)+.13*step(.2,.88,r)*(r<.88))*step(1,.93,r)
w=sum(np.exp(-((r-c)/s)**2)*g for c,s,g in((.2,.03,.55),(.4,.026,.8),(.62,.022,1),(.82,.018,.7)));S['ripple']=w*step(.18,.62,around(r,th,5,3,20)+.12)*1.15*edge+.1*np.exp(-r*r*5)
def blade(ax,ay,a,l,w):  # one tapering blade of light from (ax,ay), full at its root
    u=((x-ax)*math.cos(a)+(y-ay)*math.sin(a))/l;v=np.abs(-(x-ax)*math.sin(a)+(y-ay)*math.cos(a));return np.clip(1-v/(w*np.clip(1-u,0,1)+1e-4),0,1)**.7*(u>=0)*(u<1)*np.clip(1-u,0,1)**.55
sp=np.random.default_rng(3);m=np.zeros((B,B))
for i in range(30):
    a=2*pi*(i+sp.random()*.7)/30;k=i%5==0;l=(.82+.16*sp.random()) if k else .28+.38*sp.random();m=np.maximum(m,blade(0,0,a,l,(.075 if k else .03)+.02*sp.random())*(1.15 if k else .8))
S['burst']=np.clip(m+.35*blur(m,6)+np.exp(-(r/.15)**2)*1.25+.30*np.exp(-(r/.34)**2),0,1.3)*edge
q=np.random.default_rng(31);S['rays']=np.zeros((B,B))
for i in range(17):
    a=2*pi*(i+q.random()*.6)/17;w=.05+.09*q.random();o=np.abs(np.mod(th-a+pi,2*pi)-pi);S['rays']+=np.exp(-(o/w)**2)*(.35+.75*q.random())*step(.55+.45*q.random(),.12,r)
S['rays']=np.clip(S['rays'],0,1)*step(.02,.16,r)*1.05+.5*np.exp(-(r/.16)**2)
S['glow']=np.exp(-(r/.42)**2)*step(1,.75,r)
S['dusk']=(.08+.92*step(.03,.32,r))*step(1,.4,r)  # darkness that leaves the middle lit
f=flat(B,5,5,40,5);f2=flat(B,9,9,44,4);S['smoke']=np.clip((step(.95,.1,r+.55*(f-.5))*(.42+1.25*f*f2*1.6))**1.25,0,1)
def puffs(seed,k):
    q=np.random.default_rng(seed);m=np.zeros((B,B));h=np.full((B,B),-9.)
    for i in range(k):
        a=q.random()*2-1;cx=a*.62;cy=.22-.34*(1-a*a)*q.random()-.05*q.random();R=.17+.17*q.random()*(1-abs(a)*.6);dd=np.hypot(x-cx,(y-cy)*1.12)
        s=np.clip(1-dd/R,0,1)**.5;l=s*(.5+.5*np.clip((-(y-cy)*.9-(x-cx)*.35)/R,-1,1));m=np.maximum(m,step(0,.35,s)*(.28+.72*l))
    return blur(m,2.2)*step(.5,.22,y)*(.75+.75*f)*1.25
S['cloud']=np.clip(puffs(12,26),0,1)
# A blow drawn through the air: a white rim, hairs of light behind it, thick near the leading tip (below) and falling to pieces where it began.
c=np.hypot(x+.2,y);o=np.arctan2(y,x+.2);u=np.clip((o+1.2)/2.4,0,1);w=np.sin(pi*u**1.45);R=1.02;d=(R-c)/(.60*w**1.05+1e-3);g=fbm((o+1.4)*2.2,(c+.2)*22,64,64,50,3);k=np.clip(1-d,0,1)
o2=np.arctan2(y-.06,x+.62);w2=np.clip(1-((o2-.16)/.72)**2,0,1);c2=.75*np.exp(-((np.hypot(x+.62,y-.06)-1.12)/(.004+.016*w2))**2)*step(0,.3,w2)  # a thinner echo inside
h=step(.08,.5,u+.8*(around(c*3,o,17,11,55,3)-.5))*step(0,.1,w);rim=step(-.012,.014,R-c);S['slash']=np.clip((k**1.5*(.14+1.5*step(.36,.70,g))+1.3*np.exp(-(np.maximum(d-.13,0)/.13)**2)+c2)*rim*h+.45*np.exp(-np.maximum(c-R,0)/.05)*(1-rim)*w**1.3*h,0,1.3)*step(1,.96,np.maximum(np.abs(x),np.abs(y)))
g=fbm((x+1)*1.6,(y+1)*26,64,64,60,3);b=1-np.abs(y+.06*np.sin(x*2.2))/(.42*(1-.25*np.abs(x)**3));S['stroke']=np.clip(step(0,.25,b)*step(.98,.72,np.abs(x)+.35*(g-.5))*(.25+1.25*step(.30,.72,g+.16*(1-x))),0,1.1)
S['streak']=np.exp(-(y/(.035+.05*(1-np.abs(x))))**2)*step(1,.2,np.abs(x))*(.45+.55*step(-1,.7,x))*1.25
# Light in flight: a pointed head with a white heart, hairs along the tail and two strands winding round it.
t=np.clip((x+.99)/1.93,0,1);w=.235*(t/.74)**1.9*(np.clip(1-t,0,1)/.26)**.62+1e-4;q=y/w;b=np.clip(1-q*q,0,1);g=fbm((x+1)*2.0,(q+4)*4.4,64,64,300,3);f=t/.74
S['comet']=np.clip(b**.8*(.10+1.0*step(.34,.70,g+.16*f))*np.clip(f,0,1)**1.5*.85+.45*np.exp(-((np.abs(q)-.84)/.12)**2)*step(.30,.62,t)*step(1,.93,t)+1.3*np.exp(-(np.where(x<.52,(x-.52)/.42,(x-.52)/.22))**2-(y/(.012+.062*np.clip(f,0,1.2)**2))**2)
 +sum(.62*np.exp(-((y-v*.17*np.sin((x-.45)*5.6)*np.clip(1-f,0,1)**.35)/.010)**2)*step(-.98,-.62,x)*step(.42,.05,x) for v in(-1,1))+.24*np.exp(-(y/(.05+.2*t))**2-((x-.36)/.6)**2),0,1.3)*step(1,.95,np.maximum(np.abs(x),np.abs(y)))
# Three lights chasing each other round a circle, white at the head.
m=np.exp(-((r-.80)/.009)**2)*.15;g=fbm(np.mod(th/(2*pi)+.5,1)*22,r*40,22,64,320,2)
for i in range(3):
    v=np.mod(th-2*pi*i/3,2*pi)/(2*pi/3)/.95;f=np.clip(v,0,1);w=.006+.072*f**1.6*np.clip((1-v)/.10,0,1)**.55;lane=.80+.045*np.sin(f*pi)*(.4+g);q=(r-lane)/w
    m=np.maximum(m,np.where(v<1,np.exp(-q*q)*(.03+1.3*f**1.8)*(.60+.6*step(.3,.7,g)*(1-f)+.7*f),0))
S['orbit']=np.clip(m+.42*blur(m,5),0,1.3)*edge
# Light breaking out of the floor in a crown of blades, seen a little from above.
q=np.random.default_rng(12);m=np.zeros((B,B))
for i in range(58):
    a=2*pi*(i+.8*q.random())/58;f=math.sin(a);k=i%6==0;l=(1.05+.3*q.random()) if k else .22+.42*q.random();m=np.maximum(m,blade(.60*math.cos(a),.60+.19*f,-pi/2+math.cos(a)*(.60+.3*q.random()),l,(.060 if k else .036)+.02*q.random())*(1.15 if k else .95)*(.70+.30*(f+1)/2))
e=np.hypot(x/.62,(y-.60)/.20);S['crown']=np.clip(m*step(-1,-.7,y)+.32*blur(m,5)+.75*np.exp(-((e-1)/.07)**2)*step(-.3,.5,(y-.60)/.2)+.34*np.exp(-(e/.85)**2),0,1.3)*step(1,.9,np.abs(x))*step(1,.93,y)
q=np.random.default_rng(71);rr=np.full((B,B),.36);m=np.zeros((B,B))  # liquid thrown outward: a thin sheet, fingers and drops
for i in range(19):
    a=2*pi*(i+.55*q.random())/19;l=.16+.34*q.random()**1.3;w=.06+.05*q.random();o=np.abs(np.mod(th-a+pi,2*pi)-pi);rr=rr+l*np.exp(-(o/w)**2)
    c=.36+l+.07+.12*q.random();R=.016+.026*q.random();m=np.maximum(m,step(R,R*.5,np.hypot(x-c*math.cos(a),y-c*math.sin(a))));m=np.maximum(m,step(R*1.5,R*.9,np.hypot(x-(.34+l)*math.cos(a),y-(.34+l)*math.sin(a))))
m=np.maximum(m,step(.02,-.03,r-rr)*(.10+.95*step(.42,1.02,r/rr)));S['splash']=lit(m*(.8+.4*f),.006,.03,.2,.3)
S['beam']=np.exp(-(x/(.12+.26*(y+1)/2))**4)*step(-1,-.55,y)*step(1,.35,y)*(.55+.55*flat(B,15,2,80,3))*(.7+.3*np.exp(-(x/.1)**2))
# --- small bits
x,y,r,th=grid(L)
S['spark']=np.clip(np.exp(-np.abs(x)*26-np.abs(y)*3.6)+np.exp(-np.abs(y)*26-np.abs(x)*3.6)+np.exp(-(r/.12)**2),0,1.3)*step(1,.75,r)
S['dot']=step(.74,.6,r)*(.62+.38*step(.2,.72,r))+.25*np.exp(-(np.maximum(r-.62,0)/.14)**2)*(r>=.62)
S['pearl']=step(.78,.72,r)*(.34+.4*np.clip(1-np.hypot(x+.2,y+.24)/1.1,0,1)+.30*np.exp(-((r-.66)/.1)**2)*step(-.35,.6,y))+np.exp(-(np.hypot(x+.26,y+.3)/.15)**2)*.9
def shape(p,shade=lambda x,y:1,n=L,glow=.25):m=Pen(n).poly(p).out();X,Y,_,_=grid(n);return np.clip(m*shade(X,Y)+glow*blur(m,.04*n),0,1.3)
petal=[(math.sin(t)*.44*(1-.35*math.cos(t))*(1 if abs(t)>.25 else abs(t)/.25*.25+.75),-math.cos(t)*.8+(.16 if abs(t)<.25 else 0)*(1-abs(t)/.25)) for t in np.linspace(-pi,pi,80)]
S['petal']=shape(petal,lambda X,Y:.45+.45*np.clip(-Y,-1,1)+.2*np.exp(-(X/.08)**2)+.1)
leaf=lambda k:[(k*math.sin(t)*(1-math.cos(t)*.12),-math.cos(t)*.9) for t in np.linspace(0,2*pi,70)]
S['leaf']=shape(leaf(.3),lambda X,Y:np.clip(.55+.5*X/.3*np.sign(X)*.6,.35,1)-.42*np.exp(-(X/.025)**2)-.22*np.exp(-(np.modf((Y+2-np.abs(X)*1.2)*5)[0]-.5)**2/.012))
S['grain']=shape(leaf(.36),lambda X,Y:.42+.6*np.exp(-((X+.1)/.15)**2)-.28*np.exp(-((X-.05)/.03)**2)*step(-.7,-.3,Y)*step(.75,.4,Y))
fe=Pen(L);
for i in range(46):
    t=i/45;yy=.70-1.3*t;w=.36*math.sin(pi*min(1,.12+t*.93))**.7
    for s in(-1,1):
        if not(s==1 and .3<t<.36):fe.line([(0,yy),(s*w,yy-.2-.05*t)],.022,.45+.5*t)
S['feather']=np.clip(fe.line([(0,.92),(0,-.62)],.035,1).out()+.0,0,1);S['feather']=lit(S['feather'],.01,.04,.2,.25)
def shard(seed):
    q=np.random.default_rng(seed);k=7;p=[((.45+.45*q.random())*math.cos(2*pi*i/k),(.45+.45*q.random())*math.sin(2*pi*i/k)) for i in range(k)];c=(q.random()*.4-.2,q.random()*.4-.3);w=Pen(L)
    for i in range(k):
        a,b=p[i],p[(i+1)%k];mx,my=(a[0]+b[0])/2-c[0],(a[1]+b[1])/2-c[1];l=(-my-.45*mx)/math.hypot(mx,my);w.poly([a,b,c],.52+.42*l)
    return lit(w.out(),.008,.03,0,.18)
S['shard']=shard(5);S['shard2']=shard(11)
gm=[(-.5,-.62),(.5,-.62),(.85,-.2),(0,.85),(-.85,-.2)];w=Pen(L)
for a,b,c,v in((0,4,(-.32,-.2),.75),(0,1,(-.32,-.2),1),(1,(.32,-.2),(-.32,-.2),.85),(1,2,(.32,-.2),.55),(4,3,(-.32,-.2),.5),(3,(-.32,-.2),(.32,-.2),.95),(2,3,(.32,-.2),.35)):w.poly([gm[k] if isinstance(k,int) else k for k in(a,b,c)],v)
S['gem']=lit(w.out(),.01,.05,.1,.3)
q=np.random.default_rng(21);torn=[((.7+.18*q.random())*c*abs(math.cos(t))**-.0*max(-1,min(1,1.35*math.cos(t))),(.55+.14*q.random())*max(-1,min(1,1.35*math.sin(t)))) for t in np.linspace(0,2*pi,60) for c in(1,)]
S['scrap']=shape(torn,lambda X,Y:.6+.3*step(-.6,.7,X-Y)-.3*(np.abs(np.modf((Y+2)*4.4)[0]-.5)<.09)*(np.abs(X)<.48),glow=.15)
heart=[(.052*16*math.sin(t)**3,-.052*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in np.linspace(0,2*pi,90)]
S['heart']=shape(heart,lambda X,Y:.55+.35*np.clip(-Y,-.4,1)+.5*np.exp(-(np.hypot(X+.34,Y+.36)/.17)**2))
moon=Pen(L).dot(-.02,0,.76).out()*(1-Pen(L).dot(.31,-.12,.66).out());S['moon']=lit(moon*(.75+.25*step(.6,-.6,x)),.01,.07,.2,.35)
S['drop']=shape([(.40*math.sin(t)*(math.sin(t/2))**1.5,-.8*math.cos(t)) for t in np.linspace(0,2*pi,80)],lambda X,Y:.5+.4*np.clip(Y,-1,1)+.5*np.exp(-(np.hypot(X+.14,Y-.3)/.1)**2))
S['tri']=lit(Pen(L).poly([(0,-.8),(.8,.62),(-.8,.62)],.38).line([(0,-.8),(.8,.62),(-.8,.62),(0,-.8)],.05).out(),.01,.05,.2,.4)
S['plane']=lit(Pen(L).poly([(.92,0),(-.8,-.55),(-.42,0)],.95).poly([(.92,0),(-.42,0),(-.8,.5)],.55).poly([(.92,0),(-.42,0),(-.5,.26)],.32).out(),.008,.03,0,.18)
def letter(c):
    im=Image.new('L',(L*3,L*3));f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',330);ImageDraw.Draw(im).text((L*1.5,L*1.5),c,255,f,anchor='mm');a=np.asarray(im,float).reshape(L,3,L,3).mean((1,3))/255;return lit(a*(.72+.28*step(.7,-.7,y)),.01,.05,.1,.35)
S['D'],S['A']=letter('D'),letter('A')
fl=np.clip(1-np.abs(x+.16*np.sin(y*4.2+.6)*(1-y)*.5)/(.42*np.clip((1-((y-.32)/.62)**2)*(y>.32)+(y<=.32)*((y+.95)/1.27),0,1)**.9+1e-3),0,1)*(y>-.95)*(y<.94)
S['flame']=np.clip(fl**.65*(.42+.8*step(-.9,.55,y))*(.8+.4*flat(L,4,5,90,3)),0,1.25)
man=Pen(L).poly([(-.34,.92),(-.4,-.02),(-.2,-.2),(.2,-.2),(.4,-.02),(.34,.92)],.56).dot(0,-.4,.2,1.2).poly([(-.24,-.52),(.24,-.52),(.24,-.6),(-.24,-.6)],.55);man.poly([(a,b) for a,b in ell(.25,.3,pi,2*pi,40,0,-.56)],.55).line([(-.4,-.55),(.4,-.55)],.07,.58).poly([(-.09,-.2),(.09,-.2),(0,.12)],1.1).line([(0,-.18),(0,.1)],.03,.5)
S['man']=lit(man.out(),.008,.04,0,.22)
pin=Pen(L)
for s in(-1,1):pin.poly([(s*.05,-.95),(s*.26,-.95),(s*.3,-.35),(s*.2,.1),(s*.34,.95),(s*.12,.95),(s*.05,.2)],.82 if s<0 else .62)
S['pin']=lit(pin.line([(-.36,-.12),(.36,-.18)],.07,1).line([(-.36,-.02),(.36,-.06)],.05,.9).dot(0,-.1,.1,1).out(),.008,.04,0,.22)

# --- one motif for each idea
x,y,r,th=grid(B)
def pen():return Pen(B)
def petals(k,a0,l,w,m,lo,hi):  # petals laid over each other, light at the tips
    for i in range(k):
        t=a0+2*pi*i/k;p=[(w*math.sin(pi*u**.82),-l*u) for u in np.linspace(0,1,26)]+[(-w*math.sin(pi*u**.82),-l*u) for u in np.linspace(1,0,26)]
        c=pen().poly(turn(p,t)).out();g=np.clip((x*math.sin(t)-y*math.cos(t))/l,0,1);m=np.where(c>.02,m*(1-c)+c*(lo+(hi-lo)*g**1.2),m)
        e=pen().line(turn(p,t),.012).out();m=np.maximum(m,e*hi)
    return m
S['lily']=lit(petals(7,.2,.46,.10,petals(9,.35,.70,.15,petals(9,0,.92,.17,np.zeros((B,B)),.12,.5),.18,.72),.3,1),.006,.05,0,.28)+.9*np.exp(-(r/.12)**2)
w=np.zeros((B,B))
for i in range(11):  # a wreath of roses
    a=2*pi*i/11;cx,cy=.7*math.cos(a),.7*math.sin(a)
    for s in(-1,1):w=np.maximum(w,.62*pen().poly(turn([(.05*math.sin(u),-.115-.11*math.cos(u)) for u in np.linspace(0,2*pi,24)],a+pi/2*(1-s)+.55*s,.7*math.cos(a+.285),.7*math.sin(a+.285))).out())
    d=np.hypot(x-cx,y-cy);o=np.arctan2(y-cy,x-cx);R=.155+.012*np.cos(5*o+i);w=np.where(d<R,(.62+.5*(.5+.5*np.cos(d*78-o*1.0+i)))*(1-.35*d/R),w)
S['wreath']=lit(w,.005,.035,0,.3)
v=pen().line(ell(.86),.014).line([(-.64,-.62),(.64,-.62),(.64,.78),(-.64,.78),(-.64,-.62)],.014).line([(-.86,0),(.86,0)],.007,.6).line([(0,-.86),(0,.86)],.007,.6).line([(-.61,-.61),(.61,.61)],.006,.45).line([(.61,-.61),(-.61,.61)],.006,.45).line(ell(.43),.006,.5)
for a in range(8):v.dot(.86*math.cos(a*pi/4),.86*math.sin(a*pi/4),.028)
S['vitru']=lit(v.out(),.006,.03,.7,.6)
v=pen();v.line([(-.8,.55)]+ell(.8,1.18,pi,2*pi,60,0,.55)+[(.8,.55)],.022)
for k in(-.78,-.5,-.17,.17,.5,.78):v.line([(k*.8*math.cos(t),.55-1.18*math.sin(t)) for t in np.linspace(0,pi/2,40)],.013,.85)
v.line([(-.86,.55),(.86,.55)],.03).line([(-.86,.66),(.86,.66)],.014,.7).line(ell(.8,.12,0,pi,40,0,.55),.008,.4)
v.poly([(-.12,-.62),(.12,-.62),(.09,-.82),(-.09,-.82)],.9).poly([(-.1,-.82),(.1,-.82),(0,-.96)],1)
S['dome']=lit(v.out(),.006,.03,.55,.5)+.34*step(1.0,.97,np.hypot(x/.8,(y-.55)/1.18))*(y<.55)*(.75+.35*step(.8,-.8,x))
v=pen()
for k,g in((1,1),(.72,.8),(.5,.6),(.33,.45)):
    R=.74*k;c=-.12*k-.05;b=.9*k-.03
    v.line([(-R,b)]+ell(R,R*.92,pi,2*pi,50,0,c)+[(R,b)],.03*k**.5,g);v.line([(-R-.07*k,c),(-R+.05*k,c)],.026*k,g).line([(R+.07*k,c),(R-.05*k,c)],.026*k,g)
S['arch']=lit(v.out(),.006,.03,.5,.5)+.55*np.exp(-(np.hypot(x/.2,(y-.02)/.26))**2)
v=pen().poly([(-.23,-.62),(.23,-.62),(.27,.74),(-.27,.74)],.62)
for k in range(6):a=-.19+.076*k;v.line([(a*.98,-.58),(a*1.15,.72)],.017,.98 if k<4 else .82).line([(a*.98+.03,-.58),(a*1.15+.034,.72)],.013,.3)
v.poly([(-.36,-.82),(.36,-.82),(.3,-.66),(-.3,-.66)],.95).poly([(-.42,-.93),(.42,-.93),(.42,-.83),(-.42,-.83)],1).poly([(-.36,.74),(.36,.74),(.4,.84),(-.4,.84)],.9).poly([(-.46,.84),(.46,.84),(.46,.94),(-.46,.94)],.8)
for s in(-1,1):v.line([(s*(.34+.07*(1-t/9)*math.cos(t)),-.70+.07*(1-t/9)*math.sin(t)) for t in np.linspace(0,8,40)],.014,.45)
S['column']=lit(v.out()*(.8+.3*step(.4,-.3,x)),.006,.04,0,.32)
# A breaking wave: a curl of light over a hollow, foam torn along the crest.
c=np.hypot(x-.12,(y-.06)*1.05);o=np.arctan2(y-.06,x-.12);sw=np.mod(o+pi*.98,2*pi)/(2*pi);R=.36+.52*sw;w=step(0,.10,c-R*.62)*step(.05,-.03,c-R)*step(.02,.12,sw)*step(1.0,.8,sw)
body=step(.34,.62,y+.12*np.sin(x*3+.5))*step(1,.7,np.abs(x))*step(1,.78,y);w=np.maximum(w,body*.9);g=around(c*2,o,13,9,120,3);foam=np.exp(-((c-R)/.045)**2)*step(.03,.14,sw)*step(1,.85,sw)*(.5+1.3*step(.4,.62,g))
S['wave']=np.clip(w*(.18+.75*np.clip(np.sin((c/R)*21)*.5+.5,0,1)*.8+.12*g)+foam,0,1.2)*step(1,.86,r)
v=pen().line(ell(.8),.05).line(ell(.68),.008,.5).dot(0,0,.05)
for i in range(12):a=i*pi/6;v.line([(.54*math.sin(a),-.54*math.cos(a)),((.64)*math.sin(a),-.64*math.cos(a))],.04 if i%3==0 else .018,.95)
face=v.out();S['clock']=lit(face,.006,.03,.4,.45)+.10*(r<.8)
S['hand']=lit(pen().poly([(-.03,.12),(.03,.12),(.012,-.62),(-.012,-.62)],1).dot(0,0,.06).out(),.006,.03,.5,.5)
q=np.random.default_rng(8);v=pen();top=[(-.95,.62),(-.7,.25),(-.52,.12),(-.3,-.3),(-.12,-.62),(.02,-.7),(.2,-.42),(.42,-.2),(.62,.16),(.82,.36),(.95,.62)];mid=[(-.62,.62),(-.42,.3),(-.2,.05),(0,-.12),(.12,.12),(.34,.22),(.6,.62)]
for i in range(len(top)-1):
    m0=min(mid,key=lambda m:abs(m[0]-top[i][0]));m1=min(mid,key=lambda m:abs(m[0]-top[i+1][0]));v.poly([top[i],top[i+1],m1,m0],.38+.5*q.random())
for i in range(len(mid)-1):v.poly([mid[i],mid[i+1],(mid[i+1][0]*.8,.68),(mid[i][0]*.8,.68)],.25+.5*q.random())
v.line(top,.022,1);S['mountain']=lit(v.out()*(.85+.3*flat(B,14,6,130,3)),.006,.04,0,.35)*step(.74,.5,y)
o=th;sp=np.mod(o/(2*pi)-1.55*np.log(r+.05)/math.log(6),1);S['swirl']=np.clip((np.exp(-((sp-.5)/.17)**2)*(.55+.8*around(r*3,th,17,7,140,3))+.35*np.exp(-((np.mod(sp*2,1)-.5)/.16)**2)*step(.3,.6,r))*step(.98,.6,r)*step(.0,.12,r)+1.3*np.exp(-(r/.16)**2),0,1.25)
q=np.random.default_rng(9);w=np.zeros((B,B));lead=pen()  # a rose window: panes parted by dark lead
for a,b,k,o0 in((.24,.52,8,0),(.56,.9,12,pi/12)):
    for i in range(k):
        t0=o0+2*pi*i/k+.035/a*.7;t1=o0+2*pi*(i+1)/k-.035/a*.7;p=ell(b,b,t0*.0+o0+2*pi*i/k+.03/b,o0+2*pi*(i+1)/k-.03/b,16)+ell(a,a,t1,t0,16);w=np.maximum(w,pen().poly(p).out()*(.42+.55*q.random()))
w=np.maximum(w,pen().dot(0,0,.2).out()*.95);S['glass']=lit(w*(.72+.5*flat(B,8,8,150,3)),.004,.05,0,.22)+.5*np.exp(-((r-.94)/.016)**2)
def cog(k,R,r0,h):
    p=[]
    for i in range(k):
        for f,q_ in((0,R),(.22,R),(.3,R+h),(.62,R+h),(.7,R)):p.append((q_*math.cos(2*pi*(i+f)/k),q_*math.sin(2*pi*(i+f)/k)))
    v=pen().poly(p,.8);m=v.out()*(1-pen().dot(0,0,r0).out());s_=pen()
    for i in range(5):a=2*pi*i/5;s_.line([(.16*math.cos(a),.16*math.sin(a)),(r0*1.05*math.cos(a),r0*1.05*math.sin(a))],.1,.7)
    m=np.maximum(m,s_.dot(0,0,.2,.85).out());m*=1-pen().dot(0,0,.08).out();return m*(.78+.3*step(.7,-.7,x+y))+.5*pen().line(p+p[:1],.014).out()
S['gear']=lit(cog(12,.74,.52,.16),.006,.03,.1,.35)
v=pen()
for i in range(7):  # camera blades
    a=2*pi*i/7;p=[(.3*math.cos(a),.3*math.sin(a)),(.88*math.cos(a+.95),.88*math.sin(a+.95))]+ell(.88,.88,a+.95,a+.95+2*pi/7,10)+[(.3*math.cos(a+2*pi/7),.3*math.sin(a+2*pi/7))];v.poly(p,.26+.32*(.5+.5*math.cos(a-.8)));v.line(p[:2],.02,1)
S['iris']=lit(v.line(ell(.9),.024).out(),.006,.03,.3,.4)+.0
q=np.random.default_rng(14);p=[]
for i in range(28):R=(.95 if i%2==0 else .56)*(.86+.18*q.random());p.append((R*math.cos(2*pi*i/28),R*.94*math.sin(2*pi*i/28)))
dots=step(.30,.18,np.hypot(np.mod((x+y)*7.2,1)-.5,np.mod((x-y)*7.2,1)-.5)/ (0.62+.75*step(.1,.8,r)));v=pen().poly(p).out();S['comic']=lit(v*(.22+.46*dots*step(.12,.5,r)+.85*step(.42,.1,r))+pen().line(p+p[:1],.034).out(),.005,.03,.1,.35)
gx,gy=np.mod((x+y)*6.4,1)-.5,np.mod((x-y)*6.4,1)-.5;S['halftone']=step(.03,-.03,np.hypot(gx,gy)-.62*np.clip(1-r,0,1)**.8)*step(1,.92,r)*.95
q=np.random.default_rng(33);t=np.linspace(0,2*pi,420);sx=.52*np.sin(2*t+.4)+.26*np.sin(5*t+1.1)+.12*np.sin(9*t);sy=.50*np.sin(3*t)+.24*np.sin(4*t+2.2)+.14*np.sin(7*t+.6);S['scribble']=lit(pen().line(list(zip(sx,sy)),.02).out(),.006,.035,.5,.5)
P=[(-.78,.18),(-.42,-.42),(-.08,.02),(.3,-.62),(.62,-.12),(.8,.5),(.14,.58),(-.36,.66)];v=pen().line(P[:6],.009,.7).line([P[2],P[6],P[7]],.009,.7).line([P[4],P[6]],.009,.55)
for i,(a,b) in enumerate(P):v.dot(a,b,(.05,.075,.05,.09,.06,.07,.055,.05)[i])
v.line(ell(.13,.13,0,2*pi,40,.3,-.62),.008,.7);S['stars']=lit(v.out(),.007,.045,.8,.7)
v=pen()
for i in range(5):  # five dancers hand in hand, leaning into the turn
    a=2*pi*i/5;f=lambda p:turn(p,a);limb=lambda p,w0,w1,g=1:[v.line(f(p[j:j+2]),w0+(w1-w0)*j/(len(p)-1),g) for j in range(len(p)-1)]
    limb([(-.46+.46*u,-.60-.10*math.sin(u*pi)) for u in np.linspace(0,1,14)],.045,.075,.9);limb([(.46*u,-.62-.13*math.sin(u*pi)+.02*u) for u in np.linspace(0,1,14)],.075,.045,.9)
    limb([(.05*math.sin(u*2.6),-.70+.34*u) for u in np.linspace(0,1,14)],.15,.13);limb([(.03+.25*u**1.6,-.38+.25*u) for u in np.linspace(0,1,12)],.105,.055);limb([(.02-.24*u,-.38+.20*u-.13*u*u) for u in np.linspace(0,1,12)],.105,.055);v.dot(*f([(.05,-.86)])[0],.085)
S['dance']=lit(v.out()*(.72+.32*step(1,.3,r)),.006,.035,.1,.4)
g=fbm((x+1)*1.1,(y+1)*9+1.4*np.exp(-(((x-.15)/.35)**2+((y-.05)/.3)**2))*np.sign(y-.05),64,64,160,2);w=.5+.5*np.sin(g*64);S['wood']=(.12+.9*w**2.2*(.55+.6*flat(B,60,60,170,2)))*step(.94,.8,np.abs(x)+.1*flat(B,7,7,172,2))*step(.94,.8,np.abs(y)+.1*flat(B,7,7,174,2))
gx,gy=np.mod((x+y)*8.6,1)-.5,np.mod((x-y)*8.6,1)-.5;ink=step(.33,.62,flat(B,24,24,180,3)+.24);S['print']=np.clip((.30+.62*(np.hypot(gx,gy)<(.62-.5*np.clip((y+x*.4+.9)/2,0,1))))*ink,0,1)*(np.maximum(np.abs(x),np.abs(y))<.86)
v=pen()
for i in range(18):a=2*pi*i/18;l=.0 if i%2 else .1;v.line([((.58-l)*math.cos(a),(.58-l)*math.sin(a)),((.84+l)*math.cos(a),(.84+l)*math.sin(a))],.065)
S['shine']=lit(v.out(),.006,.04,.1,.4)
def rim(a,b,w,g=1):return pen().line([(-a,-b),(a,-b),(a,b),(-a,b),(-a,-b)],w,g).out()
S['frame']=rim(.8,.64,.07,.8)+rim(.7,.54,.016,1)+rim(.87,.71,.014,1)
for a in(-1,1):
    for b in(-1,1):S['frame']=np.maximum(S['frame'],pen().dot(a*.8,b*.64,.1,.95).line(ell(.055,.055,0,2*pi,30,a*.8,b*.64),.016,.3).out())
S['frame']=lit(np.clip(S['frame'],0,1),.006,.035,.1,.35)+.12*step(.72,.66,np.abs(x))*step(.56,.5,np.abs(y))
lid=lambda s:[(-.9+1.8*u,s*.46*math.sin(pi*u)**.85) for u in np.linspace(0,1,50)];v=pen().line(lid(-1),.04).line(lid(1),.028).line(ell(.33),.024).dot(0,0,.15,.95).line([(-.8,-.2)]+[(-.8+1.6*u,-.2-.42*math.sin(pi*u)) for u in np.linspace(0,1,30)],.012,.5);m=v.out()
for i in range(22):a=2*pi*i/22;m=np.maximum(m,.55*pen().line([(.18*math.cos(a),.18*math.sin(a)),(.31*math.cos(a),.31*math.sin(a))],.012).out())
S['eye']=lit(m,.006,.035,.35,.45)
def crest(k=1):return [(0,-.92*k),(.36*k,-.80*k),(.74*k,-.80*k),(.72*k,-.1*k),(.52*k,.42*k),(0,.95*k),(-.52*k,.42*k),(-.72*k,-.1*k),(-.74*k,-.80*k),(-.36*k,-.80*k),(0,-.92*k)]
v=pen().poly(crest(),.2).line(crest(),.045).line(crest(.84),.012,.7).line([(0,-.8),(0,.8)],.04,.85).line([(-.62,-.22),(.62,-.22)],.04,.85);S['shield']=lit(v.out()*(.75+.4*step(.8,-.8,x+y)),.006,.04,.2,.4)
v=pen().line(ell(.88),.045).line(ell(.78),.01,.7).dot(0,0,.2,.95)
for i in range(16):a=2*pi*i/16;R=.7 if i%2==0 else .5;v.poly([((.22)*math.cos(a-.13),.22*math.sin(a-.13)),(R*math.cos(a),R*math.sin(a)),(.22*math.cos(a+.13),.22*math.sin(a+.13))],.95 if i%2==0 else .6)
S['sun']=lit(v.out(),.006,.04,.2,.4)+.12*(r<.86)
v=pen()
for i in range(9):  # a scallop
    a=-pi/2+(i-4)*.2;c0=(0,.74);R=1.44*(1-.13*((i-4)/4)**2);tip=lambda t,k:(c0[0]+k*math.cos(t),c0[1]+k*math.sin(t)*.98);p=[c0]+[tip(a-.1+.2*u,R*(.93+.07*math.sin(pi*u))) for u in np.linspace(0,1,12)];v.poly(p,.36+.4*(.5+.5*math.cos(i*.9)));v.line([c0,tip(a+.1,R*.93)],.014,.95).line(p[1:],.02,1)
v.poly([(-.26,.86),(.26,.86),(.16,.6),(-.16,.6)],.85);S['shell']=lit(v.out(),.006,.035,0,.35)
q=np.random.default_rng(18);v=pen()
for i in range(9):
    a=2*pi*(i+.7*q.random())/9;c_=(0,0);l=0;p=[(0,0)]
    while l<.92:l+=.11+.05*q.random();a+=q.normal()*.24;p.append((p[-1][0]*0+l*math.cos(a),l*math.sin(a)))
    for j in range(len(p)-1):v.line(p[j:j+2],.05*(1-j/len(p))**1.2+.006,1)
    if len(p)>4:j=3;b=a+.6*(1 if q.random()>.5 else -1);v.line([p[j],(p[j][0]+.24*math.cos(b),p[j][1]+.24*math.sin(b))],.012,.8)
S['crack']=lit(v.out(),.005,.035,.3,.5)*step(1,.6,r)
q=np.random.default_rng(26);m=np.zeros((B,B))
for i in range(9):  # overlapping planes
    a=2*pi*q.random();cx,cy=.32*math.cos(a)*q.random(),.32*math.sin(a)*q.random();w0,h0=.3+.36*q.random(),.2+.34*q.random();p=turn([(-w0,-h0),(w0,-h0*(.4+.6*q.random())),(w0*(.6+.4*q.random()),h0),(-w0*.8,h0*.8)],q.random()*pi,cx,cy)
    gr=np.clip(.5+.5*(x*math.cos(a)+y*math.sin(a)),0,1);m=np.maximum(m*.94,m*.35+pen().poly(p).out()*(.16+.42*gr));m=np.maximum(m,pen().line(p+p[:1],.014).out()*.95)
S['facet']=lit(m,.005,.035,0,.35)
v=pen()
for i in range(4):v.line([[(-.8,-.62),(.8,-.62)],[(.8,-.62),(.8,.62)],[(.8,.62),(-.8,.62)],[(-.8,.62),(-.8,-.62)]][i],.001,0)
for a,b in(((-.8,-.62),(.8,-.62)),((.8,-.62),(.8,.62)),((.8,.62),(-.8,.62)),((-.8,.62),(-.8,-.62))):
    k=max(4,int(math.hypot(b[0]-a[0],b[1]-a[1])/.17))
    for i in range(k):v.line([(a[0]+(b[0]-a[0])*(i+.22)/k,a[1]+(b[1]-a[1])*(i+.22)/k),(a[0]+(b[0]-a[0])*(i+.72)/k,a[1]+(b[1]-a[1])*(i+.72)/k)],.034)
S['cut']=lit(v.out(),.006,.035,.2,.4)+.14*step(.78,.72,np.abs(x))*step(.6,.54,np.abs(y))
S['bar']=step(.94,.88,np.abs(x))*step(.94,.88,np.abs(y))*(.9+.2*flat(B,3,3,200,2))
S['rings']=np.clip(sum(g*step(R,R-.03,r)*step(R-w-.03,R-w,r) for R,w,g in((.94,.09,.55),(.74,.14,.9),(.5,.1,.45),(.34,.34,1))),0,1)*(.8+.35*flat(B,30,30,190,3))
# --- atlas: 256 cells first, then the small ones four to a cell
big=[k for k in S if S[k].shape[0]==B];small=[k for k in S if S[k].shape[0]==L]
cols=8;rows=math.ceil((len(big)+math.ceil(len(small)/4))/cols);A=np.zeros((8*B,cols*B));at={}
for i,k in enumerate(big):a,b=i%cols*B,i//cols*B;A[b:b+B,a:a+B]=S[k];at[k]=[a,b,B]
for i,k in enumerate(small):j=len(big)+i//4;a,b=j%cols*B+i%2*L,j//cols*B+i%4//2*L;A[b:b+L,a:a+L]=S[k];at[k]=[a,b,L]
A=(np.clip(A/1.25,0,1)*255).astype('uint8')  # brighter than 1 stays brighter: 1.25 is the top
im=Image.fromarray(A);im.convert('RGB').save(sys.argv[1]+'/skillfx.webp',quality=int(sys.argv[2]) if len(sys.argv)>2 else 78,method=6);im.save(sys.argv[1]+'/skillfx.png')
json.dump(at,open(sys.argv[1]+'/skillfx.json','w'));print(len(big),len(small),A.shape,'cells '+json.dumps({k:v[0]//L+v[1]//L*16+(0 if v[2]==B else .5) for k,v in at.items()},separators=(',',':')).replace('"',''))
