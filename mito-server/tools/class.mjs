// A fake class plays whole ranked games on a LOCAL server. Never point this at the live site.
// Setup (in a copy of the repository, never in the repository itself): put the SHA-256 of `local-test-key`
// into mito-server/setup.js as activationDigest, then in that copy run
//   npx wrangler@latest dev --local --port 8801 --ip 127.0.0.1
// No fight starts before the room's clock, so a real-time game takes half an hour. For a quick run shorten the clock
// in that copy's mito-server/league.js: `prepare.time` 35000 -> 1500, `prepare.monster` 30000 -> 1500 and `Match.fightTime(longest)` -> 300.
// Run here after `node mito-server/prepare.mjs`:
//   node mito-server/tools/class.mjs <students> <late students> <students who quit in round 5> <port>
// Output: rooms, last rounds, rivals met, response times, errors. A run takes 3 to 6 minutes. Use one server per run.
import {Atelier as A,Match,Muse} from '../engine.gen.js';
const N=+process.argv[2]||27,LATE=+process.argv[3]||0,QUIT=+process.argv[4]||0,PORT=process.argv[5],B='http://127.0.0.1:'+PORT+'/api/mitochess/',t0=Date.now(),lat=[];let reqs=0;const errs={};
const call=async(path,body,ck)=>{const s=performance.now();const r=await fetch(B+path,{method:'POST',headers:{'content-type':'application/json','X-Mito-Class':'1',...(ck?{cookie:ck}:{})},body:JSON.stringify(body)});const j=await r.json();lat.push([path,performance.now()-s]);reqs++;if(r.status!==200){errs[path+' '+r.status+' '+j.error]=(errs[path+' '+r.status+' '+j.error]||0)+1}return {s:r.status,j,ck:(r.headers.get('set-cookie')||'').split(';')[0]}};
const rows=Array.from({length:N},(_,i)=>[String(1000+i),'가상학생'+'가나다라마바사아자차카타파하'[i%14]+(i>13?'이':'')]);
let r=await call('teacher/check',{});
if(r.j.initial)await call('teacher/initialize',{password:'local-password-1',backup:{key:'local-test-key',target:'x'.repeat(30),label:'가상반',rows}});
const T=(await call('teacher/login',{password:'local-password-1'})).ck,st=(await call('teacher/status',{},T)).j;
await call('teacher/code',{code:'c'+Date.now()%1e8,batch:st.active},T).then(()=>0);
const code='test'+Date.now()%1e6;await call('teacher/code',{code,batch:st.active},T);
const S=await Promise.all(rows.map(async([number,name],i)=>({i,ck:(await call('student/login',{number,name,code,nick:'별명'+i})).ck})));
const wait=ms=>new Promise(r=>setTimeout(r,ms)),rooms={},stats={ghost:0,fights:0,mis:0,rounds:[],ex:0};
async function play(s){await wait(s.i>=N-LATE?37000+Math.random()*15000:Math.random()*4000);let info;for(;;){info=(await call('student/start',{ranked:true},s.ck)).j;if(info.key)break;if(info.offer){s.offer=1;info=(await call('student/start',{ranked:true,offer:info.offer,vote:'yes'},s.ck)).j;if(info.key)break}await wait(850)}
 s.ai=info.ghostAI;s.size=1;s.t=Date.now()-t0;const seat=info.key.slice(0,10);s.seat=seat;s.foes=[];(rooms[info.draftSeed]??=[]).push(s);
 const units=Array(37).fill(null);units[10]={...A.unit(info.first)};const me={seat,technique:null,collected:0,seals:0,botDamage:[0,0,0],life:100,name:'x',pic:0,level:1,units,gifts:[],ended:false};let order=0,paint=4;
 const sync=(round,claim,ord)=>call('student/sync',{key:info.key,state:{...me,paint,round},claim,order:ord},s.ck);
 for(let round=1;round<=30;round++){let rep=(await sync(round)).j;if(rep.closed){s.closed=round;break}
  if(LATE&&round<=3)await wait(s.i>=N-LATE?33000:15000+Math.random()*20000);
  // grow: buy random artists; combine to 2 and 3 stars
  me.level=Math.min(9,1+Math.floor(round/2.6));
  for(let k=0;k<2;k++){const own=me.units.filter(Boolean),id=own.length>=me.level&&own.length?own[Math.floor(Math.random()*own.length)].id:Math.floor(Math.random()*A.painters.length);if(A.painters[id].retired||A.painters[id].c>1+round/4)continue;
   const b=(await sync(round,id,++order)).j;if(!b.ok)continue;let q={...A.unit(id),star:1};const add=()=>{const same=me.units.map((u,i)=>u&&u.id===id&&u.star===q.star&&q.star<3?i:-1).filter(i=>i>=0);if(same.length>=2){same.slice(0,2).forEach(i=>me.units[i]=null);q.star++;return add()}
     const f=me.units.slice(0,28).filter(Boolean).length;const free=[...Array(28).keys()].map(i=>(i*11+3)%28).find(i=>!me.units[i]);const bench=me.units.indexOf(null,28);if(f<me.level)me.units[free]=q;else if(bench>=0)me.units[bench]=q;};add();rep=(await sync(round)).j}
  if(round%6===0){let g=await sync(round,{round,enter:true});for(let n=0;n<160;n++){const x=g.j.exhibition;if(!x)break;if(x.receipt){s.ex=(s.ex||0)+1;stats.ex++;me.collected=round;const b=me.units.indexOf(null,28);if(x.receipt.count&&b>=0)me.units[b]={...A.unit(x.receipt.id),star:1};(s.cards??=[]).push(round+':'+x.offers.map(o=>o.id).join(','));break}
    let c=null;if(x.phase==='question')c={round,answer:Math.floor(Math.random()*3)};if(x.phase==='turn'){c={round,slot:x.offers.findIndex(o=>!o.taken)}}await wait(400);g=await sync(round,c)}}
  // Every other student takes the prism quiz. Its masterpiece and those of the two late exhibitions are worn at once.
  me.gifts=[7,14,20].filter(r=>r<=round).map((r,i)=>{const hand=Match.monthlyDraft(info.draftSeed,seat)[i][0],quiz=hand.find(p=>p[0]===Muse.trial);return (s.i%2&&quiz||hand.find(p=>p!==quiz))[0]});
  {const quiz=me.gifts.includes(Muse.trial),worn=[...(quiz?[44+s.i%10]:[]),...(me.collected>=24?[44+(s.i+3)%10]:[]),...(me.collected>=30?[44+(s.i+7)%10]:[])];s.quiz=quiz;s.relics=worn.length;
   me.units.filter(Boolean).forEach((u,k)=>{u.items=k<worn.length?[worn[k]]:[]})}
  const peers=(await sync(round)).j.peers||[];
  if(s.i<QUIT&&round===5){if(s.i%2)await call('student/sync',{key:info.key,state:null},s.ck);s.gone=1;s.round=5;return}
  let v;for(;;){v=(await call('student/fight',{key:info.key,state:{...me,paint,round}},s.ck)).j;if(!v.waiting)break;await wait(500)}
  if(v.closed||v.error){s.closed=round+(v.error||'');break}
  if(round>2){s.foes.push(v.rival.seat);stats.fights++;if(v.ghost)stats.ghost++;
   const live=Match.order([{seat,life:me.life},...peers].filter(q=>q.life>0&&!q.ended).sort((a,b)=>a.seat<b.seat?-1:1),round),at=live.findIndex(q=>q.seat===seat);if((live[at^1]||live[0]).seat!==v.rival.seat)stats.mis++}
  me.life=v.life;me.botDamage=v.botDamage;s.round=round;if(v.ended)break;
  // The monsters stay for a fixed time; a real browser keeps reporting meanwhile.
  if(Match.raidDue(round)&&me.life)for(const until=Date.now()+Match.raidTime;Date.now()<until;){await sync(round);await wait(Math.min(1500,Math.max(0,until-Date.now())))}}
 me.ended=true;await call('student/sync',{key:info.key,state:null},s.ck)}
