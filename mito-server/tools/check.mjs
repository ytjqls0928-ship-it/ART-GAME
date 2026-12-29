// Rule regression check. Run after `node mito-server/prepare.mjs`; the last line must be OK.
import assert from 'node:assert';
import {Atelier as A,Match as M,Studio,Dream,poolTools} from '../engine.gen.js';
const P=A.painters,N=A.names,S=A.schools,sub=p=>p.tags.filter(t=>!S.has(t)),L=N.indexOf('로트레크');
assert(P.length===64-0||P.length===63);assert.equal(L,40);console.log('화가',P.length,'실사용',P.filter(p=>!p.retired).length);
const live=P.filter(p=>!p.retired);assert(live.every(p=>sub(p).length<=2));
assert.deepEqual(P[N.indexOf('마네')].tags.slice(0,2),['인상주의','사실주의']);
const c={};live.forEach(p=>p.tags.forEach(t=>c[t]=(c[t]||0)+1));
for(const t in c){assert(A.effects[t],t);const top=A.thresholds(t).at(-1);assert(t==='바로크'?c[t]*3>=top:c[t]>=top||t==='신인상주의',t+c[t]+'/'+top)}
const tool=poolTools(P,A.unit,[7,14,20],()=>9);
for(let i=0;i<5000;i++)assert.notEqual(tool.starter(),40);
const left=tool.availableStock([{life:100,units:[{id:40,star:1},{id:0,star:2}]}]);assert.equal(left[40],0);assert.equal(left[0],45);assert.equal(left[2],48);
for(let i=0;i<2000;i++)assert(!Dream.exhibition(6,left).offers.some(o=>o.id===40));
// Shop odds depend on the player's level alone. Every movement in a tier has the same chance, however few copies are left.
{const {odds,drawArtist,shares}=tool,five=P.flatMap((p,i)=>p.c===5?[i]:[]);
 assert(odds.length===10&&odds.every(r=>r.length===5&&r.reduce((a,b)=>a+b,0)===100));assert.deepEqual(odds.map(r=>r[4]),[0,0,0,0,0,0,1,2,4,8]);
 for(const few of [10,1])for(let c=1;c<=5;c++){const ids=P.flatMap((p,i)=>p.c===c&&!p.retired?[i]:[]),l=P.map((_,i)=>i%3?10:few),by={};
  for(const [i,w] of shares(ids,l)){by[P[i].tags[0]]=(by[P[i].tags[0]]||0)+w}
  const v=Object.values(by);assert(v.every(w=>Math.abs(w-1/v.length)<1e-9),c+'코 사조별 확률 '+JSON.stringify(by))}
 // Untaken artists keep coming: once the open ones are sold out, the locked ones of that tier step in.
 const src=fs.readFileSync(new URL('../../games/mitochess/board.js',import.meta.url),'utf8'),body=src.match(/function shopPool\(tier,left\)\{[\s\S]*?\n\}/)[0];
 const pick=(l,done=[])=>new Function('pools','quest','availableCard','return '+body)([[],[],[],[],five],{completed:new Set(done)},id=>id===57||id===62||id===29)(4,l);
 const l=P.map(()=>10);assert.deepEqual(pick(l),[29,57,62]);assert.deepEqual(pick(l,[29]),[57,62]);l[57]=l[62]=0;assert.deepEqual(pick(l,[29]),[6,47,51]);assert(five.includes(drawArtist(pick(l,[29]),l)));
 // A student who is out, or who left, gives every card back at once.
 const out={life:0,ended:true,units:[{id:57,star:3}]},gone={life:40,ended:true,units:[{id:62,star:3}]};assert.equal(tool.availableStock([out])[57],10);assert.equal(tool.availableStock([gone])[62],10);assert.equal(tool.availableStock([{...out,life:5,ended:false}])[57],1)}
