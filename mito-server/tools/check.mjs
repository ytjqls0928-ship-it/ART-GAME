// Rule regression check. Run after `node mito-server/prepare.mjs`; the last line must be OK.
import assert from 'node:assert';
import {Atelier as A,Combat as C,Match as M,Studio,Muse,Dream,poolTools} from '../engine.gen.js';
const P=A.painters,N=A.names,S=A.schools,sub=p=>p.tags.filter(t=>!S.has(t)),L=N.indexOf('로트레크'),gone=[L,N.indexOf('브라크·초기')];
assert.equal(P.length,78);assert.deepEqual(gone,[40,43]);assert.deepEqual(P.flatMap((p,i)=>p.retired?[i]:[]),gone);console.log('화가',P.length,'실사용',P.filter(p=>!p.retired).length);
const live=P.filter(p=>!p.retired);assert(live.every(p=>sub(p).length<=2));
assert.deepEqual(P[N.indexOf('마네')].tags.slice(0,2),['인상주의','사실주의']);
// One Braque, a Cubist. Rouault fills his old place among the Fauves: same tier, role and strength.
assert.deepEqual(live.filter(p=>p.name.includes('브라크')).map(p=>p.name+p.tags[0]),['브라크입체주의']);
assert.deepEqual(A.members('야수주의').map(i=>N[i]),['뒤피','블라맹크','드랭','마티스','루오']);
assert.deepEqual(P[77].tags,['야수주의','회화가','선의표현']);for(const k of ['c','role','baseHp','baseAtk'])assert.equal(P[77][k],P[43][k],'루오 '+k);
const c={};live.forEach(p=>p.tags.forEach(t=>c[t]=(c[t]||0)+1));
for(const t in c){assert(A.effects[t],t);const top=A.thresholds(t).at(-1);assert(t==='바로크'?c[t]*3>=top:c[t]>=top||t==='신인상주의',t+c[t]+'/'+top)}
const tool=poolTools(P,A.unit,[7,14,20],()=>9);
for(let i=0;i<5000;i++)assert(!gone.includes(tool.starter()));
const left=tool.availableStock([{life:100,units:[{id:40,star:1},{id:0,star:2}]}]);assert(gone.every(i=>left[i]===0));assert.equal(left[0],45);assert.equal(left[2],48);
for(let i=0;i<2000;i++)assert(!Dream.exhibition(6,left).offers.some(o=>gone.includes(o.id)));
// Shop odds depend on the player's level alone. Every movement in a tier has the same chance, however few copies are left.
{const {odds,drawArtist,shares}=tool,five=P.flatMap((p,i)=>p.c===5?[i]:[]);
 assert(odds.length===10&&odds.every(r=>r.length===5&&r.reduce((a,b)=>a+b,0)===100));assert.deepEqual(odds.map(r=>r[4]),[0,0,0,0,0,0,1,3,8,16]);
 for(const few of [10,1])for(let c=1;c<=5;c++){const ids=P.flatMap((p,i)=>p.c===c&&!p.retired?[i]:[]),l=P.map((_,i)=>i%3?10:few),by={};
  for(const [i,w] of shares(ids,l)){by[P[i].tags[0]]=(by[P[i].tags[0]]||0)+w}
  const v=Object.values(by);assert(v.every(w=>Math.abs(w-1/v.length)<1e-9),c+'코 사조별 확률 '+JSON.stringify(by))}
 // Locked artists never appear, not even when every open one of the tier is sold out.
 const src=fs.readFileSync(new URL('../../games/mitochess/board.js',import.meta.url),'utf8'),body=src.match(/const shopPool=(.*);/)[1];
 const pick=(l,done=[])=>new Function('pools','shopEligible','return '+body)([[],[],[],[],five],id=>[57,62,29].includes(id)&&!done.includes(id))(4,l);
 const l=P.map(()=>10);assert.deepEqual(pick(l),[29,57,62]);assert.deepEqual(pick(l,[29]),[57,62]);l[57]=l[62]=0;assert.deepEqual(pick(l,[29]),[]);assert.equal(drawArtist([],l),undefined);
 // A student who is out, or who left, gives every card back at once.
 const out={life:0,ended:true,units:[{id:57,star:3}]},gone={life:40,ended:true,units:[{id:62,star:3}]};assert.equal(tool.availableStock([out])[57],10);assert.equal(tool.availableStock([gone])[62],10);assert.equal(tool.availableStock([{...out,life:5,ended:false}])[57],1)}
// unlock workshop
const G=(ids,st=2)=>{const w=Array(37).fill(null);ids.forEach((id,j)=>w[j]={id,star:st,gear:-1});return w};
assert.equal(A.workshopGoal(G([8,9,7,10]))[0],true);assert.equal(A.workshopGoal(G([8,9,7]))[0],false);
// Every movement: the steps, and what gold is worth. One card copy more or less would also be refused by the server.
assert.deepEqual(P.slice(63).map(p=>p.name+p.c),['우동5','컨스터블5','팔코네4','할스3','페르메이르1','고야1','에이킨스1','아르프1','만 레이2','피카비아2','하우스만4','하트필드5','샤갈2','해밀턴2','루오1']);
assert.deepEqual(['세잔','고갱','고흐','칸딘스키','몬드리안'].map(n=>P[N.indexOf(n)].c),[3,4,5,5,5]);
assert.deepEqual([0,11,14,42,29].map(id=>left[id]+(id===0?3:0)),[48,30,21,10,10]);
for(const [t,steps,values,gold] of [['르네상스',[1,3,5,7,9],[5,7,10,15,25],38],['바로크',[1,4,10,13,18],[10,17,24,32,45],32],['로코코',[1,2,3,4],[2,3,5,8],24],['신고전주의',[2,3,5],[12,15,19],26],['낭만주의',[2,3,5],[25,42,55],40],['사실주의',[1,3,5],[20,40,60],40],['인상주의',[2,4,6],null,38],['후기인상주의',[2,3],[15,20],38],['야수주의',[2,3,5],[10,20,22],38],['초현실주의',[1,3,5],[50,150,220],38],['팝아트',[2,3,5],[1,2,3],40],['다다이즘',[2,4,6],[30,55,90],40]]){
 assert.deepEqual([...A.thresholds(t)],steps,t);if(values)assert.deepEqual([...A.effects[t][1]],values,t);assert.equal(A.gradeRate(t,'금',9),gold,t);
 // Every movement reaches gold at eight players, and only the two long ones go on to prism.
 const all=A.members(t).map(id=>({id,star:3}));assert.equal(A.synergyGrade(t,all),['르네상스','바로크'].includes(t)?'프리즘':'금',t)}