let peak=0;await Promise.race([Promise.all(S.map(play)),wait(480000)]);
for(const g of Object.values(rooms)){const f=g.map(s=>{const m={};s.foes.slice(0,g.length-1).forEach(x=>m[x]=(m[x]||0)+1);return Object.keys(m).length+'/'+Math.min(g.length-1,s.foes.length)});console.log('방',g.length+'명(늦게 '+g.filter(s=>s.i>=N-LATE).length+', 나감 '+g.filter(s=>s.gone).length+') 유령AI',g[0].ai,'시작',(g[0].t/1000).toFixed(0)+'s','끝난 라운드',g.map(s=>s.round+(s.closed?'c'+s.closed:'')).join(','),'한 바퀴 다른 상대',[...new Set(f)].join(' '),'특별전 조별 카드 R6',new Set(g.flatMap(s=>(s.cards||[]).filter(c=>c.startsWith('6:')))).size)}
const q=(a,p)=>a.length?a.sort((x,y)=>x-y)[Math.floor(a.length*p)].toFixed(0):'-';
for(const k of ['sync','fight','start'])console.log(k,'n',lat.filter(l=>l[0].endsWith(k)).length,'중앙',q(lat.filter(l=>l[0].endsWith(k)).map(l=>l[1]),.5),'99%',q(lat.filter(l=>l[0].endsWith(k)).map(l=>l[1]),.99),'최대',q(lat.filter(l=>l[0].endsWith(k)).map(l=>l[1]),.99999),'ms');
console.log('퀴즈를 고른 학생',S.filter(s=>s.quiz).length,'부활템을 끼운 학생',S.filter(s=>s.relics).length);console.log('배정',S.filter(s=>s.size).length,'/',N,'예고와 다른 상대',stats.mis,'/',stats.fights,'특별전 수령',stats.ex,'오류',errs,'소요',((Date.now()-t0)/1000).toFixed(0)+'s');process.exit(0)