// unlock workshop
const G=(ids,st=2)=>{const w=Array(37).fill(null);ids.forEach((id,j)=>w[j]={id,star:st,gear:-1});return w};
assert.equal(A.workshopGoal(G([8,9,7,10]))[0],true);assert.equal(A.workshopGoal(G([8,9,7]))[0],false);
// handoff regression: 사실주의 1 / 3 / 4, 인상 1
for(const [n,g,b,pi] of [[1,'활성',0,20],[3,'은',null,40],[4,'금',45,60]]){const u=[39,37,38,29].slice(0,n).map(id=>({id,star:1,gear:-1}));console.log('사실',n,A.synergyGrade('사실주의',u),A.mainRate('사실주의',u),A.value('사실주의',n));}
console.log('인상1',JSON.stringify(A.synergyGrade('인상주의',[{id:0,star:1}])));
// saved board containing the retired artist still fights
M.duel({units:G([40,39,37]),gifts:[],paint:0,level:3},{units:G([8,9]),gifts:[],paint:0,level:3},M.rng(1));
for(const [n,ids] of A.builds){assert(!ids.includes(40));const g=ids.map(id=>({id,star:1,gear:-1}));console.log(n,[...new Set(g.flatMap(u=>sub(P[u.id])))].filter(t=>A.value(t,A.count(g,t))).map(t=>t+A.count(g,t)).join(' '))}
assert.deepEqual([2,3,5].map(n=>A.value('야수주의',n)),[10,20,22]);
assert.deepEqual([1,3,5,7,9].map(n=>A.value('르네상스',n)),[5,7,10,15,25]);
for(const b of A.builds)if(!A.plans[b[0]])assert(b[3]?.learn&&b[3]?.look,b[0]+' 미술사 이야기');
import fs from 'node:fs';import vm from 'node:vm';
const B=vm.runInNewContext(fs.readFileSync(new URL('../../games/mitochess/bonds.js',import.meta.url),'utf8')+';Bonds',{Atelier:A});
for(const x of B.list)assert(x.ids.every(i=>i>=0&&!P[i].retired)&&Object.values(x).every(k=>k!=null),x.title);
console.log('영향 관계',B.list.length);
const base=i=>[P[i].baseHp,P[i].baseAtk];
assert.deepEqual([0,11,14,42,29].map(base),[[100,19],[105,21],[120,25],[135,30],[160,38]]);
assert.deepEqual([9,16,8,13,50].map(base),[[160,19],[168,21],[192,23],[216,30],[270,30]]);
const lone=(id,star)=>{const u={id,star,gear:-1};return A.stats(u,[u],{units:[u],gifts:[],paint:0,level:8},0)};
assert.deepEqual([1,2,3].map(s=>Math.round(lone(42,s).max)),[135,270,743]);
// Inspiration time is added on top of the server's formation limit; both files must agree.
const {formationLimit,roomSizes,joinRoom,makeRoom,play,prepare}=await import('../league.js'),screen=fs.readFileSync(new URL('../../games/mitochess/board.js',import.meta.url),'utf8');
const draftSeconds=+screen.match(/timing=\{[^}]*draft:(\d+)/)[1];
for(let r=1;r<=30;r++)assert.equal(formationLimit(r),90000+([7,14,20].includes(r)?draftSeconds*1000:0)+([6,12,18,24,30].includes(r)?M.raidTime:0),'배치 제한 '+r);
// Monster break-ins: prizes grow every stage, and a pack that escapes costs exactly one tool (or the paint at 1-5).
{const tally=r=>['base','work','kit','paint'].map(k=>M.spoils(r).filter(x=>x===k).length);
 assert.deepEqual([5,11,17,23,29].map(tally),[[1,0,0,3],[1,0,1,4],[2,0,1,5],[0,1,1,6],[1,1,2,8]]);
 assert.deepEqual(Array.from({length:30},(_,i)=>i+1).filter(M.raidDue),[5,11,17,23,29]);
 for(const r of [11,17,23,29])assert.equal(M.salvage(M.spoils(r)).length,M.spoils(r).length-1);
 assert.deepEqual(M.salvage(M.spoils(5)),['base']);
 for(const r of [5,11,17,23,29])assert(M.raid(r).units.filter(Boolean).every(u=>u.monster&&u.hp>0&&u.atk>0));
 assert(M.raidIntro+M.raidTicks*50+2500<M.raidTime);
 // A reforger keeps the class, always changes the piece, and never creates or loses one.
 const bag=Studio.ids.map(()=>0);bag[3]=1;bag[20]=1;
 for(let i=0,a=3,b=20;i<300;i++){const x=Studio.reforge(bag,a),y=Studio.reforge(bag,b);assert(x!==a&&x<8&&y!==b&&y>=8);a=x;b=y;assert.equal(bag.reduce((p,q)=>p+q),2)}
 assert.equal(Studio.reforge(bag,bag.indexOf(0)),-1)}