assert.deepEqual([...A.thresholds('콜라주')],[2,4]);assert.equal(Object.keys(A.effects).at(-1),'콜라주');
// Four Neoclassicists stay silver, so eight players cannot hold two golds too easily. Romantics are guarded from five.
assert.deepEqual([4,5].map(n=>A.synergyGrade('신고전주의',[31,17,14,32,63].slice(0,n).map(id=>({id,star:1})))),['은','금']);
{const guard=n=>{const u=G([33,34,35,36,68,64].slice(0,n),1),g=u.filter(Boolean);return Math.round(100*A.stats(u[0],g,{units:u,gifts:[],paint:0,level:8},0).res)};assert.deepEqual([4,5,6].map(guard),[0,15,15])}
// The alliance: two founders give one seal; the pair and harmony bonuses still need all three.
{const e=(...x)=>A.pact(G([]).map((_,i)=>x[i]?{id:x[i][0],star:x[i][1]}:null)).earned;assert.deepEqual([e([4,1]),e([4,2],[5,1]),e([4,1],[5,1],[3,1]),e([4,2],[5,1],[3,1]),e([4,2],[5,2],[3,1]),e([4,2],[5,2],[3,2])],[0,1,1,3,4,4])}
// Van Gogh: Cezanne at two stars with Gauguin on the field. Picasso: Braque at two stars.
assert.equal(A.vanGoghGoal(G([5]),new Set([4]))[0],true);assert.equal(A.vanGoghGoal(G([5]),new Set())[0],false);assert.equal(A.vanGoghGoal(G([4]),new Set([4]))[0],false);
assert.deepEqual([50,48,49].map(id=>P[id].name+A.picassoGoal(new Set([id]))[0]),['브라크true','칸딘스키false','몬드리안false']);
// Locked artists: the same list on the screen and in the communal exhibition.
{const src=fs.readFileSync(new URL('../../games/mitochess/board.js',import.meta.url),'utf8'),ids=new Function('fauveQuest','modern','Atelier','return '+src.match(/const locks=(\[.*?\]);/)[1])(A.fauveQuest,A.modern,A);
 assert.deepEqual([...Dream.exclusions].sort(),[...ids].sort())}
// Dada's chance: three equally likely cards, nothing for other artists.
{const mk=o=>({atk:100,first:0,crit:0,extra:0,mana:20,max:1000,shield:0,hp:1000,turns:0,equip:{},...o}),run=(d,r)=>{const f=mk({dada:d}),t=mk({}),hits=[];A.strike(f,t,[],(a,b,n)=>hits.push(n),()=>r);return [Math.round(hits[0]),t.mana,f.shield]};
 const six=A.dadaCards([70,71,72,52,55,73].map(id=>({id,star:1})));assert.deepEqual([six.power,six.mana,six.shield],[.9,9,.05]);
 assert.deepEqual([0,.4,.99].map(r=>run(six,r)),[[190,20,0],[100,11,0],[100,20,50]]);assert.deepEqual(run(undefined,0),[100,20,0])}
