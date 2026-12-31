// Worth of the prism inspiration "quiz" beside today's prism cards: win rate of a deck with the card against the same deck without it. Run through run.mjs.
import {use,type,kits} from './plan.mjs';import {A,M,Studio,D,P,seed,R,team,opt} from './base.mjs';
const [part,parts]=process.argv[2].split('/').map(Number),rounds=+process.argv[3]||1,K=Object.keys(D),fin=Studio.finished,out={now:{},plan:{}};opt.fit=true;
const wear={44:'전사 명사수',45:'전사 탱커',46:'전사',47:'전사 탱커',48:'명사수 마법사 수호요정',49:'수호요정 마법사',50:'탱커 전사',51:'탱커 수호요정',52:'탱커',53:'명사수'};
const some=(list,n)=>{const a=[...list],b=[];while(b.length<n)b.push(a.splice(R(a.length),1)[0]);return b};
const cost=u=>P[u.id].c*10+u.star,free=t=>t.units.filter(u=>u&&!u.items.length).sort((a,b)=>cost(b)-cost(a));
const fit=(id,x)=>{const k=kits[type[id]].indexOf(x);return k<0?0:5-k};
// The player gives a completed item to the strongest artist without items that can use it.
const wearIt=(t,list)=>{let best=null;for(const x of list)for(const [i,u] of free(t).slice(0,4).entries()){const s=fit(u.id,x)*2-i;if(!best||s>best.s)best={s,u,x}}best.u.items=[best.x]};
const revive=(t,list)=>{const f=free(t);let best=null;for(const x of list)for(const [i,u] of f.entries()){const s=wear[x].split(' ').includes(P[u.id].role)?20-i:-i;if(!best||s>best.s)best={s,u,x}}best.u.items=[best.x]};
const make=(a,b)=>fin.find(x=>{const r=Studio.all[x].from||Studio.all[x].parts||Studio.all[x].recipe;return r&&(r[0]===a&&r[1]===b||r[0]===b&&r[1]===a)});
const card=n=>t=>{t.gifts=[48+n]};
const cards={'없음':()=>{},'맞힘: 부활템 셋 중 하나':t=>revive(t,some(Object.keys(wear).map(Number),3)),'맞힘: 무작위 부활템':t=>revive(t,some(Object.keys(wear).map(Number),1)),'못 맞힘: 완성 넷 중 하나':t=>wearIt(t,some(fin,4)),
 '야외 화구함 (재료 4)':t=>{const m=[R(8),R(8),R(8),R(8)],ways=[[0,1,2,3],[0,2,1,3],[0,3,1,2]].map(w=>[make(m[w[0]],m[w[1]]),make(m[w[2]],m[w[3]])]).filter(w=>w.every(x=>x!=null)&&w[0]!==w[1]),f=free(t)[0];if(!ways.length)return;f.items=ways.sort((a,b)=>fit(f.id,b[0])+fit(f.id,b[1])-fit(f.id,a[0])-fit(f.id,a[1]))[0]},
 '청동 주조 (체력 13%)':card(1),'강렬한 붓질 (공격 11%)':card(2),'점묘의 리듬 (속도 13%)':card(23),'마지막 터치':card(17),'임파스토':card(15),'목탄 밑그림':card(16),'혼합 매체':card(14)};
let k=0;for(let g=0;g<rounds;g++)for(let i=0;i<12;i++)for(let j=0;j<12;j++)if(i!==j)for(const m of 'ABCE'){if(k++%parts!==part)continue;
 for(const v of ['now','plan']){use(v);for(const [n,c] of Object.entries(cards)){seed(k*6007+g);const s=R(2),a=team(D[K[i]],m),b=team(D[K[j]],m),q=R(1e9);c(a);
  const o=out[v][n]??=[0,0];o[0]+=M.duel(s?b:a,s?a:b,M.rng(q)).winner===s;o[1]++}}}
console.log(JSON.stringify(out));