// Ranked rooms: nobody is left over from four students up, and rooms stay even.
for(let n=4;n<=40;n++){const s=roomSizes(n);assert.equal(s.reduce((a,b)=>a+b),n);assert(Math.min(...s)>=4&&Math.max(...s)<=8&&s[0]-s.at(-1)<=1,'방 나누기 '+n);assert(n===8||Math.max(...s)<=7,'늦은 학생 자리 '+n)}
assert.deepEqual([25,26,27].map(roomSizes),[[7,6,6,6],[7,7,6,6],[7,7,7,6]]);
// Opponents: everyone meets everyone once per cycle; one extra player at odd counts, never the same one twice in a cycle.
for(let n=2;n<=8;n++){const ids=Array.from({length:n},(_,i)=>'p'+i),met={},extra={},cycle=n%2?n:n-1;
 for(let r=3;r<3+cycle;r++){const o=M.order(ids,r);assert.deepEqual([...o].sort(),ids);for(let i=0;i+1<n;i+=2){const k=[o[i],o[i+1]].sort().join();met[k]=(met[k]||0)+1}if(n%2)extra[o.at(-1)]=1}
 assert.equal(Object.keys(met).length,n*(n-1)/2,'상대 순환 '+n);assert(Object.values(met).every(x=>x===1));if(n%2)assert.equal(Object.keys(extra).length,n)}