// handoff regression: 사실주의 1 / 3 / 5, 인상 1
for(const [n,g,b,pi] of [[1,'활성',0,20],[3,'은',null,40],[4,'금',45,60]]){const u=[39,37,38,29].slice(0,n).map(id=>({id,star:1,gear:-1}));console.log('사실',n,A.synergyGrade('사실주의',u),A.mainRate('사실주의',u),A.value('사실주의',n));}
console.log('인상1',JSON.stringify(A.synergyGrade('인상주의',[{id:0,star:1}])));
// saved board containing the retired artists still fights
M.duel({units:G([40,43,39,37]),gifts:[],paint:0,level:3},{units:G([8,9]),gifts:[],paint:0,level:3},M.rng(1));
for(const [n,ids] of A.builds){assert(!ids.some(i=>gone.includes(i)));const g=ids.map(id=>({id,star:1,gear:-1}));console.log(n,[...new Set(g.flatMap(u=>sub(P[u.id])))].filter(t=>A.value(t,A.count(g,t))).map(t=>t+A.count(g,t)).join(' '))}
assert.deepEqual([2,3,5].map(n=>A.value('야수주의',n)),[10,20,22]);
assert.deepEqual([1,3,5,7,9].map(n=>A.value('르네상스',n)),[5,7,10,15,25]);
for(const b of A.builds)if(!A.plans[b[0]])assert(b[3]?.learn&&b[3]?.look,b[0]+' 미술사 이야기');
import fs from 'node:fs';import vm from 'node:vm';
const B=vm.runInNewContext(fs.readFileSync(new URL('../../games/mitochess/bonds.js',import.meta.url),'utf8')+';Bonds',{Atelier:A});
for(const x of B.list)assert(x.ids.every(i=>i>=0&&!P[i].retired)&&Object.values(x).every(k=>k!=null),x.title);
assert.equal(B.list.length,21);
for(const [name,ids] of A.builds)assert.equal(new Set(ids).size,8,name);for(const [t,p] of Object.entries(A.plans))for(const s of [p.early,p.middle,p.seven,p.spots].filter(Boolean)){assert.equal(new Set(s.map(x=>x[0])).size,s.length,t);assert.equal(new Set(s.map(x=>x[1])).size,s.length,t)}
const base=i=>[P[i].baseHp,P[i].baseAtk];
assert.deepEqual([0,11,14,42,29].map(base),[[100,19],[105,21],[120,25],[135,30],[160,38]]);
assert.deepEqual([9,16,8,13,50].map(base),[[160,19],[168,21],[192,23],[216,30],[270,30]]);
const lone=(id,star)=>{const u={id,star,gear:-1};return A.stats(u,[u],{units:[u],gifts:[],paint:0,level:8},0)};
assert.deepEqual([1,2,3].map(s=>Math.round(lone(42,s).max)),[135,270,743]);
// Inspiration time is added on top of the server's formation limit; both files must agree.
const {formationLimit,roomSizes,joinRoom,makeRoom,play,prepare}=await import('../league.js'),screen=fs.readFileSync(new URL('../../games/mitochess/board.js',import.meta.url),'utf8');
// An inspiration takes its own time, and the prism quiz behind it two more steps.
const [draftSeconds,quizSeconds,prizeSeconds]=['draft','quiz','prize'].map(k=>+screen.match(new RegExp('timing=\\{[^}]*'+k+':(\\d+)'))[1]),museSeconds=draftSeconds+quizSeconds+prizeSeconds;
for(let r=1;r<=30;r++)assert.equal(formationLimit(r),90000+([7,14,20].includes(r)?museSeconds*1000:0)+([6,12,18,24,30].includes(r)?M.raidTime:0),'배치 제한 '+r);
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
  for(let r=1;r<=2;r++){for(let i=0;i<4;i++)assert(go(i,'fight').waiting,'괴물전도 시계를 기다린다');for(let i=0;i<4;i++){now=Math.max(now,x.games[i].free.at+prepare.monster);if(r===2&&i===3)now+=9000;for(let k=0;k<4;k++)go(k,'sync');won(i,go(i,'fight'))}}
  // Round three opens a full preparation after the last player is back, so nobody arrives at a clock of their own.
  const at=[0,1,2,3].map(i=>go(i,'sync').clock);assert(at.every(c=>c.round===3&&c.ms===at[0].ms&&c.ms>=prepare.time+M.stageTime),JSON.stringify(at));
  // Nobody can start early: with every formation in, the fight still waits for the clock and then begins for all at once.
  {const y=makeRoom([1,2,3,4].map(uid=>({uid,nick:'s'})),'2099-01');for(const g of y.games){g.round=3;g.last=2;g.free={round:3,at:now};g.state.round=3}
   const say=i=>play(y,y.games[i],'fight',{key:y.games[i].key,state:{...structuredClone(y.games[i].state),paint:4}},()=>{}),was=now;
   for(const i of [0,1,2,3])assert(say(i).waiting);now=was+prepare.time-1;assert(say(0).waiting);now++;for(const i of [0,1,2,3])assert(!say(i).waiting);now=was}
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
assert.deepEqual([A.gradeRate('야수주의','은',3),A.gradeRate('야수주의','금',5),A.gradeRate('팝아트','금',5)],[22,38,40]);
// Van Gogh hits like other mages, 135%; Cassatt shields a hurt ally for 25%.
{const {Combat:C}=await import('../engine.gen.js');assert.deepEqual([P[C.gogh.id].name,P[C.cassatt.id].name],['고흐','카사트']);
 const mk=(side,pos,o)=>({side,pos,id:0,star:1,hp:1000,max:1000,atk:0,res:0,crit:0,first:0,extra:0,execute:0,heal:0,equip:{},...o});
 const first=id=>{let d=0;const a=mk(0,28,{id,role:'마법사',atk:100,startMana:40}),b=mk(1,21,{role:'괴물'}),t=C.create([[a],[b]],{move(){},effect(){},heal(){},attack(){},damage(x,y,n){d||=n}},()=>.9);for(let i=0;i<4;i++)t();return d};
 assert.deepEqual([first(3),first(26)],[135,135]);
 const a=mk(0,28,{id:28,role:'수호요정',atk:10,startMana:40}),h=mk(0,35,{id:21,role:'명사수',hp:500}),t=C.create([[a,h],[mk(1,21,{role:'괴물'})]],{move(){},effect(){},heal(){},attack(){}},()=>.9);for(let i=0;i<4;i++)t();
 assert.equal(h.shield,250);assert.equal(A.tankSkills[46].bonus.rage,.06)}
// The Fauvism plan is backed by the Post-Impressionists, with two gold movements at eight.
{const F=A.plans.야수주의.spots,g=F.map(([,id])=>({id,star:1,gear:-1}));assert.equal(new Set(F.map(x=>x[0])).size,8);
 assert.deepEqual(F.slice(5).map(x=>P[x[1]].name),['세잔','고갱','고흐']);assert.deepEqual(['야수주의','후기인상주의'].map(t=>A.synergyGrade(t,g)),['금','금'])}
