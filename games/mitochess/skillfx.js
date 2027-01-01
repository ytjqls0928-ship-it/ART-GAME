// Light and sound of the personal skills. Looks only: the fight never waits for it and its numbers are elsewhere (combat.js).
// Shapes: sprites/skillfx-v1.webp, computed by mito-server/tools/skillfx.py. Sounds: skillsound.py. Each artist has two colors, a sound and one recipe below.
window.SkillFx=(()=>{
 const SHEET='sprites/skillfx-v1.webp',SIDE=2048,CELL=128;
 // Cell numbers in the 16 x 16 sheet. A whole number is a large shape (2 x 2 cells), .5 marks a small one.
 const cells={ring:0,halo:2,ripple:4,burst:6,rays:8,glow:10,dusk:12,smoke:14,cloud:32,slash:34,stroke:36,streak:38,comet:40,orbit:42,crown:44,splash:46,beam:64,lily:66,wreath:68,vitru:70,dome:72,arch:74,column:76,wave:78,clock:96,hand:98,mountain:100,swirl:102,glass:104,gear:106,iris:108,comic:110,halftone:128,scribble:130,stars:132,dance:134,wood:136,print:138,shine:140,frame:142,eye:160,shield:162,sun:164,shell:166,crack:168,facet:170,cut:172,bar:174,rings:192,spark:194.5,dot:195.5,pearl:210.5,petal:211.5,leaf:196.5,grain:197.5,feather:212.5,shard:213.5,shard2:198.5,gem:199.5,scrap:214.5,heart:215.5,moon:200.5,drop:201.5,tri:216.5,plane:217.5,D:202.5,A:203.5,flame:218.5,man:219.5,pin:204.5};
 const most=420; // Shapes alive at once.
 // The full picture belongs to artists of cost 1-3 with three stars and of cost 4-5 with two (the teacher's choice, 2026-12-31); below that a skill only glimmers.
 // Three stars at cost 4-5 are the grandest: larger, longer and in a darkened circle.
 const price=id=>Atelier.cost(id),full=u=>u.star>=(price(u.id)>3?2:3),finest=u=>u.star===3&&price(u.id)>3;
 // The figure takes aim, lets go and hits: when light may leave it, and when it lands near by or far away.
 const RELEASE=130,LANDS=[140,320];
 const vertex='attribute vec2 p,q;attribute vec4 c;attribute vec3 e;uniform vec2 z;varying vec2 u;varying vec4 k;varying vec3 f;void main(){u=q;k=c;f=e;gl_Position=vec4(p.x/z.x*2.-1.,1.-p.y/z.y*2.,0.,1.);}';
 // e: how much it adds light instead of covering, how white the brightest part gets, how far it has worn away. Where light dies away its color deepens.
 const fragment='precision mediump float;uniform sampler2D t;varying vec2 u;varying vec4 k;varying vec3 f;void main(){float v=texture2D(t,u).r*1.25;float m=max(0.,v-f.z)/(1.-f.z*.8);float a=min(1.,m*k.a);vec3 c=mix(k.rgb*k.rgb,k.rgb,smoothstep(0.,.6,m));gl_FragColor=vec4(mix(c,vec3(1.),f.y*smoothstep(.62,1.15,m))*a,a*(1.-f.x));}';
 let gl=null,canvas=null,z,sheet=null,loading=null,list=[],running=false,field=null,area=null,last=0,pace=16,seen=0;
 const data=new Float32Array(most*44),tint={};
 const color=h=>tint[h]||=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 // Everything slow is done once, while the first round is being prepared.
 const load=()=>loading||=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(sheet=i);i.onerror=no;i.src=SHEET}).then(()=>setTimeout(()=>{if(start()){draw(0);gl.flush()}},400)).catch(()=>{loading=null});
 function start(){
  if(gl&&!gl.isContextLost())return true;
  if(!sheet)return false;
  const c=document.createElement('canvas'),g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});
  if(!g)return false;
  const program=g.createProgram();
  for(const [kind,code] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){const s=g.createShader(kind);g.shaderSource(s,code);g.compileShader(s);g.attachShader(program,s)}
  g.linkProgram(program);
  if(!g.getProgramParameter(program,g.LINK_STATUS))return false;
  g.useProgram(program);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());
  g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
  g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,g.LUMINANCE,g.UNSIGNED_BYTE,sheet);
  g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
  const order=new Uint16Array(most*6);
  for(let i=0;i<most;i++)order.set([0,1,2,2,1,3].map(k=>k+i*4),i*6);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,order,g.STATIC_DRAW);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,data.byteLength,g.DYNAMIC_DRAW);
  let at=0;
  for(const [name,n] of [['p',2],['q',2],['c',4],['e',3]]){const i=g.getAttribLocation(program,name);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,44,at);at+=n*4}
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  c.className='skillFx';c.setAttribute('aria-hidden','true');canvas?.remove();
  canvas=c;gl=g;z=g.getUniformLocation(program,'z');return true
 }
 // The canvas covers the board and a little more, since heads and light stand out of the far row. Measured once per fight.
 function place(){
  if(area&&canvas.parentNode===field)return;
  field.append(canvas);
  const w=field.clientWidth,h=field.clientHeight,m=Math.round(w*.12),sharp=Math.min(devicePixelRatio||1,1.25);
  area={fw:w,fh:h,w:w+2*m,h:h+2*m,m};
  canvas.style.cssText='left:'+-m+'px;top:'+-m+'px;width:'+area.w+'px;height:'+area.h+'px';
  const cw=Math.round(area.w*sharp),ch=Math.round(area.h*sharp);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;gl.viewport(0,0,cw,ch)}
  gl.uniform2f(z,area.w,area.h)
 }
 addEventListener('resize',()=>{area=null});
 const out=t=>1-(1-t)**3,back=t=>1+2.6*(t-1)**3+1.6*(t-1)**2,linear=t=>t,soft=t=>t*t*(3-2*t);
 function draw(now){
  let n=0;
  for(const s of list){
   const t=(now-s.born)/s.life;
   if(t<0||t>=1||n>=most)continue;
   const e=s.ease(t),g=s.s0+(s.s1-s.s0)*e,wear=s.worn*Math.max(0,(t-s.o)/(1-s.o));
   const alpha=s.a*Math.min(1,t/s.i)*(t>s.o?(1-(t-s.o)/(1-s.o))**(s.worn?.6:1):1);
   if(alpha<=.004)continue;
   s.go?.(e,t,s);
   const turn=s.rot+s.spin*(s.even?t:e),c=Math.cos(turn),d=Math.sin(turn),hw=g*s.w*(s.grow?s.grow[0]+(s.grow[1]-s.grow[0])*e:1),hh=g*s.h*(s.tall?s.tall[0]+(s.tall[1]-s.tall[0])*e:1);
   for(let k=0;k<4;k++){
    const a=k&1?hw:-hw,b=k&2?hh:-hh,yy=(a*d+b*c),o=(n*4+k)*11;
    data[o]=s.x+a*c-b*d;data[o+1]=s.y+yy*s.flat;
    data[o+2]=(s.u+(k&1?s.n-1:1))/SIDE;data[o+3]=(s.v+(k&2?s.n-1:1))/SIDE;
    data[o+4]=s.c[0];data[o+5]=s.c[1];data[o+6]=s.c[2];
    // A ring on the floor is fainter behind the figure than in front of it.
    data[o+7]=s.deep?alpha*(.62+.38*Math.max(-1,Math.min(1,yy/(g||1)))):alpha;
    data[o+8]=s.add;data[o+9]=s.hot;data[o+10]=wear
   }
   n++
  }
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(n){gl.bufferSubData(gl.ARRAY_BUFFER,0,data.subarray(0,n*44));gl.drawElements(gl.TRIANGLES,n*6,gl.UNSIGNED_SHORT,0)}
 }
 function run(now){
  if(!canvas.isConnected||gl.isContextLost()){list=[];running=false;return}
  // Slow devices keep fewer full pictures (see cast).
  if(last&&now-last<250){pace+=(Math.min(120,now-last)-pace)*.06;seen++}
  last=now;
  list=list.filter(s=>now<s.born+s.life);
  draw(now);
  if(list.length)requestAnimationFrame(run);else{running=false;last=0;canvas.style.visibility='hidden'}
 }
 const slow=()=>seen<50||pace<31?0:pace<48?1:2;

 // --- What a recipe can use. Sizes are in board tiles, times in milliseconds.
 let k;
 const pick=(v,d)=>v===undefined?d:v,any=(a,b)=>a+(b-a)*Math.random(),TAU=Math.PI*2;
 function put(name,o={}){
  if(list.length>=most)return;
  const cell=cells[name],small=cell%1>0,i=Math.floor(cell),p=o.at||k.b,big=o.fix?1:k.big,u=p.u*big,[s0,s1]=Array.isArray(o.s)?o.s:[pick(o.s,1),pick(o.s,1)],f=pick(o.flat,1);
  const d=o.aim?k.d:1,s={u:i%16*CELL,v:Math.floor(i/16)*CELL,n:small?CELL:CELL*2,x:p.x+(o.dx||0)*u*d,y:(o.floor?p.g:p.y)+(o.dy||0)*u,s0:s0*u/2,s1:s1*u/2,w:pick(o.w,1)*d,h:pick(o.h,1)*(name==='slash'&&o.spin<0?-1:1),grow:o.grow,tall:o.tall,
   rot:(o.rot||0)*d,spin:(o.spin||0)*d,even:o.even,flat:f,deep:o.floor&&f<1,c:color(o.c||k.c1),a:pick(o.a,1),i:pick(o.i,.1),o:pick(o.o,.45),worn:pick(o.worn,0),add:pick(o.add,.75),hot:pick(o.hot,.4),
   ease:o.ease||out,born:k.now+(o.early?RELEASE:k.wait||0)+(o.wait||0),life:pick(o.life,600)*(k.long||1)};
  const x0=s.x,y0=s.y;
  if(o.to){const q=o.to,x1=q.x+(o.tx||0)*q.u,y1=(o.floor?q.g:q.y)+(o.ty||0)*q.u,arc=(o.arc||0)*u;s.go=e=>{s.x=x0+(x1-x0)*e;s.y=y0+(y1-y0)*e-arc*4*e*(1-e)}}
  else if(o.orbit){const [r0,r1]=o.orbit,a0=o.from||0,q=pick(o.squash,1);s.go=e=>{const r=(r0+(r1-r0)*e)*u,a=a0+(o.sweep||0)*e;s.x=x0+r*Math.cos(a);s.y=y0+r*Math.sin(a)*q-(o.up||0)*u*e;if(o.face)s.rot=a+Math.PI/2}}
  else if(o.go||o.fall){const [gx,gy]=o.go?[o.go[0]*d,o.go[1]]:[0,0],w=(o.fall||0)*u,sway=(o.sway||0)*u,ph=Math.random()*TAU;s.go=(e,t)=>{s.x=x0+gx*u*e+(sway?sway*Math.sin(ph+t*5):0);s.y=y0+gy*u*e+w*t*t}}
  s.go?.(0,0,s);
  list.push(s);return s
 }
 const at=(p,o)=>({at:p,...o}); // eslint: keep recipes short
 const some=n=>Math.max(1,Math.round(n*k.more));
 const ring=(p,s=1.5,o)=>put('ring',{at:p,floor:1,flat:.5,s:[s*.25,s],worn:.8,o:.2,spin:.7,rot:any(0,6),life:560,...o});
 const halo=(p,s=1.5,o)=>put('halo',{at:p,floor:1,flat:.5,s:[s*.2,s],o:.25,life:520,...o});
 const flash=(p,s=1.1,o)=>put('burst',{at:p,s:[s*.4,s],o:.15,life:300,rot:any(0,6),c:k.c2,hot:1,...o});
 const glow=(p,s=1.6,o)=>put('glow',{at:p,s:[s*.7,s],a:.6,o:.2,life:520,hot:.2,...o});
 // The sign of the skill: it springs up, holds and wears away.
 const sign=(name,p,s=1.35,o)=>put(name,{at:p,s:[s*.55,s],ease:back,life:900,i:.08,o:.55,worn:.75,add:.45,hot:.4,...o});
 function spray(name,n,p,o={}){n=some(n);for(let i=0;i<n;i++){const a=pick(o.from,0)+pick(o.arc,TAU)*(i+Math.random()*.8)/n,r=any(...(o.r||[.4,.95])),[a0,a1]=o.s||[.14,.26],s=any(a0,a1);put(Array.isArray(name)?name[i%name.length]:name,{at:p,s:[s,s*.6],go:[Math.cos(a)*r,Math.sin(a)*r*pick(o.squash,.8)-(o.up||0)],fall:o.fall,rot:any(0,TAU),spin:any(-4,4),life:any(420,720),o:.5,hot:.5,add:pick(o.add,.6),c:o.colors?o.colors[i%o.colors.length]:i%2?k.c1:k.c2,wait:(o.wait||0)+any(0,o.lag||0),floor:o.floor,...o.each})}}
 function rise(name,n,p,o={}){n=some(n);for(let i=0;i<n;i++){const s=any(...(o.s||[.12,.24])),r=pick(o.r,.55);put(name,{at:p,dx:any(-r,r),dy:any(.05,.45),s:[s*.6,s],go:[any(-.1,.1),-any(.5,1.1)],sway:.05,life:any(560,900),i:.25,o:.5,hot:.6,add:.8,c:o.colors?o.colors[i%o.colors.length]:i%2?k.c1:k.c2,wait:(o.wait||0)+any(0,pick(o.lag,220)),rot:o.turn?any(0,TAU):0,spin:o.turn?any(-2,2):0,...o.each})}}
 function rain(name,n,p,o={}){n=some(n);for(let i=0;i<n;i++){const s=any(...(o.s||[.16,.28])),r=pick(o.r,1.1);put(name,{at:p,dx:any(-r,r)+(o.lean||0)*-1,dy:-1.1+any(-.3,.2),s,go:[(o.lean||0),any(1.1,1.5)],ease:linear,life:any(420,620),i:.2,o:.75,rot:o.turn?any(0,TAU):o.rot||0,spin:o.turn?any(-3,3):0,hot:.5,add:.7,c:i%2?k.c1:k.c2,wait:(o.wait||0)+any(0,pick(o.lag,260)),...o.each})}}
 // Light in flight: it leaves with the shot, lands with the blow and leaves sparks on its way.
 function bolt(p,q,o={}){
  const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,s=pick(o.head,1.25),life=Math.max(110,k.wait-RELEASE)/(k.long||1),c=o.tone||k.c1;
  put('comet',{at:{...p,x:p.x+dx/l*.25*p.u,y:p.y+dy/l*.25*p.u},to:{...q,x:q.x-dx/l*.3*p.u,y:q.y-dy/l*.3*p.u},s:[s,s*1.25],h:.62,rot:Math.atan2(dy,dx),ease:linear,life:life+40,i:.12,o:.86,hot:1,add:.85,c,early:1,wait:o.wait});
  for(let i=0;i<some(5);i++){const t=any(.1,.9);put('spark',{at:{x:p.x+dx*t,y:p.y+dy*t,u:p.u},go:[any(-.15,.15),any(-.2,.15)],s:any(.12,.26),rot:any(0,1),c:i%2?k.c2:c,hot:1,life:any(260,460),early:1,wait:(o.wait||0)+life*t})}
 }
 // Before the greatest skills strike, light gathers from above; then it breaks out of the floor.
 function gather(p){
  const t=Math.min(k.wait,250);
  for(let i=0;i<11;i++){const a=Math.PI*(1.04+.92*i/10)+any(-.06,.06),r=any(1.5,2.1),x=Math.cos(a)*r,y=Math.sin(a)*r;put('streak',{at:p,fix:1,dx:x,dy:y,go:[-x*.93,-y*.93],s:[1.1,.4],h:.2,rot:a,ease:t=>t*t,life:t/(k.long||1),wait:-t,i:.3,o:.92,hot:1,c:i%2?k.c1:k.c2})}
 }
 const crown=(p,s=2.1,o)=>put('crown',{at:p,floor:1,dy:-.42,s:[s*.7,s],tall:[.45,1.15],life:400,i:.06,o:.3,worn:.8,hot:.9,add:.7,...o});
 const orbit=(p,s=2.3,o)=>put('orbit',{at:p,floor:1,flat:.46,s:[s*.6,s],spin:3.4,rot:any(0,6),life:950,i:.12,o:.5,worn:.6,hot:1,add:.8,...o});
 // A line of light between two places, longer than a flying spark.
 function line(p,q,o={}){if(p===q)return;if(o.early)bolt(p,q,o);const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,over=pick(o.over,0)*q.u;put(o.name||'streak',{at:{x:(p.x+q.x)/2+dx/l*over/2,y:(p.y+q.y)/2+dy/l*over/2,u:p.u},fix:1,s:(l+over)*1.12/p.u,h:2.3*pick(o.thick,.5)*p.u/(l+over),grow:[.35,1],rot:Math.atan2(dy,dx),life:380,i:.12,o:.25,hot:1,...o,name:undefined})}
 function shot(name,p,q,o={}){if(p===q)return;const a=Math.atan2(q.y-p.y,q.x-p.x);put(name,{at:p,to:q,s:.8,rot:a,ease:linear,life:200,i:.05,o:.9,hot:1,...o})}
 function slash(p,o={}){put('slash',{at:p,aim:1,s:[1.1,1.7],rot:pick(o.rot,-.5),spin:pick(o.spin,.9),life:360,i:.1,o:.3,worn:.7,hot:1,...o})}
 const stroke=(p,o={})=>put('stroke',{at:p,s:1.7,h:.42,grow:[.2,1],life:520,i:.06,o:.45,worn:.8,add:.35,hot:.35,...o});
 // Darkness around the light; the figure in the middle stays lit. Never two at once, so the fight stays readable.
 let dusk=0;
 const veil=(a=.55,o)=>{if(k.now<dusk)return;dusk=k.now+2600;put('dusk',{fix:1,s:8,h:.8,c:'#03050d',a,add:0,hot:0,i:.18,o:.6,life:900,...o})};
 const each=(g,fn)=>g.slice(0,8).forEach((p,i)=>fn(p,i));
 // --- One recipe per artist: main color, light color, sound, pitch, picture.
 // k.a is the caster, k.b the one the skill is aimed at, k.hits, k.healed and k.covered the enemies and allies it reached.
 const recipes={
  // 르네상스
  9:['#ff5a55','#ffd7a1','shield',1.06,()=>{sign('shield',k.a,1.5);ring(k.a,1.7);spray('spark',7,k.a,{r:[.5,.9],s:[.2,.34],each:{hot:1}})}],
  10:['#ff8fa6','#ffe6dc','wind',1.12,()=>{put('ripple',{floor:1,flat:.45,s:[1,3.1],life:760,c:'#8fe6e0',o:.3,a:.8});sign('shell',k.b,1.35,{add:.4});spray('petal',14,k.b,{r:[.6,1.5],squash:.55,s:[.16,.28],up:.2,lag:160});each(k.healed,p=>rise('petal',6,p,{turn:1}))}],
  11:['#ff3d35','#ffc48a','boom',1,()=>{const n=Math.min(4,k.casts);k.wait=230;flash(k.b,1.5);glow(k.b,2);for(let i=0;i<n;i++)ring(k.b,1.25+.42*i,{wait:i*90,life:520});put('smoke',{s:[.7,1.8],c:'#b3231f',add:.05,hot:.2,life:820,spin:.5,a:1.3});spray('shard',9,k.b,{fall:.7,up:.3,c:'#ff7a55'})}],
  7:['#ff9b76','#fff0d2','choir',1,()=>each(k.healed.length?k.healed:[k.b],(p,i)=>{sign('arch',p,i?1.15:1.6,{add:.8,wait:i*70,life:1000});glow(p,1.5,{c:'#ffb27d',wait:i*70});rise('spark',5,p,{s:[.18,.32],wait:i*70})})],
  8:['#ff6f6f','#fff2ea','stone',.92,()=>{flash(k.a,1.6);put('crack',{at:k.a,floor:1,flat:.5,s:[.7,2],life:820,o:.4,worn:.7,c:k.c2,a:.9});ring(k.a,2);spray(['shard','shard2'],14,k.a,{r:[.5,1.25],up:.55,fall:1.1,s:[.16,.34],add:.15,each:{c:'#f6e6df',hot:.6}})}],
  12:['#ff6a5e','#ffe9dc','slash',1.08,()=>{const p=k.a,q=k.b;for(let i=-1;i<2;i++)line({...p,y:p.y+i*.16*p.u},{...q,y:q.y+i*.16*q.u},{over:1.5,thick:i?.16:.4,wait:Math.abs(i)*50,c:i?k.c1:k.c2,life:480});flash(q,1.3,{wait:70});spray('spark',8,q,{wait:80,r:[.4,1],s:[.2,.36]});each(k.hits.slice(1),p=>flash(p,1.1,{wait:140}))}],
  13:['#ff8a70','#fff0d6','bell',.94,()=>{sign('dome',k.a,2,{dy:-.12,life:1150,add:.1,hot:.85,c:'#e8644a'});halo(k.a,2.6);each(k.covered.filter(p=>p!==k.a),p=>sign('dome',p,1.05,{wait:140,add:.1,hot:.85,c:'#e8644a',a:.9}))}],
  24:['#58d8b4','#ffcf8c','shield',.84,()=>{sign('shield',k.a,1.45,{c:'#58d8b4'});ring(k.a,1.9);spray('spark',14,k.a,{r:[.4,1.2],up:.5,fall:1,s:[.16,.32],each:{c:'#ffb45c',hot:1}})}],
  6:['#ff8f9e','#fff1f0','grid',1,()=>{put('vitru',{floor:1,flat:.52,s:[1.2,3.2],rot:-.5,spin:.9,life:1100,o:.5,worn:.6,deep:1});sign('vitru',k.b,1.5,{rot:.4,spin:-.4,add:.9,wait:60});flash(k.b,1.4,{wait:120});each(k.hits,p=>halo(p,1,{wait:200}))}],
  // 로코코
  21:['#ff9cc4','#fff0f6','rifle',1.1,()=>{line(k.a,k.b,{early:1,thick:.24,c:'#ffc4dc',life:420});halo(k.b,1.3,{flat:1,floor:0});flash(k.b,.95);spray('petal',11,k.b,{r:[.4,1],fall:.35,up:.15,s:[.15,.26]})}],
  22:['#ff94b8','#d9ffee','chime',1.06,()=>each(k.healed.length?k.healed:[k.b],p=>{put('wreath',{at:p,floor:1,flat:.55,s:[2.6,1.5],spin:1.6,life:1100,i:.15,o:.6,add:0,hot:.55,a:1.7,c:'#ff7fa8',deep:1});rise('petal',9,p,{turn:1,s:[.14,.24]});glow(p,1.5,{c:'#a8f0d8'})})],
  23:['#ff86b9','#fff3d9','wind',1.2,()=>{put('slash',{s:[2.2,2.7],rot:Math.PI/2+1.15,spin:-2.3,ease:soft,life:620,i:.12,o:.55,worn:.5,hot:.35,add:.5});put('slash',{s:[1.7,2.1],rot:Math.PI/2+1.3,spin:-2.5,ease:soft,life:620,wait:70,i:.12,o:.55,worn:.5,c:'#8fe5c8'});spray('petal',13,k.b,{r:[.6,1.5],squash:.6,wait:220,fall:.3,s:[.15,.26]});halo(k.b,2.8,{wait:240})}],
  65:['#ffb3cf','#eaf6ff','hush',1,()=>{for(let i=0;i<3;i++)halo(k.a,2.9,{s:[2.9,.5],wait:i*130,ease:soft,life:520,i:.3,o:.7});sign('halo',k.a,1.25,{add:.9});rain('feather',6,k.a,{r:.7,turn:1,s:[.2,.32]});each(k.near,p=>halo(p,1.1,{s:[1.2,.3],flat:1,floor:0,wait:240,c:'#dfeaff'}))}],
  // 바로크
  15:['#ffb545','#fff4d0','light',.95,()=>{put('beam',{at:k.b,dx:-.75,dy:-.95,s:3.3,w:.7,rot:-.62,grow:[.35,1],life:900,i:.14,o:.5,hot:.35,a:1.25,add:.55,c:'#ffca5c'});put('glow',{floor:1,flat:.45,s:[1.6,3.2],life:850,o:.4,c:'#ff9d2e',a:.85,hot:.3});flash(k.b,1.1,{wait:90});rise('spark',7,k.b,{r:1,s:[.12,.24]})}],
  67:['#ffd58a','#f6f4ff','chime',.92,()=>{const p=k.healed[0]||k.b;put('pearl',{at:p,dy:-1.1,go:[0,.75],s:[.3,.62],life:900,o:.65,i:.15,add:.25,hot:1,c:'#f4ecff'});put('glow',{at:p,s:[.6,1.9],wait:260,life:640,a:.75,c:'#ffd27a'});put('spark',{at:p,dy:-.42,s:[.4,1.1],wait:260,life:480,hot:1,c:k.c2});each(k.healed.slice(1),q=>{glow(q,1.2,{wait:320});rise('spark',3,q,{wait:300})})}],
  16:['#f0b95b','#fff6e0','stone',.8,()=>{for(let i=0;i<6;i++){const a=Math.PI*(1.06-.225*i)+.0,d=1.02;put('column',{at:k.a,floor:1,dx:d*Math.cos(a),dy:.42*Math.sin(a)-.32,flat:1,s:1.05,w:.95,tall:[.25,1],ease:back,wait:i*45,life:980,i:.1,o:.62,worn:.5,add:.25,hot:.5,c:'#f7e3b8'})}ring(k.a,2.5,{wait:120});glow(k.a,2,{c:'#ffb545'})}],
  18:['#e8b36a','#eef6ff','bow',.95,()=>{sign('frame',k.b,1.4,{w:.85,rot:-.05,life:640,o:.4,add:.2,hot:.5,a:1.2,c:'#d99a45',wait:-110});line(k.a,k.b,{early:1,over:.9,thick:.26,c:k.c2});spray(['shard2','tri'],10,k.b,{wait:130,r:[.4,1.1],s:[.1,.22],fall:.6,each:{c:'#e8f4ff',hot:1,add:.6}});flash(k.b,1,{wait:120})}],
  19:['#ffab38','#fff0c2','light',.8,()=>{veil(.62);put('rays',{s:[1.6,3.3],spin:.35,life:1000,o:.4,hot:.4,a:.85});put('glow',{floor:1,flat:.5,s:[1.4,3.4],life:1000,o:.4,a:.95,c:'#ff9420',hot:.5});rise('spark',14,k.b,{r:1.2,s:[.1,.22],lag:420,each:{hot:1}});each(k.hits,p=>flash(p,.85,{wait:110}))}],
  66:['#ffab4a','#fff1d6','bow',1.18,()=>{line(k.a,k.b,{early:1,thick:.2,life:300});[[-.55,-.1],[.5,.05],[-.1,.12]].forEach(([r,y],i)=>stroke(k.b,{rot:r,dy:y,wait:90+i*85,c:['#ff9d2e','#ffdf9a','#e8641f'][i],s:1.6,h:.34,add:.08,hot:.1}));spray('dot',7,k.b,{wait:200,s:[.07,.15],fall:.5});each([k.a],p=>line({...p,x:p.x-.5*p.u,y:p.y+.4*p.u},{...p,x:p.x+.5*p.u,y:p.y+.4*p.u},{thick:.1,wait:260,c:k.c1}))}],
  20:['#ff7a26','#ffe2a6','slam',.85,()=>{put('slash',{aim:1,s:[2,2.5],rot:-1.15,spin:1.55,life:430,i:.08,o:.4,worn:.6,hot:.7,ease:out});k.wait+=110;put('crack',{floor:1,flat:.5,s:[.8,2.1],life:760,o:.35,worn:.7,c:'#ff9a3d'});flash(k.b,1.7);put('smoke',{floor:1,s:[.9,2.1],flat:.6,c:'#b3541c',add:.05,hot:.2,life:760,a:1.1});spray('spark',15,k.b,{up:.5,fall:1.1,r:[.4,1.4],s:[.12,.28],each:{hot:1}})}],
  // 신고전주의
  31:['#ffcf5e','#fff6de','shield',1.16,()=>{sign('sun',k.a,1.55,{spin:.5});ring(k.a,1.8,{c:'#ff8a4a'});each(k.healed,p=>{put('sun',{at:p,s:[.5,1],spin:.8,life:700,o:.4,a:.8});rise('spark',4,p)})}],
  17:['#ffd98a','#ffffff','slash',1.18,()=>{for(let i=0;i<3;i++)put('slash',{aim:1,dx:(i-1)*.26,dy:(1-i)*.12,s:[1.3,1.75],rot:-.75,spin:.75,wait:i*75,life:340,o:.35,worn:.6,hot:1,c:i===1?'#ff6b5e':k.c1});each(k.covered,p=>sign('shield',p,.95,{wait:200,a:.8,life:640}))}],
  14:['#ffd76a','#fffbe8','bow',.84,()=>{const far=k.hits.find(p=>p!==k.b);line(k.a,k.b,{early:1,over:far?0:1.6,thick:.34,c:'#ffe08a',life:620,o:.45});if(far)line(k.b,far,{thick:.34,c:'#ffd45c',life:560,o:.4});flash(k.b,1.15,{wait:60});spray('spark',6,k.b,{wait:70,s:[.18,.32]});if(far)flash(far,1,{wait:170})}],
  32:['#ffe2a0','#eafcff','chime',1.18,()=>each(k.healed.length?k.healed:[k.b],(p,i)=>{put('gem',{at:p,dy:-.25,go:[0,-.5],s:[.25,.55],wait:i*110,life:950,o:.6,add:.15,hot:.7,a:1.5,ease:back,c:i%3===1?'#7fdcff':i%3?'#ff9fb8':'#ffd36b'});halo(p,1.3,{wait:i*110});rise('spark',5,p,{wait:i*110})})],
  63:['#f4e6cf','#ffffff','stone',1.1,()=>{sign('eye',k.b,1.7,{tall:[.05,1],life:950,add:.8,o:.6});flash(k.b,1.2,{wait:30});spray(['shard','shard2'],9,k.b,{r:[.4,1],fall:.9,up:.2,s:[.1,.22],add:.2});halo(k.b,1.6,{wait:180,c:'#ff8d6b'})}],
  // 낭만주의
  33:['#9cc6ff','#f0f7ff','wind',.82,()=>{const p=k.healed[0]||k.b;for(let i=0;i<5;i++)put('smoke',{at:p,floor:1,dx:(i%2?-1:1)*(.55-.1*i),dy:-.12*i,go:[(i%2?1:-1)*.75,-.05],s:[1.4,2.3],flat:.55,rot:i*1.3,spin:.3,life:1250,wait:i*60,i:.2,o:.5,a:1.25,add:.12,hot:.35,c:i%2?'#a9c9f2':'#dcebff'});halo(p,1.6,{wait:120});rise('spark',4,p)}],
  68:['#ffdf6b','#fffbe0','light',1.08,()=>{put('rays',{at:k.a,dx:.3,dy:.12,s:[1.3,3],spin:.25,life:950,o:.4,hot:.45});put('glow',{at:k.a,dx:.3,dy:.12,s:[.7,1.3],life:950,o:.5,c:'#ffb52e',a:1});put('bar',{at:k.a,dx:.3,dy:.12,s:[.16,.27],h:1.15,life:950,o:.6,hot:.3,add:.2,a:1.3,c:'#ffe58a'});ring(k.a,1.8);each(k.near.slice(0,2),p=>put('beam',{at:p,dy:-.2,s:1.6,w:.75,life:640,wait:120,a:.7,c:k.c1}))}],
  34:['#5cc4ff','#f2fdff','wave',.9,()=>{const d=k.b.x<k.a.x?-1:1;put('wave',{dx:-.75*d,go:[1.1*d,.05],s:[1.2,2.3],w:-d,life:720,o:.5,worn:.55,hot:1,add:.45,rot:-.15*d,spin:.35*d});put('splash',{floor:1,flat:.55,s:[.8,2.2],wait:220,life:560,o:.3,worn:.6,add:.6});spray('drop',14,k.b,{wait:200,up:.7,fall:1.4,r:[.4,1.2],s:[.1,.2],each:{c:'#dff6ff'}})}],
  35:['#ff4e5a','#ffffff','slash',.98,()=>{const d=k.b.x<k.a.x?-1:1;['#4f86ff','#ffffff','#ff4a56'].forEach((c,i)=>stroke(k.b,{c,rot:-.38*d,dy:-.3+.27*i,s:[1.9,2.1],w:-d,h:.24,wait:i*55,life:680,o:.5,add:.3,go:[.18*d,-.06]}));each(k.friends.slice(0,2),p=>line({...p,x:p.x-.45*p.u,y:p.y+.35*p.u},{...p,x:p.x+.45*p.u,y:p.y+.35*p.u},{thick:.12,wait:200,c:'#ff7a82'}))}],
  36:['#ff9a4a','#cfe4ff','steam',1,()=>{const y=k.b.g,l=k.row||{x0:k.b.x-3*k.b.u,x1:k.b.x+3*k.b.u};const p={x:l.x0,y:y-.25*k.b.u,g:y,u:k.b.u},q={...p,x:l.x1};line(p,q,{thick:.7,life:720,grow:[.15,1],c:'#ff7a26',a:1.3,add:.45,o:.4});line(p,q,{thick:.2,life:640,c:'#fff0c8'});for(let i=0;i<9;i++)put('smoke',{at:{...p,x:p.x+(q.x-p.x)*(i+.5)/9},dy:-.1,go:[.35,-.3],s:[.8,1.9],rot:i*2,spin:.4,life:1000,wait:i*38,i:.12,o:.4,a:1.2,add:.1,hot:.25,c:i%2?'#c3d2ea':'#f0dccb'});for(let i=0;i<10;i++)put('streak',{at:{...p,x:p.x+(q.x-p.x)*Math.random()},dy:any(-.9,-.2),s:.7,h:.18,rot:1.9,go:[-.2,.6],life:360,wait:any(0,360),a:.55,c:'#cfe4ff'})}],
  64:['#d8ecff','#fffbe6','wind',.94,()=>{const g=k.covered.length?k.covered:[k.healed[0]||k.b];each(g,(p,i)=>{put('beam',{at:p,dy:-.35,s:2,w:.95,life:1050,wait:120+i*80,i:.3,a:.65,c:'#fff0c4'});for(let j=0;j<3;j++)put('cloud',{at:p,dx:(j-1)*.42,dy:-1+.1*(j%2),go:[(1-j)*.16,.05],s:[.8,1.25],life:1150,wait:i*80+j*50,i:.22,o:.6,add:.12,hot:.8,a:.95,c:'#eef6ff'});rise('spark',4,p,{wait:260})})}],
  // 사실주의
  37:['#ffd25a','#d8f59a','grain',1,()=>{const p=k.healed[0]||k.b,n=some(16);for(let i=0;i<n;i++)put('grain',{at:k.a,to:{...p,x:p.x+any(-.7,.7)*p.u,y:p.y+any(.15,.6)*p.u},arc:any(.5,1.1),s:any(.12,.2),spin:any(-5,5),ease:linear,life:any(320,470),wait:any(0,170),o:.9,add:.1,hot:.25,a:1.4,c:i%3?'#f2b733':'#ffe08a'});for(let i=0;i<5;i++)put('leaf',{at:p,floor:1,dx:(i-2)*.24,s:[.1,.42],rot:(i-2)*.35,go:[0,-.18],wait:430+i*50,life:800,o:.6,add:.1,a:1.4,ease:back,c:'#8fcf4e'});glow(p,1.6,{wait:380,c:'#ffcf52'})}],
  69:['#9fe0c8','#f3ffe9','wave',1.2,()=>{put('slash',{dx:-.2,s:[1.3,1.8],rot:.5,spin:1.5,life:340,hot:1});put('slash',{dx:.2,s:[1.3,1.8],w:-1,rot:-.5,spin:-1.5,life:340,wait:150,hot:1,c:k.c2});put('ripple',{floor:1,flat:.45,s:[.6,2],wait:120,life:640,o:.3});const n=Math.min(4,k.casts);for(let i=0;i<n;i++)line({...k.a,x:k.a.x-.6*k.a.u,y:k.a.y+(.1+.16*i)*k.a.u},{...k.a,x:k.a.x+.4*k.a.u,y:k.a.y+(.1+.16*i)*k.a.u},{thick:.09,wait:200+i*50,c:k.c2})}],
  38:['#f3e7b8','#fffdf0','paper',1,()=>{k.wait=480;sign('scrap',k.b,1.25,{rot:-.12,add:.05,hot:.2,c:'#f6ecc4',life:760});put('scribble',{s:[1,1.1],rot:-.1,life:640,wait:70,add:0,hot:0,c:'#2b2417',o:.6});flash(k.b,1.1);spray('scrap',7,k.b,{r:[.5,1.1],s:[.1,.2],fall:.7,add:.1})}],
  39:['#c9a27a','#f3e3cc','stone',1,()=>{ring(k.a,1.8);spray(['shard','shard2'],9,k.a,{r:[.5,1],up:.35,fall:.8,s:[.16,.3],add:.1,each:{c:'#d8bd9a',hot:.5}});put('crack',{floor:1,flat:.55,s:[.5,1.8],wait:120,life:900,o:.5,worn:.6,c:'#ffd9a8'});spray(['shard','shard2'],8,k.b,{wait:120,r:[.4,.95],up:.4,fall:1,s:[.12,.24],add:.1,each:{c:'#cdb08a',hot:.4}});put('smoke',{floor:1,flat:.6,s:[.8,1.7],wait:120,c:'#8f7355',add:.1,hot:0,a:.6,life:760})}],
  // 인상주의
  0:['#74e0cf','#ffd3e6','water',1,()=>{for(let i=0;i<3;i++)put('ripple',{floor:1,flat:.46,s:[.6,3.3-.35*i],wait:i*150,life:950,o:.25,a:1.1-.2*i,rot:i*2,c:i%2?'#8fc0ff':'#5fdcc8'});each(k.hits,(p,i)=>put('lily',{at:p,floor:1,flat:.6,dy:.06,s:[.2,p===k.b?1.7:1.2],spin:.7,wait:80+i*70,life:1150,ease:back,o:.62,worn:.5,add:.05,hot:.8,a:1.5,c:i%2?'#ffe27a':'#ff9cc8'}));rise('spark',6,k.b,{r:1.2,s:[.12,.24]})}],
  2:['#c9a5ff','#fff2ff','pistol',1.15,()=>{for(let i=0;i<2;i++){const y=(i?1:-1)*.12;line({...k.a,y:k.a.y+y*k.a.u},{...k.b,y:k.b.y+y*k.b.u},{early:1,thick:.2,wait:i*110,life:260,c:k.c2});stroke(k.b,{rot:i?.5:-.45,dy:y*1.3,wait:i*110,s:1.3,h:.34,life:560,add:.05,hot:.15,c:i?'#ff9fd0':'#a97cf0'});flash(k.b,.75,{dx:i?.2:-.15,dy:y,wait:i*110})}spray('dot',6,k.b,{wait:170,s:[.06,.12],fall:.3})}],
  1:['#ffc46a','#ffe9f4','chime',1,()=>{const p=k.healed[0]||k.b;put('beam',{at:p,dy:-.35,rot:-.2,s:2.2,w:1.1,life:1000,i:.2,a:1,add:.3,hot:.2,c:'#ffc766'});glow(p,1.7,{c:'#ffb648',a:.7,add:.5});for(let i=0;i<some(11);i++)put('dot',{at:p,dx:any(-.75,.75),dy:any(-.8,.5),s:any(.16,.42),go:[any(-.1,.1),any(.05,.25)],wait:any(0,330),life:any(520,800),i:.3,o:.5,a:.85,hot:.1,add:.35,c:['#ffc95e','#ff9cc0','#c9a4ff'][i%3]});halo(p,1.4)}],
  25:['#f1c56e','#d8e6ff','shield',.98,()=>{sign('frame',k.a,1.7,{w:.82,h:1.1,add:.4});for(let i=0;i<some(12);i++)put('dot',{at:k.a,dx:any(-.48,.48),dy:any(-.42,.42),s:any(.12,.26),wait:any(40,260),life:640,a:.8,hot:.2,add:.45,c:['#f7b7c9','#a8cdf0','#cfe3a0','#ffe3a0'][i%4]});ring(k.a,1.7);each(k.covered.filter(p=>p!==k.a),p=>sign('frame',p,1.05,{w:.82,h:1.1,wait:160,a:.85}))}],
  26:['#8fdcea','#f5fbff','water',.86,()=>{for(let j=0;j<2;j++)for(let i=0;i<2;i++)put('ripple',{floor:1,flat:.4,s:[.8,3.2],wait:j*230+i*90,life:760,o:.25,rot:i*2+j,a:j?.55:.95,c:j?'#c5d5ff':'#8fdcea'});for(let i=0;i<some(12);i++)put('streak',{floor:1,dx:any(-1.2,1.2),dy:any(-.5,.45),s:any(.7,1.3),h:.3,go:[any(-.18,.18),0],wait:any(0,420),life:any(420,680),i:.3,a:1,c:i%2?'#eaf8ff':'#7fdcea'});each(k.hits,p=>flash(p,.7,{wait:230}))}],
  27:['#7fe0d2','#ffd5e6','bow',1.3,()=>{for(let i=0;i<4;i++)put('ring',{dy:.42-.3*i,flat:.3,s:[.5,1.35-.17*i],spin:5,rot:i*1.6,wait:i*75,life:560,o:.35,worn:.6,add:.45,c:i%2?'#ffb3d0':'#5fdcc8'});spray('feather',9,k.b,{wait:120,r:[.5,1.1],fall:.3,s:[.18,.3]});halo(k.b,1.5,{wait:60,c:k.c2})}],
  28:['#ffd06e','#e9d3ff','chime',.84,()=>{const p=k.healed[0]||k.b;for(const d of [-1,1])put('slash',{at:p,dx:d*.55,dy:.02,go:[-d*.42,0],s:[1.5,1.75],w:d,life:1150,ease:soft,i:.18,o:.6,worn:.4,add:.25,hot:.25,a:1.2,c:d<0?'#ffc255':'#c9a0ff'});glow(p,1.7,{wait:200,life:800,c:'#ffd98a',a:.75});rise('heart',4,p,{wait:260,s:[.12,.2]})}],
  29:['#ff8a3c','#fffbe2','boom',.86,()=>{k.wait=360;put('smoke',{s:[1,2.4],c:'#7d6a4a',add:.03,hot:.15,life:980,spin:.5,a:1.3});put('burst',{s:[1,2.7],life:420,o:.2,c:'#ffb14a',hot:.9,a:1.2});glow(k.b,2.3,{c:'#ff7a22',a:1,life:460});ring(k.b,2.5);ring(k.b,1.7,{wait:110,c:'#8fd05f'});spray('spark',16,k.b,{r:[.6,1.6],fall:.7,up:.3,s:[.14,.3],each:{hot:1}})}],
  // 후기인상주의
  4:['#8fb6f0','#ffd9a0','stone',.88,()=>{const g=1+.09*Math.min(4,k.casts-1);sign('mountain',k.a,1.85*g,{dy:-.05,tall:[.2,1],add:.05,hot:.25,a:1.15,life:1050,c:'#8fb0ee'});ring(k.a,1.9*g,{c:'#f0b26a'});spray('shard',6,k.a,{r:[.5,1],up:.2,fall:.5,add:.2,s:[.12,.2]})}],
  5:['#ff9d3f','#c6f08a','drum',.95,()=>{for(let i=0;i<8;i++)put('leaf',{orbit:[1.15,.35],from:i*TAU/8,sweep:2.4,squash:.75,face:1,s:[.5,.32],life:640,i:.1,o:.6,add:.1,a:1.4,c:i%2?'#ff8c2e':'#7fc552'});flash(k.b,1.2,{wait:180});ring(k.b,1.6,{wait:150});for(let i=0;i<some(9);i++)put('dot',{at:k.b,to:k.a,arc:any(-.5,.7),s:any(.1,.2),wait:260+i*32,life:420,o:.85,ease:soft,c:i%2?'#ffcf74':'#c6f08a'});glow(k.a,1.4,{wait:620,c:'#c6f08a'})}],
  3:['#ffd84a','#8fb4ff','star',1,()=>{put('swirl',{s:[1.3,3.4],flat:.72,spin:-2.4,even:1,life:1200,o:.45,worn:.5,hot:.15,add:.3,a:1.25,c:'#3f6fe8'});put('swirl',{s:[.6,1.8],flat:.72,spin:-3.4,even:1,rot:1,life:1100,o:.45,worn:.5,hot:.35,add:.4,wait:60,c:'#ffcf3d'});each(k.hits.filter(p=>p.far),(p,i)=>{line({...p,x:p.x-1.1*p.u,y:p.y-1.7*p.u},p,{thick:.2,wait:220+i*90,life:260,c:k.c1});put('swirl',{at:p,s:[.4,1.4],spin:-3,wait:340+i*90,life:700,worn:.5,add:.4,c:'#ffcf3d'})});spray('spark',9,k.b,{r:[.7,1.6],s:[.16,.32],up:.2})}],
  // 신인상주의
  41:['#ff8fb4','#ffe27a','dots',1.1,()=>{const p=k.healed[0]||k.b,n=some(26);for(let i=0;i<n;i++)put('dot',{at:p,dy:.25,orbit:[1.2-.035*i,.22+.012*i],from:i*.62,sweep:2.1,squash:.6,up:.55,s:any(.12,.2),wait:i*15,life:760,o:.65,hot:.15,add:.25,a:1.3,c:['#ff7aa6','#ffd84f','#ff9c4a','#b48cff'][i%4]});glow(p,1.5,{wait:260,c:'#ffc58a'})}],
  42:['#6fb4ff','#ffe66b','dots',.88,()=>{line(k.a,k.b,{early:1,thick:.14,life:260});for(let j=0;j<3;j++)for(let i=0;i<9+3*j;i++){const a=TAU*i/(9+3*j)+j*.3,r=.3+.34*j;put('dot',{dx:r*.4*Math.cos(a),dy:r*.4*Math.sin(a),go:[r*.8*Math.cos(a),r*.7*Math.sin(a)],s:[.24-.03*j,.13],wait:j*95,life:560,o:.5,hot:.15,add:.25,a:1.3,c:['#4f9dff','#ffdc3d','#a678ff'][j]})}flash(k.b,.8,{wait:70})}],
  // 야수주의
  77:['#ffb03a','#ff4f5e','glass',1,()=>{const hues=['#ff4f5e','#4f8dff','#ffc23a'];put('glass',{at:k.a,floor:1,flat:.52,s:[1,2.7],spin:.7,life:1200,i:.1,o:.55,add:.25,hot:.25,a:1.2,deep:1,c:'#ffa62b'});hues.forEach((c,i)=>put('beam',{at:k.a,dx:(i-1)*.5,dy:-.35,s:2,w:.42,rot:(i-1)*.16,wait:90+i*60,life:900,a:1.1,add:.4,hot:.2,c}));each(k.friends.filter(p=>p.close),(p,i)=>put('beam',{at:p,dy:-.25,s:1.7,w:.6,wait:180,life:760,a:.7,c:hues[i%3]}))}],
  43:['#ffb03a','#ff4f5e','glass',1,()=>{ring(k.a,2);sign('facet',k.a,1.5)}],
  44:['#4fa3ff','#dff3ff','water',1.22,()=>{const p=k.healed[0]||k.b;stroke(p,{s:2,h:.66,rot:-.12,c:'#2f86f0',life:1000,add:.05,hot:.1,a:1});put('splash',{at:p,s:[.7,1.9],life:640,o:.3,worn:.7,add:.2,a:.8,wait:80,c:'#5fb0ff'});put('scribble',{at:p,s:[1.05,1.3],spin:.3,wait:110,life:820,hot:1,c:k.c2,worn:.5,a:1.2});spray('drop',7,p,{wait:120,up:.4,fall:.9,s:[.1,.18]})}],
  45:['#ff3b2e','#ffd24a','paint',.86,()=>{stroke(k.b,{rot:-.5,s:1.9,h:.42,life:900});stroke(k.b,{rot:.45,s:1.8,h:.38,wait:110,life:900,c:'#ffd24a'});for(let i=0;i<some(9);i++)put('drop',{dx:any(-.6,.6),dy:any(-.3,.2),s:any(.14,.26),go:[0,.12],fall:.75,ease:linear,wait:220+any(0,900),life:620,o:.75,add:.15,hot:.5,c:i%3?'#ff3b2e':'#ffd24a'})}],
  46:['#ff6a21','#ffd95a','fire',1,()=>{const n=some(11);for(let i=0;i<n;i++){const a=TAU*i/n;put('flame',{at:k.a,floor:1,dx:.72*Math.cos(a),dy:.3*Math.sin(a)-.32,s:[.45,.9],go:[0,-.14],tall:[.5,1.2],wait:i%4*45,life:any(600,860),o:.45,worn:.5,hot:.45,add:.35,a:1.35,c:i%2?'#ff4f12':'#ff8a1c'})}ring(k.a,2.1);glow(k.a,2,{c:'#ff5a1a'})}],
  47:['#ff7a52','#ffe0c4','drum',1.12,()=>{put('dance',{floor:1,flat:.6,s:[1.5,3],spin:2.1,even:1,life:1250,i:.12,o:.62,worn:.5,hot:.35,add:.1,a:1.5,c:'#ff5a30'});put('halo',{floor:1,flat:.55,s:[.8,3.2],life:800,c:'#5fc98a',o:.3});flash(k.b,1.1,{wait:80});each(k.friends.slice(0,4),p=>put('dance',{at:p,floor:1,flat:.55,s:[.5,1.2],spin:1.8,wait:180,life:760,add:.2,a:1.3,c:'#ff8a62'}))}],
  // 입체주의
  50:['#d8b083','#f7ead2','paper',.82,()=>{sign('facet',k.a,1.9,{life:1050,add:.05,c:'#c99a62',hot:.5,a:1.35});put('wood',{at:k.a,s:[.6,1.1],rot:-.35,life:950,o:.6,add:.1,a:1.1,c:'#a8703a'});halo(k.a,2,{c:'#d8b083'});spray('scrap',5,k.a,{r:[.6,1],s:[.12,.22],add:.1})}],
  51:['#e0b27a','#cfe0ff','glass',.8,()=>{[[-2.3,'#e0b27a'],[-.2,'#8fb2ff'],[1.9,'#ffd9b0']].forEach(([a,c],i)=>{const w=i*140;put('tri',{dx:.75*Math.cos(a),dy:.75*Math.sin(a),go:[-.6*Math.cos(a),-.6*Math.sin(a)],s:[1,.8],rot:a+Math.PI/2,wait:w,life:380,o:.55,hot:.9,add:.5,c});put('facet',{s:[.7,1.8],rot:a,wait:w+90,life:620,o:.35,worn:.6,add:.05,hot:.4,a:1.35,c});flash(k.b,.8,{wait:w+90})})}],
  // 추상
  48:['#ffd23f','#ff5f6d','note',1,()=>{const t=(k.casts-1)%3;if(!t){put('rings',{s:[.3,1.7],ease:back,life:900,o:.5,worn:.5,add:.4,c:'#ffd23f'});put('dot',{s:[.2,.62],ease:back,wait:80,life:760,c:'#ff5f6d',add:.3});flash(k.b,1.5,{wait:60})}else if(t===1){const l=k.row||{x0:k.b.x-3*k.b.u,x1:k.b.x+3*k.b.u},p={x:l.x0,y:k.b.y,g:k.b.g,u:k.b.u},q={...p,x:l.x1};line(p,q,{thick:.95,c:'#3f8cff',life:800,o:.5,add:.3,a:1.6,hot:.7});line({...p,y:p.y+.34*p.u},{...q,y:q.y-.34*q.u},{thick:.5,c:'#ff4f5f',wait:80,life:740,o:.5,add:.2,a:1.6,hot:.4});each(k.hits,s=>put('dot',{at:s,s:[.2,.5],wait:120,life:520,c:'#ffd23f',add:.4}))}else{put('tri',{floor:1,flat:.62,s:[1.4,4.6],rot:.2,spin:.35,life:1050,o:.45,add:.45,c:'#5fa8ff'});put('rings',{floor:1,flat:.6,dx:.7,s:[.6,1.9],wait:90,life:900,add:.4,c:'#ffd23f'});put('tri',{floor:1,flat:.62,dx:-.7,s:[.7,2.2],rot:2.4,wait:130,life:860,add:.4,c:'#ff5f6d'})}}],
  49:['#ffffff','#ffd83d','grid',.86,()=>{const w=area.w,h=area.h,c=k.b,u=c.u,bar=(x,y,sx,sy,o)=>put('bar',{at:{x,y,u},fix:1,s:1,w:sx/u,h:sy/u,life:760,i:.08,o:.5,add:.2,hot:0,...o});bar(w/2,c.g,w*.84,.07*u,{grow:[.1,1],c:'#ffffff'});bar(c.x,h/2,.07*u,h*.84,{tall:[.1,1],c:'#ffffff'});bar(c.x-.42*u,c.g-.3*u,.72*u,.52*u,{c:'#e8392f',wait:70,a:.8});bar(c.x+.42*u,c.g+.3*u,.72*u,.52*u,{c:'#2f62d9',wait:130,a:.8});bar(c.x+.42*u,c.g-.3*u,.72*u,.52*u,{c:'#ffd83d',wait:190,a:.75})}],
  // 다다이즘
  70:['#d9c6e8','#fff7ea','paper',1.12,()=>{rain('scrap',13,k.a,{r:.9,turn:1,s:[.2,.4],lag:340,each:{add:.1,hot:.3,c:'#f2e6d2'}});halo(k.a,1.9,{wait:200});sign('halo',k.a,1.5,{wait:220,c:'#b98ad8',add:.8})}],
  71:['#ffffff','#e6ecff','shutter',1,()=>{put('glow',{s:[2,3],life:240,i:.05,o:.2,a:.9,hot:1,c:'#ffffff'});put('iris',{s:[2.7,1.7],spin:1.4,life:820,i:.1,o:.5,add:.15,hot:.6,a:.62,c:'#c9d4ea'});halo(k.b,3.1,{wait:120});each(k.hits,p=>put('halo',{at:p,s:[1.1,.7],wait:200,life:620,c:'#ffffff'}))}],
  72:['#e85ad0','#c9a3ff','machine',1,()=>{put('gear',{dx:-.34,dy:-.1,s:[.7,1.3],spin:3.2,even:1,life:900,i:.08,o:.6,add:.35,hot:.5});put('gear',{dx:.44,dy:.28,s:[.5,.9],spin:-4.4,even:1,rot:.26,life:900,wait:60,i:.08,o:.6,add:.35,hot:.5,c:'#a981ff'});['D','A','D','A'].forEach((n,i)=>put(n,{orbit:[.3,1.15],from:i*TAU/4-.6,sweep:1.5,s:[.2,.46],wait:120+i*50,life:760,o:.6,add:.4,hot:.7}));flash(k.b,.9)}],
  52:['#d9a566','#fff0d6','stairs',1,()=>{for(let i=0;i<5;i++){put('slash',{aim:1,dx:-.62+.31*i,dy:-.5+.24*i,s:[1.05,1.45],rot:-.15+.12*i,spin:.35,wait:i*85,life:500,o:.4,worn:.6,hot:.35,add:.3,a:1.3,c:i%2?'#f0bd78':'#c47f35'})}flash(k.b,1.2,{wait:360});spray('spark',5,k.b,{wait:360})}],
  73:['#ff9340','#ffe9c9','machine',.76,()=>{for(let i=0;i<3;i++)halo(k.b,3.1,{wait:i*130,flat:.55,c:i%2?'#ffe9c9':'#ff9340'});sign('eye',k.b,1.25,{add:.7});put('gear',{dx:-.75,dy:-.35,s:[.4,.75],spin:3,even:1,life:820,add:.35,hot:.4});put('gear',{dx:.75,dy:-.35,s:[.4,.75],spin:-3,even:1,life:820,add:.35,hot:.4});each(k.hits,(p,i)=>put(i%2?'A':'D',{at:p,dy:-.2,go:[0,-.55],s:[.45,.25],wait:220+i*50,life:640,add:.4}))}],
  74:['#ff4438','#f4efe4','paper',.9,()=>{k.wait=300;flash(k.b,1.6);put('facet',{s:[.7,1.9],life:620,o:.3,worn:.6,add:.25,c:'#d8d2c6'});stroke(k.b,{rot:-.55,s:1.8,h:.26,c:'#ff4438',wait:70});ring(k.b,1.9,{c:'#ff4438'});spray('scrap',10,k.b,{r:[.5,1.4],fall:.7,up:.2,s:[.12,.26],add:.1,each:{c:'#efe8d8'}})}],
  // 초현실주의
  53:['#ff9f7a','#fff1e2','brush',1.1,()=>{put('scribble',{s:[.5,1.8],spin:1,life:820,i:.08,o:.45,worn:.7,hot:.3,add:.3,a:1.4,c:'#ff8a5c'});put('scribble',{s:[.4,1.4],rot:2,spin:-1.3,wait:100,life:760,worn:.7,hot:.4,add:.3,a:1.3,c:'#ffe0b8'});spray('dot',12,k.b,{r:[.3,1],s:[.04,.09],fall:.8,each:{c:'#ffdca8'}})}],
  54:['#8fb8ff','#ffe58a','star',1.18,()=>{const p=k.healed[0]||k.b;put('stars',{at:p,dy:-.1,s:[1.3,2.1],spin:.16,life:1150,i:.12,o:.62,worn:.4,hot:1,a:1.5,c:'#a9c8ff'});glow(p,1.7,{c:'#3f6fe8',a:.55,life:900});put('moon',{at:p,dx:.62,dy:-.72,s:[.2,.42],life:1000,wait:120,c:'#ff6a5e',add:.4});rise('spark',7,p,{s:[.16,.32]});each(k.healed.slice(1),q=>{line(p,q,{thick:.07,wait:180,life:640,c:'#cfe0ff'});put('spark',{at:q,s:[.4,1.1],wait:300,life:640,c:'#ffe58a'})})}],
  75:['#7f8dff','#d9f2ff','wind',1.04,()=>{put('streak',{at:k.a,to:k.b,arc:1.3,s:1.5,h:.4,life:420,ease:soft,o:.9,hot:.8,rot:k.b.x<k.a.x?-.5:.5,spin:k.b.x<k.a.x?1:-1});k.wait=330;put('moon',{dx:-.2,dy:-.95,s:[.5,1],life:1000,o:.6,add:.4,c:'#ffe9a8'});ring(k.b,3.1);put('smoke',{floor:1,flat:.55,s:[1.6,3.1],life:900,c:'#5a62d8',add:.4,hot:.2,a:.7,spin:.5});rain('feather',7,k.b,{r:1,turn:1,s:[.2,.32]});flash(k.b,1.1)}],
  55:['#b9d18a','#fbf3cf','brush',.8,()=>{sign('wood',k.a,1.7,{life:1050,add:.4,hot:.7});ring(k.a,1.9);each(k.hits,p=>flash(p,.8));spray('leaf',6,k.a,{r:[.5,1],s:[.16,.28],fall:.3})}],
  56:['#a9cdf5','#ffffff','drop',1,()=>each(k.hits.length?k.hits:[k.b],(p,i)=>{const n=Math.min(3,p.times||1),h=k.long>1?.72:1;for(let j=0;j<n;j++){const o={at:p,dx:(j-(n-1)/2)*.55+any(-.12,.12),dy:-1.6*h,go:[0,1.5*h],ease:linear,wait:i*70+j*110,life:400,i:.15,o:.9,add:0};put('man',{...o,s:.9*h,hot:1,a:.9,c:'#cfe2ff'});put('man',{...o,s:.8*h,hot:.75,a:2,c:'#232c44'})}put('smoke',{at:p,floor:1,flat:.5,s:[.5,1.3],wait:i*70+330,life:480,a:.6,add:.3,c:'#cfe2f7'});flash(p,.8,{wait:i*70+330})})],
  57:['#ffcf6a','#fff4d8','clock',1,()=>{put('clock',{s:[1.3,1.9],tall:[1,1.55],life:1300,i:.08,o:.55,worn:.6,hot:.3,add:.35,a:1.25,dy:0,go:[0,.25],ease:soft});put('hand',{s:[1.3,1.9],spin:5,life:1200,i:.08,o:.6,hot:1,c:k.c2});put('hand',{s:[.9,1.3],spin:1.1,rot:1.5,life:1200,i:.08,o:.6,hot:1,c:k.c2});for(let i=0;i<some(8);i++)put('drop',{dx:any(-.7,.7),dy:.35,s:any(.14,.28),fall:.8,ease:linear,wait:380+any(0,380),life:560,o:.7,add:.35});each(k.hits,p=>halo(p,1.1,{wait:160,s:[1.2,.8],life:900}))}],
  // 팝아트
  58:['#ff6f61','#ffe08a','drop',.8,()=>{ring(k.a,1.8);put('pin',{dy:-1.5,go:[0,1.35],s:1.7,ease:t=>Math.min(1,(t/.28)**2),life:950,i:.05,o:.7,add:0,hot:.3,a:1.7,c:'#e3a869'});k.wait=230;ring(k.b,1.8);flash(k.b,1.2);put('shine',{s:[.7,1.7],life:480,o:.4,c:'#ffe08a'})}],
  59:['#ff4d5e','#ffd6dc','chime',1.3,()=>each(k.healed.length?k.healed:[k.b],(p,i)=>{put('heart',{at:p,dy:-.15,go:[0,-.45],s:i?[.25,.5]:[.4,1],ease:back,wait:i*45,life:950,o:.6,add:0,hot:.45,a:1.7,c:i%2?'#2fa86a':'#f2263c'});halo(p,i?1:1.5,{wait:i*45,c:'#ff8f9b'});if(!i)rise('heart',5,p,{s:[.1,.2]})})],
  76:['#ffd23f','#ff7ab0','snip',1,()=>{put('cut',{s:[1.7,1.25],rot:-.12,life:760,i:.08,o:.5,hot:1,add:.6,c:'#ffffff'});slash(k.b,{rot:-.8,c:'#ff7ab0',wait:80});for(let i=0;i<some(7);i++)put(i%2?'bar':'print',{at:k.b,to:k.a,arc:any(.2,.9),s:any(.2,.34),spin:any(-3,3),wait:180+i*38,life:460,o:.85,add:.1,ease:soft,c:['#ffd23f','#ff7ab0','#5ac8d8'][i%3]});sign('cut',k.a,1.35,{wait:560,add:.6,c:'#ffd23f',life:640})}],
  60:['#ff5fa8','#ffe14d','stamp',1,()=>{[['#ff5fa8',-1,-1],['#ffe14d',1,-1],['#3fc9e6',-1,1],['#ff8a3c',1,1]].forEach(([c,x,y],i)=>put('print',{dx:x*.62,dy:y*.55-.1,s:[1.5,1.16],wait:i*95,life:800-i*40,i:.06,o:.55,add:.12,hot:.2,c}));each(k.hits,(p,i)=>flash(p,.8,{wait:120+i*60}))}],
  61:['#ffe03a','#ff3b3b','bang',1,()=>{put('halftone',{s:[1.4,3.2],life:760,o:.4,add:.1,hot:0,c:'#ff4a4a',a:.85});put('comic',{s:[.6,2.1],ease:back,rot:-.1,life:760,i:.05,o:.55,add:.1,hot:.45,a:1.2,c:'#ffd21f'});flash(k.b,1.6);spray('spark',9,k.b,{r:[.9,1.6],s:[.2,.36]})}],
  62:['#ffe14d','#ff5fa8','zap',1,()=>{for(let i=0;i<3;i++)put('shine',{s:[.5,2.7],wait:i*130,rot:i*.17,life:560,o:.35,hot:.7,c:['#ffe14d','#ff5fa8','#5ee0ff'][i]});put('glow',{s:[.8,2],life:640,c:'#ffe14d',a:.9,hot:.6});flash(k.b,1.2)}],
  // 예술후원가
  30:['#ffd98a','#eaf2ff','bell',1.12,()=>{const p=k.healed[0]||k.b,star=k.friends.filter(q=>q.fighter.role!=='수호요정').sort((x,y)=>y.fighter.atk-x.fighter.atk)[0];put('beam',{at:p,dy:-.35,s:2.2,w:1.1,life:1050,i:.2,a:.75,c:'#fff0c8'});sign('frame',p,1.55,{w:.85,h:1.08,add:.45});rise('spark',5,p);if(star)put('drop',{at:p,to:star,arc:.7,s:.34,wait:260,life:460,c:'#6fb4ff',add:.4})}]
 };
 // Where a fighter stands, or is stepping to: feet, middle of the body and the width of its tile. board.js keeps the tile in percent, so nothing has to be measured in mid-fight.
 function spot(u){
  const [l,t,w,h]=['left','top','width','height'].map(n=>parseFloat(u.el.style[n])/100),g=(t+h*.78)*area.fh+area.m,wide=w*area.fw;
  return {x:(l+w/2)*area.fw+area.m,g,y:g-wide*(finest(u)?.6:.5),u:wide,fighter:u}
 }
 // Sounds that belong to letting go rather than to the hit, and how long the others take to reach their blow.
 const early={bow:1,rifle:1,pistol:1},lead={slash:130,slam:110,wave:240,snip:75,shutter:90,drop:200,grain:200};
 function sound(from,far,mine){
  const [,,clip,pitch]=recipes[from.id],hit=LANDS[far?1:0],rich=full(from),top=finest(from);
  const play=(name,rate,level,wait)=>window.Sound?.play(name,{rate,level:level*(mine?1:.6),wait:Math.max(0,wait)/1000,skill:rich?2:1});
  if(top)play('grand',1,.75,hit-220);
  // Small skills stay in the background, and those of the other side are silent.
  if(rich||mine)play(clip,pitch,rich?.7:.2,early[clip]?RELEASE:hit-(lead[clip]||0)/pitch)
 }
 // from casts at to. seen: hits (Map of enemy to number of blows), healed and covered (Sets), near (enemies beside the caster), friends, close and far (tests), row (left and right end in percent).
 // light: false leaves only the sound.
 function cast(from,to,seen,home,light,mine){
  const recipe=recipes[from.id],far=from!==to&&from.range>1,top=finest(from);
  if(!recipe)return;
  sound(from,far,mine);
  if(!light)return;
  if(!sheet)return void load();
  if(!start())return;
  field=home;place();
  const made=new Map(),of=u=>{if(!made.has(u))made.set(u,spot(u));return made.get(u)};
  const hits=[...seen.hits].map(([u,n])=>Object.assign(of(u),{times:n,far:seen.far(u)}));
  k={a:of(from),b:to===from?hits[0]||(seen.held?of(seen.held):of(from)):of(to),casts:from.casts||1,c1:recipe[0],c2:recipe[1],now:performance.now(),wait:LANDS[far?1:0],
   big:top?1.45:1.14,more:top?1.5:1.25,long:top?1.2:1,hits,healed:[...seen.healed].map(of),covered:[...seen.covered].map(of),near:seen.near.map(of),friends:seen.friends.map(u=>Object.assign(of(u),{close:seen.close(u)})),
   row:seen.row&&{x0:area.m+area.fw*seen.row[0]/100,x1:area.m+area.fw*seen.row[1]/100}};
  k.d=k.b.x<k.a.x?-1:1;
  if(full(from)&&[true,from.star===3,top][slow()]){if(top){const held=k.healed[0]||(to===from?k.a:k.b);veil(.58,{life:1150});gather(held);if(k.hits.length&&to!==from)crown(k.b,2.2);else orbit(held,1.9)}recipe[4]()}
  else for(const p of (k.healed.length?k.healed:to===from?[k.a]:[k.b]).slice(0,3)){glow(p,1.15,{a:.45,life:420});ring(p,1.05,{a:.6,life:420})}
  go()
 }
 const go=()=>{if(!running){running=true;last=0;canvas.style.visibility='visible';requestAnimationFrame(run)}};
 // The revived masterpieces (items 44-53): two colors, a sound, and a drawing for the wearer p and whoever else it touches.
 const relics={
  idol:['#ffcf4d','#fff3c4','',p=>{glow(p,1.7,{a:.8,life:1500,o:.6});rise('spark',5,p,{lag:900})}],
  rise:['#ffcf4d','#fff3c4','choir',p=>{put('beam',{at:p,dy:-.1,s:1.7,w:1.2,life:950,i:.15,a:.85,c:'#ffe9a8'});ring(p,2.2);flash(p,1.3);rise('spark',9,p)}],
  leap:['#d98a52','#ffdcae','wind',p=>{ring(p,1.9,{wait:470});spray('dot',8,p,{wait:470,floor:1,squash:.35,r:[.5,1]})}],
  coil:['#8fe3bf','#eafff2','',(p,men)=>{halo(p,1.6);men.forEach(q=>{put('orbit',{at:q,floor:1,dy:-.18,flat:.46,s:[2.3,1.15],spin:-4,life:620,i:.15,o:.7,hot:.7});ring(q,1.2,{wait:260})})}],
  gaze:['#ffd061','#63d6d8','',p=>{halo(p,6.4,{life:760,a:.75});sign('eye',p,1.05,{dy:-1.12,life:900})}],
  scent:['#a8e8cf','#ffe6a6','',(p,men)=>{halo(p,6.2,{life:900,a:.3});put('smoke',{at:p,dy:-.5,s:[.5,1.1],go:[.1,-.45],life:1000,a:.5,add:.3});men.slice(0,7).forEach(q=>rise('spark',2,q,{s:[.1,.18]}))}]
 };
 function mark(kind,units,home,mine){
  const [c1,c2,clip,drawing]=relics[kind];
  if(clip)window.Sound?.play(clip,{level:mine?.5:.3,skill:1});
  if(!sheet)return void load();
  // What comes back every few seconds goes first on a slow device.
  if(slow()&&['coil','gaze','scent'].includes(kind)||!start())return;
  field=home;place();
  const [p,...others]=units.map(spot);
  k={a:p,b:p,c1,c2,now:performance.now(),wait:0,big:1,more:1,long:1,d:1,hits:[],healed:[],covered:[],near:[],friends:[]};
  drawing(p,others);go()
 }
 return {load,cast,mark,full,finest,cells,recipes,state:()=>({ready:!!sheet,alive:list.length,pace:Math.round(pace),slow:slow(),running})}
})();