// The room's clock. The server must know how long a fight and its curtain call take on screen.
{const n=re=>+screen.match(re)[1],curtain=n(/return (\d+)\n\}\n\/\/ After the last blow/)+n(/matches\?750:(\d+)\)/)+n(/cheerTime=(\d+)/)+n(/returnTime=(\d+)/)+60;
 assert(curtain<=M.stageTime&&curtain>M.stageTime-200,'전투 앞뒤 시간 '+curtain);
 for(const t of [0,50,11950,12000,20000,60000])assert.equal(M.gameTime(M.screenTime(t)),t);
 assert(M.screenTime(60000)<=30000,'가장 긴 결투도 화면에서 30초 안');
 const real=Date.now;let now=1e12;Date.now=()=>now;
 try{
  const x=makeRoom(Array.from({length:4},(_,i)=>({uid:i+1,nick:'s'+i})),'2099-01'),me=x.games.map(g=>({technique:null,collected:0,seals:0,botDamage:[0,0,0],life:100,pic:0,level:1,units:structuredClone(g.state.units),gifts:[],ended:false,paint:4,round:1}));
  const go=(i,action)=>{const v=structuredClone(play(x,x.games[i],action,{key:x.games[i].key,state:structuredClone(me[i])},()=>{}));return v},won=(i,v)=>{me[i].life=v.life;me[i].botDamage=v.botDamage;me[i].round++};
  // Nobody prepares for less than thirty seconds, and the screen counts the same time as the server.
  assert(prepare.time>=30000&&prepare.monster>=30000);assert.equal(+screen.match(/prepare:(\d+)\}/)[1]*1000,prepare.time);
  // The last-resort limit comes after the clock at its slowest, so no one is dropped while time is left.
  for(let r=3;r<=30;r++)assert(prepare.hold+prepare.time+prepare.grace<formationLimit(r)-5000,'배치 제한 '+r);assert(prepare.hold+prepare.late+prepare.time+prepare.grace<formationLimit(3)+60000-5000);
  assert.equal(go(0,'sync').clock.ms,prepare.monster);
  for(let r=1;r<=2;r++)for(let i=0;i<4;i++){if(r===2&&i===3)now+=9000;won(i,go(i,'fight'))}
  // Round three opens a full preparation after the last player is back, so nobody arrives at a clock of their own.
  const at=[0,1,2,3].map(i=>go(i,'sync').clock);assert(at.every(c=>c.round===3&&c.ms===at[0].ms&&c.ms>=prepare.time+M.stageTime),JSON.stringify(at));
  now+=at[0].ms;for(const i of [0,1])assert(go(i,'fight').waiting);
  // The shop stays open after confirming: the purchase is granted, and the confirmed formation does not change.
  {const id=A.painters.findIndex((p,j)=>p.c===1&&!p.retired&&!me.some(m=>m.units.some(u=>u?.id===j))),before=structuredClone(x.games[1].ready);
   assert(play(x,x.games[1],'sync',{key:x.games[1].key,state:structuredClone(me[1]),claim:id,order:1},()=>{}).ok);
   me[1].units[30]=A.unit(id);go(1,'sync');assert.deepEqual(x.games[1].ready,before);assert(x.games[1].state.units[30]);assert(go(1,'fight').waiting)}
  // Two tablets went quiet. Their last formation fights shortly after the clock, and they see that very fight.
  now+=prepare.grace;const v=go(0,'fight');assert(!v.waiting&&!v.mine&&v.clock.round===4);
  const late=go(2,'fight');assert.deepEqual(late.mine.units,x.games[2].state.units);assert.equal(late.clock.ms,v.clock.ms);
  // Everyone walks home together, after the longest duel, and then has the same time to prepare.
  assert.equal(late.back,v.back);assert.equal(v.back,M.fightTime(Math.max(...x.games.map(g=>g.result.time))));assert.equal(v.clock.ms,v.back+prepare.time);
  assert.deepEqual([x.games[3].last,x.games[3].left],[3,undefined]);
  // Back one round later without having seen the last result: nothing more is decided for this student until they have.
  won(0,v);won(1,go(1,'fight'));won(2,late);
  // Real screens report every second; a minute of silence means that the student has left.
  for(const part of [v.clock.ms/2,v.clock.ms/2+prepare.grace]){for(const i of [0,1,2,3])go(i,'sync');now+=part}
  for(const i of [0,1,2])assert(go(i,'fight').waiting);
  won(3,go(3,'fight'));assert(!go(3,'fight').waiting);
  // After a break-in everyone leaves as soon as the last one has picked up the prizes; someone out of reach does not count.
  {const y=makeRoom([1,2,3].map(uid=>({uid,nick:'s'})),'2099-01');y.games=y.games.filter(g=>!g.ai);for(const g of y.games){g.round=6;g.last=5;g.seen=now}
   const say=(i,done)=>play(y,y.games[i],'sync',{key:y.games[i].key,state:{...structuredClone(y.games[i].state),paint:4,round:5},done},()=>{}).together;
   assert.equal(say(0),undefined);assert.equal(say(0,5),false);assert.equal(say(1,5),false);assert.equal(say(2,5),true);assert.equal(say(0,5),true);
   delete y.games[2].done;assert.equal(say(0,5),false);now+=11000;y.games[1].seen=now;assert.equal(say(0,5),true)}
 }finally{Date.now=real}}
// Late students: free seat, monster rounds and the first minute only; never the same student twice.
{const R=n=>makeRoom(Array.from({length:n},(_,i)=>({uid:i,nick:'s'+i})),'2026-12'),x=R(7);assert(!joinRoom(x,{uid:3,nick:'a'}));assert(joinRoom(x,{uid:9,nick:'a'}));assert.equal(x.games.length,8);assert(!joinRoom(x,{uid:10,nick:'b'}));
 const y=R(6);y.games[0].round=3;assert(!joinRoom(y,{uid:9,nick:'a'}));const z=R(6);z.created-=61000;assert(!joinRoom(z,{uid:9,nick:'a'}));assert(!joinRoom(R(1),{uid:9,nick:'a'}))}