// Five ways of fighting: who fights how, what an item is worth on them, and what a skill grows with.
{const by={};live.forEach(p=>{const w=A.wayNames[P.indexOf(p)];(by[w]??=[]).push(p.name)});assert.deepEqual(Object.keys(A.ways).map(w=>w+by[w].length),['한 방14','연타7','기술24','회복14','버팀17']);
 for(const w of Object.values(A.ways))for(const n of (w.who||'').split(' ').filter(Boolean))assert(live.some(p=>p.name.replace(' ','')===n),'방식 '+n);
 live.forEach(p=>{const w=A.wayNames[P.indexOf(p)];assert({탱커:'버팀',마법사:'기술',수호요정:'회복'}[p.role]===w||['전사','명사수'].includes(p.role)&&['한 방','연타','기술'].includes(w),p.name+' '+w)});
 const one=(id,items=[])=>{const u={id,star:1,gear:-1,items};return A.stats(u,[u],{units:[u],gifts:[],paint:0,level:8},0)},close=(a,b,t)=>assert(Math.abs(a-b)<1e-9,t+' '+a+' '+b),raw=id=>P[id].baseAtk;
 // Manet, Duchamp, Turner, Raphael and Rouault: one of each way.
 assert.deepEqual([29,52,36,7,77].map(id=>[Math.round(one(id).atk),A.manaCost(id),one(id).startMana]),[[42,40,0],[20,30,0],[24,40,0],[19,40,0],[17,50,10]]);
 // Fitting stats count 1.3 times, the others as they are. Attack items leave a pure skill alone.
 close(one(29,[20]).atk-one(29).atk,17*1.3,'마네 공격력');close(one(52,[20]).atk-one(52).atk,17,'뒤샹 공격력');close(one(52,[41]).equip.speed,.32*1.3,'뒤샹 속도');close(one(29,[41]).equip.speed,.32,'마네 속도');
 close(one(36,[13]).equip.spell,.65,'터너 위력');close(one(36,[20]).power,raw(36),'터너 힘');assert.equal(one(29).power,undefined);assert.equal(one(77,[10]).max-one(77).max,130);assert.equal(one(7,[38]).startMana,26);
 // The first skill in a real fight: the card's number, the attack item only where it belongs, and speed for quick hands.
 const blow=(id,items)=>{let d=0;const g=[{...one(id,items),id,side:0,pos:28,role:P[id].role,crit:0,extra:0,first:0,third:0,shield:0}],foe={side:1,pos:21,id:-2,star:1,role:'괴물',hp:1e5,max:1e5,atk:0,crit:0,first:0,extra:0,res:0,heal:0,execute:0,equip:{}};g[0].startMana=99;
  const t=C.create([g,[foe]],{move(){},effect(){},heal(){},attack(){},damage(a,b,n){d+=n}},()=>.9);t();return d},near=(a,b,t)=>assert(Math.abs(a-b)<=1,t+' '+a+' '+b),full=(id,m)=>one(id).skillRate*m;
 near(blow(29,[]),one(29).atk*full(29,1.8),'마네 스킬');near(blow(29,[20]),one(29,[20]).atk*full(29,1.8),'마네와 맹세검');near(blow(36,[]),raw(36)*full(36,1.2),'터너 스킬');near(blow(36,[20]),blow(36,[]),'터너와 맹세검');near(blow(36,[13]),blow(36,[])*1.65,'터너와 마법서');
 near(blow(66,[]),one(66).atk*full(66,1.8),'할스 스킬');near(blow(66,[41]),blow(66,[])*(1+2*.32*1.3),'할스와 건반')}
