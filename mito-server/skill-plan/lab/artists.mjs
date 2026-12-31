// What each artist does in a fight without items, with the recommended ones and with one kind only; "off" keeps it from casting. Run through run.mjs.
import {use,type} from './plan.mjs';
import {LAB,M,D,X,home,live,seed,R,team,kitOf} from './base.mjs';
const [part,parts]=process.argv[2].split('/').map(Number),rivals=+process.argv[3]||6,all={...D,...X},out={},K=Object.keys(D);
const fam={atk:[20,17,14],spell:[13,12,15],speed:[41,18,39],body:[10,8,29]},kinds=['none','fit','off','atk','spell','speed','body'];
let cur;const mine=a=>a.id===cur.id&&a.side===cur.side;
LAB.hit=(a,b,n,soak)=>{if(mine(a)){if(a.casting||a.id===45&&!a.basic)cur.skill+=n+soak;else cur.hit+=n+soak}
 const g=b.gift;if(g&&soak){cur.skill+=Math.min(soak,g.left);g.left-=Math.min(soak,g.left)}};
LAB.cast=a=>{if(mine(a))cur.casts++};
LAB.heal=(a,n)=>{if(mine(a))cur.skill+=n};
LAB.shield=(a,t,n)=>{if(mine(a))(t.gift??={left:0}).left+=n};
LAB.start=teams=>{for(const u of teams.flat())u.gift=null};
let k=0;for(const id of live)for(const mode of 'ABCE')for(let r=0;r<rivals;r++){const o=(r*5+id)%12;
 if(k++%parts!==part||all[home[id]]===D[K[o]])continue;
 for(const v of ['now','plan'])for(const kind of kinds){use(v);
  seed(k*7919+13);const side=R(2),items=kind==='none'?[]:kind==='fit'||kind==='off'?kitOf(id):fam[kind];LAB.mute=kind==='off'?u=>u.id===id&&u.side===side:null;
  const a=team(all[home[id]],mode,{id,items}),b=team(D[K[o]].filter(i=>i!==id),mode);cur={id,side,casts:0,skill:0,hit:0};
  const won=M.duel(side?b:a,side?a:b,M.rng(R(1e9))).winner===side,s=((out[v]??={})[type[id]]??={})[kind]??={n:0,win:0,never:0,casts:0,skill:0,hit:0};
  s.n++;s.win+=won;s.never+=!cur.casts;s.casts+=cur.casts;s.skill+=cur.skill;s.hit+=cur.hit}}
console.log(JSON.stringify(out));
