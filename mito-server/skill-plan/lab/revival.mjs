// Worth of the ten revived masterpieces: the wearer's third recommended item is replaced by one. Run through run.mjs.
import {use} from './plan.mjs';import {M,D,X,P,home,live,seed,R,team,kitOf,opt} from './base.mjs';
const [part,parts]=process.argv[2].split('/').map(Number),n=+process.argv[3]||400,all={...D,...X},K=Object.keys(D),out={now:{},plan:{}};opt.fit=true;
const wear={탱커:[45,47,50,51,52],전사:[44,45,46,47,50],명사수:[44,48,53],마법사:[48,49,53],수호요정:[48,49,51,53]};
out.now[0]={};out.plan[0]={};for(const role in wear){const ids=live.filter(i=>P[i].role===role);
 for(let q=part;q<n;q+=parts){const id=ids[q%ids.length],k=K[(q*5+Math.floor(q/12))%12],mode='ABCE'[(q>>2)%4];
  for(const v of ['now','plan'])for(const x of [0,...wear[role]]){use(v);const kit=kitOf(id);seed(q*4373+role.charCodeAt(0));
   const s=R(2),a=team(all[home[id]],mode,{id,items:x?[kit[0],kit[1],x]:kit}),b=team(D[k].filter(i=>i!==id),mode),o=(out[v][x]??={})[role]??=[0,0];
   o[0]+=M.duel(s?b:a,s?a:b,M.rng(R(1e9))).winner===s;o[1]++}}}
console.log(JSON.stringify(out));