// Skill cards: every artist has one, the items exist, and each number is the one the fight uses.
{const K=vm.runInNewContext(fs.readFileSync(new URL('../../games/mitochess/skills.js',import.meta.url),'utf8')+';Skills',{Atelier:A,Combat:C,Studio}),c=C.craft,n=x=>String(x).replace(/^0/,''),pc=x=>Math.round(100*x)+'%',a=x=>'{A'+n(x)+'}',h=x=>'{H'+n(x)+'}';
 P.forEach((p,i)=>{if(p.retired)return;const k=K.cards[i];assert(k?.length===5&&k[0]&&k[2]&&k[3],p.name+' 스킬');assert(k[4].length===5&&new Set(k[4]).size===5&&k[4].every(id=>id>=8&&Studio.all[id]?.name),p.name+' 추천 아이템');
  // The first three recommended items suit the way of fighting; a pure skill is never told to wear attack items.
  assert(k[4].slice(0,2).every(x=>K.suits(i,x)||[14,16].includes(x))&&k[4].filter(x=>K.suits(i,x)).length>=3,p.name+' 맞는 아이템 '+k[4].map(x=>K.suits(i,x)));if(A.wayOf(i).pure)assert(k[4].every(x=>!Studio.all[x].mods.atk||Studio.all[x].mods.spell),p.name+' 공격력 아이템');
  for(const s of [undefined,1,2,3])assert(!/undefined|NaN|[{}]/.test(K.card(i,s)),p.name)});
 assert.equal(Object.keys(K.cards).filter(id=>!P[id].retired).length,live.length);
 // A random amount is shown as one range for each star.
 assert.equal(K.card(70,1).match(/<b class="byHealth range">(.*?)<\/b>/)[1].replace(/<\/?em>/g,''),'<u>24~71</u>/<s>47~142</s>/<s>56~167</s>','아르프 범위');
 // Easy to read: one effect per line, words first and short, the amount last, at most one group of three numbers.
 for(const [id,k] of Object.entries(K.cards))for(const line of k.slice(1,3).join('|').split('|').filter(Boolean)){
  const [what,much,...more]=line.split('=');
  assert(what&&what.length<=30&&!/[{}]|%p|대상|[,.]$/.test(what)&&!more.length&&(much===undefined||much&&much.length<=22)&&(line.match(/\{/g)||[]).length<=(id==='70'?2:1),P[id].name+' 읽기 쉬운 줄: '+line)
 }
 const says={0:[a(c.monet)],1:[a(c.renoir)],3:[a(C.gogh.power),a(c.gogh.star),c.gogh.stars+'명'],4:[pc(c.cezanne.grow),pc(c.cezanne.most)],5:[a(c.gauguin.power),pc(c.gauguin.drink)],7:[a(c.raphael)],10:[a(c.botticelli.heal)],11:[a(c.titian.layer),c.titian.most+'번'],12:[a(c.durer.pierce)],14:[a(c.ingres.line)],17:['{P'+n(c.david.shield)+'}'],
  22:[pc(C.patron.shield),pc(C.patron.below)],25:[pc(A.tankSkills[25].bonus.mentor)],30:['+'+c.guggenheim.mana],31:[h(c.canova.heal)],32:[a(c.kauffman.heal),c.kauffman.children+'명'],33:['−'+pc(c.friedrich.calm)],34:[a(1.6+c.gericault.rage)],35:['+'+pc(c.delacroix.speed)],36:[a(c.turner)],37:[a(c.millet.now),a(c.millet.later)],38:[a(c.daumier)],39:[h(c.courbet.hit),pc(c.courbet.crack)],
  41:['+'+pc(c.signac.speed),Math.round(c.signac.most/c.signac.speed)+'번'],77:['+'+pc(c.rouault.speed)],44:[a(c.dufy)],45:[a(c.vlaminck.power),a(c.vlaminck.drip)],47:['+'+pc(c.matisse.speed),c.matisse.allies+'명'],48:[a(c.kandinsky.dot),a(c.kandinsky.line),a(c.kandinsky.plane)],50:[pc(c.braque.limit)],51:[a(A.modern.shotPower/100)],52:[a(Math.round(100*c.duchamp.reduce((s,x)=>s+x))/100)],54:[a(c.miro.star)],56:[a(c.magritte.power),'여섯 번'],
  57:[c.dali.stun[0]/1000+'초(3성 '+c.dali.stun[2]/1000+'초)'],58:[c.oldenburg.stun/1000+'초'],59:[a(c.indiana.heal),a(c.indiana.all)],60:[a(c.warhol.again)],61:[a(A.pop.royPower/100),a(c.lichtenstein.around)],62:[a(A.pop.haringPower/100),a(c.haring.around)],63:['−'+pc(C.houdon.weaken)],64:[pc(C.constable.shield)],65:['−'+C.falconet.mana],66:['+'+pc(C.hals.haste)],67:[a(c.vermeer.beside)],
  68:['−'+pc(c.goya.weaken)],69:['+'+pc(c.eakins.speed),Math.round(c.eakins.most/c.eakins.speed)+'번'],70:[h(c.arp.low),h(c.arp.high)],71:['+'+pc(c.manRay.expose)],72:['~'+c.picabia.mana],73:['−'+C.hausmann.mana],74:[a(C.heartfield.power)],76:[pc(c.hamilton.paste)],28:[pc(C.cassatt.shield)]};
 for(const [id,words] of Object.entries(says))for(const w of words)assert(K.cards[id].slice(1,3).join().includes(w),P[id].name+' '+w);
 // One fight for each artist, so every personal skill runs.
 live.forEach(p=>{const id=P.indexOf(p),d=M.duel({units:G([id,22,34,48],3),gifts:[],paint:0,level:4},{units:G([4,3,11,id]),gifts:[],paint:0,level:4},M.rng(id));assert(d&&!/NaN/.test(JSON.stringify(d)),p.name+' 전투')})}
// Every picture and sound the game names is there, spelled the same. A revived masterpiece's picture goes over its letter, which stays below until the picture is there.
{const root=new URL('../../games/mitochess/',import.meta.url);
 for(const f of fs.readdirSync(root).filter(f=>/\.(css|js|html)$/.test(f))){const s=fs.readFileSync(new URL(f,root),'utf8');
  for(const [n] of s.matchAll(/(?:sprites|sound)\/[\w-]+\.\w{3,4}\b/g))assert(fs.existsSync(new URL(n,root)),f+': 없는 파일 '+n);
  const hooked=[...s.matchAll(/^\.workIcon\.wi(\d+)::before\{background-image:url\(sprites\/relic-[\w-]+\.webp\),var\(--tile\)\}$/gm)].map(m=>+m[1]);
  assert(hooked.length===s.split('sprites/relic-').length-1&&hooked.every(i=>Studio.revived?.includes(i))&&new Set(hooked).size===hooked.length,f+': 부활템 그림은 .workIcon.wi44::before{background-image:url(sprites/relic-….webp),var(--tile)} 모양으로 한 줄에 하나씩')}}
// In :has() write ids, classes and tags only. With :not(), * or a bare attribute a tablet restyles the whole page at every hit.
{const read=f=>fs.readFileSync(new URL('../../games/mitochess/'+f,import.meta.url),'utf8');
 for(const f of ['size.css','board.css','hall.css','picker.css']){const css=read(f).replace(/\/\*.*?\*\//gs,'');let i=-1;
  while((i=css.indexOf(':has(',i+1))>=0){let j=i+4,d=0;do{d+=(css[j]==='(')-(css[j]===')');j++}while(d);
   assert(!/:not\(|\*|(^|[\s>+~,(])\[/.test(css.slice(i+5,j-1))&&!/^[^{,]*\*/.test(css.slice(j)),f+' 느린 규칙 '+css.slice(Math.max(0,i-40),j+10))}}}
// Duchamp's works: five are worth 3 paint and eight 8, and every text says so.
{const read=f=>fs.readFileSync(new URL('../../games/mitochess/'+f,import.meta.url),'utf8'),deal=t=>[...t.matchAll(/(\d+)점(?:은| 교환=)\s?물감 (\d+)개/g)].map(m=>[+m[1],+m[2]]);
 const D=vm.runInNewContext(read('duchamp.js')+';Dada',{Atelier:A}),rows=[...D.trades].map(r=>[...r]);assert.deepEqual(rows,[[5,3],[8,8]]);
 for(const t of [A.effects.레디메이드.join(' '),read('skills.js'),read('index.html')])assert.deepEqual(deal(t),rows,'뒤샹 교환 설명');
 const s=D.start();s.collection.push(0,1,2,3);assert.equal(D.exchange(s,5),0);assert.equal(D.exchange(s,3),0);s.collection.push(4,5,6,7);assert.equal(D.exchange(s,8),8);assert.equal(s.collection.length,0)}
// Ten revived masterpieces (items 44-53): the text says what the fight does, and nothing can make, change or double them.
{const S=Studio,R=C.revival,pc=x=>Math.round(100*x)+'%',sec=x=>x/1000+'초',near=(a,b,t,by=1)=>assert(Math.abs(a-b)<=by,t+' '+a+' '+b);
 assert.equal(S.all.length,54);assert.deepEqual([...S.revived],[44,45,46,47,48,49,50,51,52,53]);
 const plain={atk:v=>'공격력 +'+v,hp:v=>'최대 체력 +'+v,speed:v=>'공격 속도 +'+pc(v),crit:v=>'치명타 확률 +'+pc(v)+'p',spell:v=>'기술 위력 +'+pc(v),mana:v=>'시작 마나 +'+v,armor:v=>'물리 피해 감소 '+pc(v),magic:v=>'마법 피해 감소 '+pc(v)};
 const says={44:['사거리 +'+R.wing.range+'. ','사거리 +1, 공격 속도 +'+pc(R.wing.speed)+'p('+['','한','두','세'][R.wing.most]+' 번까지)'],45:[sec(R.coil.every)+'마다','적 '+R.coil.men+'명을 '+sec(R.coil.time),'사거리를 '+R.coil.range+'칸','피해를 '+pc(R.coil.slow)],46:[sec(R.leap.time)+' 동안 피해를 '+pc(R.leap.guard)],
  47:['한 번, '+sec(R.rise.wait)+' 뒤에 체력 '+pc(R.rise.hp)],48:[pc(R.stone.power)+' 세기로 한 번 더'],49:['1초에 '+R.milo.mana+'씩'],50:['흙 병사 1명'],51:[sec(R.censer.every)+'마다 '+R.censer.near+'칸','체력 '+pc(R.censer.heal)+'와 마나 '+R.censer.mana],52:[sec(R.gaze.every)+'마다 '+R.gaze.near+'칸',sec(R.gaze.time)+' 동안','피해가 '+pc(R.gaze.weak)],53:['물감 1개','한 전투에 '+R.crown.coins+'개까지']};
 for(const id of S.revived){const a=S.all[id];assert(a.letter.length===1&&a.name&&a.gist&&a.gist.length<=12&&a.story&&!a.parts&&a.suits.split(' · ').every(r=>C.roles[r]),'부활템 '+id);
  for(const [k,v] of Object.entries(a.mods))if(plain[k])assert(a.effect.includes(plain[k](v)),a.name+' '+k);
  for(const t of says[id])assert(a.effect.includes(t),a.name+' 설명: '+t)}
 const bag=S.ids.map(()=>1),u={id:29,star:1,items:[]};
 assert(S.revived.every(id=>!S.can(bag,id)&&S.reforge(bag,id)===-1));assert.equal(bag.reduce((p,q)=>p+q),54);
 assert.equal(S.equip(bag,u,44),'');assert(S.equip(bag,u,50).includes('한 개만'));assert.equal(S.equip(bag,u,20),'');assert.deepEqual(u.items,[44,20]);
 const moved=S.shift(bag,[u],M.rng(5));assert(S.revived.every(id=>moved[id]===bag[id])&&u.items[0]===44&&u.items[1]!==20,'데페이즈망은 부활템을 바꾸지 않는다');
 for(const r of [6,12,18,24,30])for(let i=0;i<30;i++){const o=Dream.exhibition(r,P.map(()=>9),M.rng(100*r+i)).offers.map(o=>o.gear);assert(o.length===4&&(r<S.revivalRound?o.every(g=>g<8):o.every(g=>g>=44)&&new Set(o).size===4),r+'라운드 특별전 '+o)}
 // One small fight for each rule.
 const unit=(id,items,side,pos,more)=>{const w={id,star:1,gear:-1,items};return {...A.stats(w,[w],{units:[w],gifts:[],paint:0,level:8},0),id,side,pos,role:P[id].role,crit:0,extra:0,first:0,third:0,shield:0,...more}};
 const dummy=(pos,more)=>({side:1,pos,id:-2,star:1,role:'괴물',hp:1e5,max:1e5,atk:0,crit:0,first:0,extra:0,res:0,heal:0,execute:0,equip:{},...more});
 const run=(mine,foes,ms,hooks={},see)=>{const t=C.create([mine,foes],{move(){},effect(){},heal(){},damage(){},...hooks,attack(a,b,g,damage){hooks.attack?.(a,b);A.strike(a,b,g,damage,()=>.9)}},()=>.9);let end;for(let i=50;i<=ms&&!end;i+=50){end=t();see?.(i)}return end};
 {const a=unit(52,[44],0,35),n=[];run([a],[1,2,3,4].map(i=>dummy(13+i,{hp:1,max:1})).concat(dummy(0)),9000,{reach(){n.push(a.reach)}});assert.deepEqual(n,[7,8,9],'니케 사거리 '+n);near(a.tempo,.6,'니케 속도',1e-9)}
 {const a=unit(16,[45],0,31),b=unit(2,[],1,3),seen={};run([a],[b],6200,{},i=>{seen[i]=b.range});assert.deepEqual([950,1050,3950,4100,6050].map(i=>seen[i]),[4,1,1,4,1],'라오콘')}
 {const a=unit(17,[46],0,45),b=dummy(17),c=dummy(3);run([a],[b,c],650);assert(C.distance(a.pos,3)===1,'라스코는 맨 뒷줄로 '+a.pos)}
 {const a=unit(9,[47],0,31),b=dummy(24,{atk:60}),up=[];let end=run([a],[b],20000,{idol(){up.push('금')},rise(u){up.push(u.hp>=u.max*R.rise.hp)}});assert.deepEqual(up,['금',true],'투탕카멘 '+up);assert(a.hp<=0&&end)}
 {const hit=items=>{let d=0;const a=unit(36,items,0,28,{startMana:99});run([a],[dummy(21)],50,{damage(a,b,n){d+=n}});return d};near(hit([48]),hit([])*(1+.15*1.3)*(1+R.stone.power),'로제타석',2)}
 {const a=unit(22,[49],0,28,{startMana:0}),n=[0,0];run([a],[dummy(21)],1000,{attack(f){n[f.side]++}});near(a.mana,R.milo.mana+5*n[1],'비너스 마나');assert(n[1]&&!n[0],'비너스는 기본 공격을 하지 않는다')}
 {const a=unit(16,[50],0,31),men=[];let end=run([a],[dummy(24,{atk:400})],9000,{soldier(m,u){men.push(m.max===Math.round(u.max*R.army.hp)&&m.atk===u.atk*R.army.atk,m)}});assert(men.length===2&&men[0]&&men[1].hp>0&&end==='패배','병마용 병사만 남으면 진 것이다 '+end)}
 {const a=unit(25,[51],0,28),b=unit(9,[],0,30),c=unit(9,[],0,55);for(const v of [b,c])v.hp=50;run([a,b,c],[dummy(21),dummy(23),dummy(47)],2000);near(b.hp,50+b.max*R.censer.heal,'향로 체력',.01);assert(b.mana>=R.censer.mana&&c.hp===50,'향로는 3칸 안만')}
 {const a=unit(9,[52],0,31,{hp:1e5,max:1e5}),b=unit(9,[],0,28,{hp:1e5,max:1e5}),who=[[],[]];let now=0;run([a,b],[dummy(21,{atk:9})],4950,{attack(f,t){if(f.side)who[+(now>=1000)].push(t===a)}},i=>{now=i});assert(who[0].includes(false)&&who[1].length>1&&who[1].every(Boolean),'네페르티티 '+who.join('/'))}
 {const a=unit(52,[53],0,35);let n=0;run([a],[dummy(21,{hp:1,max:1}),dummy(22,{hp:1,max:1}),dummy(0)],9000,{crown(){n++}});assert.equal(n,2,'금관')}
 // The server: one masterpiece for an artist, one for each late exhibition, and none before.
 const real=Date.now;let now=1e12;Date.now=()=>now;
 try{const x=makeRoom([1,2,3,4].map(uid=>({uid,nick:'s'})),'2099-01'),g=x.games[0],say=(round,put,claim)=>{const st=structuredClone(g.state);put?.(st);return play(x,g,'sync',{key:g.key,state:{...st,paint:4,round},claim},()=>{})};
  const wear=(...items)=>s=>{s.units[10].items=items};
  assert.throws(()=>say(1,wear(44)));
  for(const q of x.games){q.seen=now;q.round=24;q.last=23;q.state.round=24;q.state.collected=18}
  for(const r of [18,24,30]){for(const q of x.games){q.round=r;q.state.round=r;q.state.collected=r-6}
   const o=say(r,null,{round:r,enter:true}).exhibition.offers.map(o=>o.gear);assert(r<24?o.every(g=>g<8):o.every(g=>S.revived.includes(g))&&new Set(o).size===4,'서버 특별전 '+r+' '+o)}
  g.round=24;g.state.round=24;g.collected=[6,12,18];assert.throws(()=>say(24,wear(44)));g.collected.push(24);assert(say(24,wear(44)).ok);
  assert.throws(()=>say(24,wear(44,45)));g.collected.push(30);assert.throws(()=>say(24,wear(44,45)));
 }finally{Date.now=real}}
// The prism quiz: a card beside the 72, once a game, on everybody's table at the first prism turn. Rooms older than the quiz keep their cards.
{const read=f=>fs.readFileSync(new URL('../../games/mitochess/'+f,import.meta.url),'utf8'),Q=vm.runInNewContext(read('quiz.js')+';Quiz').questions,T=Muse.trial,others=read('surreal.js')+read('duchamp.js');
 assert.equal(Q.length,44);assert.equal(new Set(Q.map(q=>q[1])).size,44);
 for(const q of Q){assert(q.length===6&&q.every(t=>typeof t==='string'&&t.trim()===t&&t),'문제 모양 '+q[1]);assert.equal(new Set(q.slice(2,5)).size,3,'보기가 겹침 '+q[1]);
  assert(q.slice(1,5).join('').length<=85&&q[5].length<=50,'15초 안에 읽기에는 길다 '+q[1]);assert(!others.includes(q[1]),'다른 퀴즈에 있는 문제 '+q[1])}
 // Every movement says where its facts were checked.
 const rows=Object.fromEntries([...fs.readFileSync(new URL('../skill-plan/quiz-sources.md',import.meta.url),'utf8').matchAll(/^\| (.+?) \| ([\d, ]+) \| (.+) \|$/gm)].map(m=>[m[1],[m[2],m[3].split('](https://').length-1]]));
 for(const t of new Set(Q.map(q=>q[0])))assert(rows[t]?.[1]&&rows[t][0]===Q.flatMap((q,i)=>q[0]===t?[i+1]:[]).join(', '),'근거 '+t);assert.equal(Object.keys(rows).length,new Set(Q.map(q=>q[0])).size);
 assert(T===72&&Muse.cards.length===73&&Muse.cards.every((c,i)=>c.id===i&&(i===T||c.id===c.t*24+c.base&&c.base<24)));
 assert(Muse.cards[T].t===2&&Muse.cards[T].kind===1);assert.deepEqual(Muse.bonuses([T]),Muse.bonuses([]));assert(/3개 중 1개.*4개 중 1개와 물감 5개/.test(Muse.cards[T].text)&&/const consolation=5;/.test(screen));
 let games=0;
 for(let i=0;i<1500;i++){const seat='seat'+i,plain=M.monthlyDraft('a'+i,seat),plan=M.monthlyDraft(M.quizSeed+i,seat),at=plan.findIndex(t=>Muse.cards[t[0][0][0]].t===2);
  assert(!plain.flat(3).includes(T),'업데이트 전 방');games+=at>=0;
  plan.forEach((t,k)=>{const mine=t[0],slot=mine.findIndex(p=>p[0]===T);assert.equal(slot>=0,k===at);assert(slot!==0&&mine.length===3&&!t.slice(1).flat(2).includes(T),'퀴즈 자리');
   assert(mine.every((p,j)=>p.length===(j===slot?3:2)&&p.every(id=>Muse.cards[id].t===Muse.cards[p[0]].t&&Muse.cards[id].kind===Muse.cards[p[0]].kind)));
   const hand=Muse.hand(mine);if(slot>0){assert(hand[slot].id===T&&Muse.change(hand,slot,T)&&hand[slot].id===mine[slot][1]&&!Muse.change(hand,slot,hand[slot].id),'교체하면 밑의 카드')}})
  // Under the quiz nothing moves, and the shop-like draws of the practice table hold for its own seat only.
  const both=Muse.withQuiz(plain),sort=t=>t[0].map(p=>p.filter(id=>id!==T).join()).sort().join('/');assert.deepEqual(both.map(sort),plain.map(sort));
  const four=Muse.withQuiz(Muse.deal(['p','q','r','s'+i]),i%4);four.forEach(t=>t.forEach((h,j)=>assert(j===i%4||!h.flat().includes(T))))}
 assert(games/1500>.64&&games/1500<.76,'퀴즈가 나오는 게임 '+games/1500);
 // The slowest student still has thirty seconds to prepare.
 assert(museSeconds*1000-prepare.hold<=prepare.time-30000,'퀴즈 뒤의 준비 시간');
 const real=Date.now;let now=1e12,x,g,turn=[];Date.now=()=>now;
 try{for(let i=0;i<200&&!turn.flat().includes(T);i++){x=makeRoom([1,2,3,4].map(uid=>({uid,nick:'s'})),'2099-01');g=x.games[0];turn=M.monthlyDraft(x.draftSeed,g.state.seat)[0][0]}
  assert(x.draftSeed.startsWith(M.quizSeed)&&turn.flat().includes(T),'새 방의 퀴즈');const other=turn.find(p=>p[0]!==T)[0];
  for(const q of x.games){q.seen=now;q.round=8;q.last=7;q.state.round=8;q.state.collected=6}g.collected=[6];g.state.level=5;
  const say=(gifts,...worn)=>{g.state.gifts=[];const st=structuredClone(g.state);st.gifts=gifts;st.units[11]=A.unit(5);worn.forEach((items,i)=>{st.units[10+i].items=items});return play(x,g,'sync',{key:g.key,state:{...st,paint:4,round:8}},()=>{})};
  const valid=id=>M.validDraft({...g.state,gifts:[id]},x.draftSeed);assert(turn.flat().every(valid)&&!Muse.cards.some(c=>!turn.flat().includes(c.id)&&valid(c.id)),'서버가 받는 영감');
  assert(say([T],[44]).ok);assert.throws(()=>say([T],[44],[45]),'퀴즈는 부활템 하나');assert.throws(()=>say([other],[44]),'퀴즈 없이 부활템');assert(say([T],[8,12],[20]).ok);
 }finally{Date.now=real}}
// Light and sound of the skills: a recipe for every artist, made of shapes and sounds that exist. The full picture starts at three stars, at cost 4 and 5 already at two.
{const read=f=>fs.readFileSync(new URL('../../games/mitochess/'+f,import.meta.url),'utf8'),w={},code=read('skillfx.js');vm.runInNewContext(code,{window:w,Atelier:A,addEventListener(){}});
 const F=w.SkillFx,clips=vm.runInNewContext('('+read('sound.js').match(/const skillClips=(\{.*?\});/s)[1]+')'),hue=/^#[0-9a-f]{6}$/i;
 live.forEach(p=>{const id=P.indexOf(p),r=F.recipes[id];assert(r&&hue.test(r[0])&&hue.test(r[1])&&clips[r[2]]&&r[3]>.4&&r[3]<2&&typeof r[4]==='function',p.name+' 스킬 효과');
  assert.deepEqual([1,2,3].map(star=>F.full({id,star})),[false,p.c>3,true],p.name+' 그림이 나오는 별');assert.deepEqual([1,2,3].map(star=>F.finest({id,star})),[false,false,p.c>3],p.name+' 가장 큰 효과')});
 for(const [,n] of code.matchAll(/\b(?:put|sign|shot)\('(\w+)'/g))assert(n in F.cells,'스킬 그림 '+n);
 let end=0;for(const [at,length] of Object.values(clips).sort((a,b)=>a[0]-b[0])){assert(at>=end&&length>0,'스킬 소리 자리');end=at+length}}
console.log('OK');
