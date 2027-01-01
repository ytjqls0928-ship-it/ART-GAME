// Where do ranked players wait, and for how long? Run after `node mito-server/prepare.mjs`.
//   node pace.mjs [games] [players] [seed] [folder with another league.js and engine.gen.js]
// Seven imaginary students play on the real server rules with an imaginary clock, so a whole game takes seconds.
// Fights take as long as they do on screen; tablets lag, phones answer slowly, choices take human time.
import path from 'node:path';import {pathToFileURL} from 'node:url';
const games=+process.argv[2]||4,N=+process.argv[3]||7,seed=+process.argv[4]||1,dir=path.resolve(process.argv[5]||path.join(import.meta.dirname,'..'));
const {Atelier:A,Match:M,Muse}=await import(pathToFileURL(dir+'/engine.gen.js')),{makeRoom,play,prepare}=await import(pathToFileURL(dir+'/league.js'));
const rnd=M.rng(seed),R=n=>Math.floor(rnd()*n),span=(a,b)=>a+rnd()*(b-a);
// An imaginary clock: the earliest sleeper wakes next.
let now=1e12,queue=[];Date.now=()=>Math.floor(now);
const wait=ms=>new Promise(r=>queue.push([now+ms,r]));
async function run(all){let done=false;all.then(()=>done=true,e=>{console.error(e);process.exit(1)});for(;;){for(let i=0;i<3;i++)await new Promise(setImmediate);if(done)return;queue.sort((a,b)=>a[0]-b[0]);const [t,go]=queue.shift();now=Math.max(now,t);go()}}
const shared=!!M.fightTime,raw={},length=(a,b,s)=>{let n=0;const t=M.duel(a,b,M.rng(s));return t.time??raw.time(a,b,s)};
// The older rules did not report a fight's length, so replay it.
const {Combat}=await import(pathToFileURL(dir+'/engine.gen.js'));
raw.time=(a,b,s)=>{const random=M.rng(s),teams=[a,b].map((p,side)=>{const g=p.units.slice(0,28).filter(Boolean);return p.units.slice(0,28).flatMap((u,j)=>u?[{side,id:u.id,pos:side?27-j:28+j,role:u.monster?'괴물':A.roles[u.id],...A.stats(u,g,p,j)}]:[])});
 const tick=Combat.create(teams,{move(){},effect(){},heal(){},attack:(...x)=>A.strike(...x,random)},random);for(let i=1;;i++)if(tick())return i*50};
