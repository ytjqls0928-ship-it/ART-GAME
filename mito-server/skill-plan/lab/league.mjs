// Twelve reference decks against each other in four growth conditions. Run through run.mjs.
import {use} from './plan.mjs';import {M,D,seed,R,team,opt} from './base.mjs';
const [i4,rounds]=[process.argv[2],+process.argv[3]||4],[part,parts]=i4.split('/').map(Number),K=Object.keys(D),out={};
for(let g=0;g<rounds;g++){const G=g*parts+part;opt.fit=G%2===1;
 for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(const mode of 'ABCE')for(const v of ['now','plan']){
  use(v);seed(G*100003+i*1009+j*131+mode.charCodeAt(0));
  const r=M.duel(team(D[K[i]],mode),team(D[K[j]],mode),M.rng(R(1e9))),o=out[v]??={time:0,n:0,decks:{}};o.time+=r.time;o.n++;
  for(const [k,x] of [[K[i],0],[K[j],1]]){const q=o.decks[k]??=[0,0];q[0]+=r.winner===x;q[1]++}}}
console.log(JSON.stringify(out));
