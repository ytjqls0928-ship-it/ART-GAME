// The strongest mixed line-ups found among 462, against the twelve decks in four growth conditions. Run through run.mjs.
import {use} from './plan.mjs';import {M,D,seed,R,team,opt} from './base.mjs';
const [part,parts]=process.argv[2].split('/').map(Number),n=+process.argv[3]||3,K=Object.keys(D),out={now:{},plan:{}};opt.fit=true;
const list={'인상6 바로2':[27,1,2,25,28,29,18,67],'초현5 후기3':[54,75,57,53,55,4,3,5],'초현6 바로2':[56,75,57,53,54,55,19,15],'낭만6 바로2':[35,64,33,34,68,36,15,19],'팝5 후기3':[59,58,61,76,62,3,4,5],'팝5 로코3':[59,61,58,60,62,65,22,21],'초현6 로코2':[75,54,55,56,57,53,21,22],'낭만6 로코2':[68,33,34,35,36,64,21,22],'팝6 신고2':[58,76,62,61,60,59,32,31],'인상6 사실2':[0,26,28,29,27,2,37,39]};
for(const [j,[name,t]] of Object.entries(list).entries())for(const m of 'ABCE')for(const [q,k] of K.entries())for(let s=0;s<n;s++){if((j+q+s)%parts!==part)continue;
 for(const v of ['now','plan']){use(v);seed(j*7919+q*131+s*17+m.charCodeAt(0));const f=R(2),a=team(t,m),b=team(D[k],m),o=out[v][name]??=[0,0];o[0]+=M.duel(f?b:a,f?a:b,M.rng(R(1e9))).winner===f;o[1]++}}
console.log(JSON.stringify(out));