const out={wait:[],prep:[],round:[],auto:0,rounds:0,late:0,closed:0,short:0,mine:0,quiz:0},kinds={보통:[],영감:[],특별전:[]};
// Waiting by place, every time it happens: [seconds].
const place={'다른 결투가 끝나기를':[],'난입 뒤 다음 라운드를':[],'특별전에서 내 차례를':[],'남의 선택이 끝나기를(배치 가능)':[],'1-3에서 모두 모이기를(배치 가능)':[],'준비가 끝난 뒤 상대를':[]};
async function student(room,g,i){
 const net=()=>span(40,160)*(i%3===2?2:1),lag=shared?1:i<5?1.25:1.05; // Five tablets and two phones.
 const call=async(action,d)=>{await wait(net());let v;try{v=structuredClone(play(room,g,action,{key:g.key,...d},()=>{}))}catch(e){console.error('오류',e.message,action,d.state?.round,g.round,g.last);process.exit(1)}await wait(net());return v};
 const units=Array(37).fill(null);units[10]=A.unit(g.first);
 const me={technique:null,collected:0,seals:0,botDamage:[0,0,0],life:100,pic:0,level:1,units,gifts:[],ended:false};let order=0,clock=null,round=1;
 const heed=c=>{if(!c)return;clock=c.busy?c:{round:c.round,end:clock?.round===c.round&&clock.end?Math.min(clock.end,now+c.ms):now+c.ms}};
 const state=()=>({...me,units:structuredClone(me.units),gifts:[...me.gifts],paint:4,round});
 let done,together=false;
 const sync=async(claim,o)=>{const v=await call('sync',{state:state(),claim,order:o,done});heed(v.clock);together=!!v.together;return v};
 const rest=async ms=>{for(const until=now+ms;now<until;){await wait(Math.min(900,until-now));if(now<until)await sync()}};
 for(;;){
  const plan=M.monthlyDraft(room.draftSeed,g.state.seat);let kind=round%6===0?'특별전':[7,14,20].includes(round)?'영감':'보통';
  const opened=now;
  // Most take the prism quiz when they see it: a question, its marks and a choice of prizes. QUIZ=1 makes one student use all
  // the time there is while the others hurry, the worst case for that student's preparation.
  if(kind==='영감'){const one=!!process.env.QUIZ,slow=one&&i===0,hand=plan[[7,14,20].indexOf(round)][0],quiz=hand.find(p=>p[0]===Muse?.trial);await rest(one?slow?25000:500:span(4000,25000));
   if(quiz&&(one?slow:rnd()<.7)){out.quiz++;await rest(slow?25000:span(4000,15000)+span(2000,10000));me.gifts.push(quiz[0])}else me.gifts.push(hand.find(p=>p!==quiz)[0])}
  if(kind==='특별전'){let v=await sync({round,enter:true}),idle=0,k0=null;for(;;){const x=v.exhibition;if(!x||x.receipt){me.collected=round;if(x?.receipt?.count){const b=me.units.indexOf(null,28);if(b>=0)me.units[b]=A.unit(x.receipt.id)}place['특별전에서 내 차례를'].push(idle);break}
    let c=null;if(x.phase==='question'){await rest(span(2000,9000));c={round,answer:R(3)}}else if(x.phase==='turn'){if(k0===null)k0=rnd()<.12;if(k0){await wait(900);c=null}else{await rest(span(1500,6000));c={round,slot:x.offers.findIndex(o=>!o.taken)}}}else{idle+=900;await wait(900)}
    v=await sync(c)}}
  await sync();
  const own=now+30000,from=now;me.level=Math.min(9,1+Math.floor(round/2.6));
  for(let k=0;k<3;k++){const have=me.units.filter(Boolean),id=have.length>=me.level?have[R(have.length)].id:R(A.painters.length);if(A.painters[id].retired||A.painters[id].c>1+round/4)continue;
   if(!(await sync(id,++order)).ok)continue;let q=A.unit(id);for(;;){const same=me.units.flatMap((u,j)=>u&&u.id===id&&u.star===q.star&&q.star<3?[j]:[]);if(same.length<2)break;same.slice(0,2).forEach(j=>me.units[j]=null);q={...q,star:q.star+1}}
   const on=me.units.slice(0,28).filter(Boolean).length,to=on<me.level?[...Array(28).keys()].map(j=>(j*11+3)%28).find(j=>!me.units[j]):me.units.indexOf(null,28);if(to>=0)me.units[to]=q}
  // Keep arranging until the clock runs out: the room's clock if there is one, else thirty seconds of one's own.
  let held=0;for(;;){const c=clock?.round===round?clock:null,end=c?.busy?Infinity:c?.end??own;if(c?.busy)held+=Math.min(900,end-now);if(now>=end)break;await wait(Math.min(900,end-now));if(now<end)await sync()}
  // A phone that is locked for a while.
  if(process.env.SLEEP&&i===6&&round===+process.env.SLEEP)await wait(+process.env.FOR||20000);
  const ready=now;if(round>3){out.prep.push(ready-from);place['남의 선택이 끝나기를(배치 가능)'].push(held)}else if(round===3)place['1-3에서 모두 모이기를(배치 가능)'].push(held);await sync();let v;
  for(;;){v=await call('fight',{state:state()});if(!v.waiting)break;await wait(shared?400:950)}
  if(v.closed){out.closed++;return}
  if(round>2){out.wait.push(now-ready);place['준비가 끝난 뒤 상대를'].push(now-ready);kinds[kind].push(now-ready);if(v.mine)out.mine++}
  heed(v.clock);const rival=round<=2?M.monster(round):v.rival,mine=v.mine??state(),t=v.time??length(...(v.reverse?[rival,mine]:[mine,rival]),v.seed);
  if(v.ended)return;
  const got=now,shown=shared?M.fightTime(t):(1170+t)*lag+2610,raid=M.raidDue(round);
  me.life=v.life;me.botDamage=v.botDamage;await rest(shown);
  // Everybody walks home together once the longest duel is over.
  if(v.back!=null&&round>2){place['다른 결투가 끝나기를'].push(Math.max(0,got+v.back-now));if(got+v.back>now)await rest(got+v.back-now)}
  if(raid){
   const close=now+M.raidTime,idle=rnd()<.25,auto=!!prepare?.monster;await rest(M.raidIntro+span(3000,6000)+1500);
   // Most pick everything up; some leave it until time runs out.
   if(idle&&!auto)await rest(close-now);else{await rest(Math.min(idle?2500:span(500,auto?2500:3500),close-now));const from=now;done=round;if(v.back==null)await rest(close-now);else while(now<close&&!together){await sync();if(!together)await wait(Math.min(900,close-now))}place['난입 뒤 다음 라운드를'].push(now-from)}
  }
  round++;if(i===0)out.round.push(now-opened)
 }
}
for(let k=0;k<games;k++){const room=makeRoom(Array.from({length:N},(_,i)=>({uid:k*100+i+1,nick:'가상'+i})),'2099-01');await run(Promise.all(room.games.filter(g=>!g.ai).map((g,i)=>wait(rnd()*2500).then(()=>student(room,g,i)))))}
const q=(a,f)=>a.length?([...a].sort((x,y)=>x-y)[Math.floor(f*(a.length-1))]/1000).toFixed(1):'-';
console.log('준비가 끝난 뒤 기다린 시간(초) 중앙',q(out.wait,.5),'90%',q(out.wait,.9),'최대',q(out.wait,1),'|',Object.entries(kinds).map(([k,a])=>k+' '+q(a,.5)+'/'+q(a,.9)).join(' · '));
console.log('준비 시간 최소',q(out.prep,0),'10%',q(out.prep,.1),'중앙',q(out.prep,.5),'90%',q(out.prep,.9),'| 한 라운드',q(out.round,.5),'| 표본',out.wait.length,'자동 확정',out.mine,'중간 종료',out.closed,'퀴즈',out.quiz);
console.log('기다린 곳 (초: 중앙 / 90% / 최대)');
for(const [k,a] of Object.entries(place))console.log(' ',k,q(a,.5),'/',q(a,.9),'/',q(a,1),'· 표본',a.length);