// Boucher: guards the strongest non-healer below 70% health, otherwise the weakest ally.
{const {Combat:C}=await import('../engine.gen.js'),u=(role,atk,hp)=>({role,atk,hp,max:100}),a=u('명사수',90,69),b=u('탱커',20,10),h=u('수호요정',200,5);
 assert.equal(C.patronTarget([b,h,a]),a);a.hp=70;assert.equal(C.patronTarget([b,h,a]),h);assert.equal(C.patronTarget([h]),h);
 assert.equal(P[C.patron.id].name,'부셰');assert.equal(lone(C.patron.id,1).startMana,10);assert.equal(lone(1,1).startMana,0);
 const mk=(side,pos,o)=>({side,pos,id:1,star:1,hp:1000,max:1000,atk:0,res:0,crit:0,first:0,extra:0,execute:0,heal:0,equip:{},...o});
 const star=mk(0,28,{id:21,role:'명사수',atk:50}),guard=mk(0,35,{id:22,role:'수호요정',atk:10,startMana:40}),foe=mk(1,21,{id:0,role:'괴물'});
 const tick=C.create([[star,guard],[foe]],{move(){},effect(){},heal(){},attack(){}},()=>.9);for(let i=0;i<60;i++)tick();
 assert.equal(star.shield,150);assert.equal(guard.shield,0)}
// Battle pace: softer hits on fuller boards, no sudden jumps, then a climb that always finishes.
{const {Combat:C}=await import('../engine.gen.js'),near=(a,b)=>assert(Math.abs(a-b)<1e-3,a+' '+b);
 [[3,.9],[5,.75],[8,.55],[12,.55]].forEach(([n,v])=>near(C.paceAt(n,0),v));for(let n=1;n<=8;n++)assert(C.paceAt(n,0)<=C.paceAt(n-1,0));
 near(C.paceAt(8,15000),.55);near(C.paceAt(8,25000),.99)}
assert.deepEqual([A.gradeRate('야수주의','은',3),A.gradeRate('야수주의','금',5),A.gradeRate('팝아트','금',5)],[22,38,45]);
// Van Gogh hits for 160%, other mages 135%; Cassatt shields a hurt ally for 25%.
{const {Combat:C}=await import('../engine.gen.js');assert.deepEqual([P[C.gogh.id].name,P[C.cassatt.id].name],['고흐','카사트']);
 const mk=(side,pos,o)=>({side,pos,id:0,star:1,hp:1000,max:1000,atk:0,res:0,crit:0,first:0,extra:0,execute:0,heal:0,equip:{},...o});
 const first=id=>{let d=0;const a=mk(0,28,{id,role:'마법사',atk:100,startMana:40}),b=mk(1,21,{role:'괴물'}),t=C.create([[a],[b]],{move(){},effect(){},heal(){},attack(){},damage(x,y,n){d||=n}},()=>.9);for(let i=0;i<4;i++)t();return d};
 assert.deepEqual([first(3),first(26)],[160,135]);
 const a=mk(0,28,{id:28,role:'수호요정',atk:10,startMana:40}),h=mk(0,35,{id:21,role:'명사수',hp:500}),t=C.create([[a,h],[mk(1,21,{role:'괴물'})]],{move(){},effect(){},heal(){},attack(){}},()=>.9);for(let i=0;i<4;i++)t();
 assert.equal(h.shield,250);assert.equal(A.tankSkills[46].bonus.rage,.06)}
// The Fauvism plan is backed by the Post-Impressionists, with two gold movements at eight.
{const F=A.plans.야수주의.spots,g=F.map(([,id])=>({id,star:1,gear:-1}));assert.equal(new Set(F.map(x=>x[0])).size,8);
 assert.deepEqual(F.slice(5).map(x=>P[x[1]].name),['세잔','고갱','고흐']);assert.deepEqual(['야수주의','후기인상주의'].map(t=>A.synergyGrade(t,g)),['금','금'])}
console.log('OK');
