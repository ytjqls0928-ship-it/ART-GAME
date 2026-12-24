// Mock battles. Run after `node mito-server/prepare.mjs`. Approximate: random finished items from 6 units up, no inspirations.
// node sim.mjs <seed> decks <size>              every reference deck against the others
// node sim.mjs <seed> field <id,id,...>         one line-up against all reference decks
// node sim.mjs <seed> vs <id,id,...> <id,id,...>  one line-up against another
// TRY='야수주의=8,18,25' node sim.mjs ...        try effect numbers without editing the game
// Output: win % with all 2-star / with 1- and 2-cost units at 3-star. 5-10 points can be noise. Split long runs across processes.
import {Atelier as A,Match as M,Studio as X} from '../engine.gen.js';
const P=A.painters,[,,seed,mode,...vs]=process.argv,rnd=M.rng(+seed),R=n=>Math.floor(rnd()*n);
const fin=X.all.map((x,i)=>i).filter(i=>X.all[i].parts);const pick3=()=>{const a=[];while(a.length<3){const x=fin[R(fin.length)];if(!a.includes(x))a.push(x)}return a};
// ordered cores: early (5), then 7, 8, 9
const D={
 르네:{5:[8,9,7,10,11],7:[8,9,24,7,11,12,6],8:[8,9,24,7,11,12,6,16],9:[8,9,24,7,10,11,12,13,6]},
 인상:{5:[25,0,1,2,8],7:[25,0,1,2,26,27,8],8:[25,0,1,2,26,27,8,16],9:[25,0,1,2,29,27,28,8,16]},
 사실인상:{5:[39,37,38,0,2],7:[39,37,38,29,0,2,8],8:[39,37,38,29,0,2,25,8],9:[39,37,38,29,0,2,25,26,27]},
 야수:{5:[43,45,44,8,21],7:[43,45,46,47,44,21,22],8:[43,45,46,47,44,21,22,8],9:[43,45,46,47,44,21,22,8,16]},
 초현실:{5:[53,54,55,39,38],7:[53,54,55,56,57,39,18],8:[53,54,55,56,57,39,18,38],9:[53,54,55,56,57,39,18,38,16]},
 팝아트:{5:[58,59,60,16,38],7:[58,59,60,61,62,16,38],8:[58,59,60,61,62,16,38,20],9:[58,59,60,61,62,16,38,20,8]},
 바로크:{5:[15,16,18,19,9],7:[15,16,18,19,20,8,14],8:[15,16,18,19,20,8,14,39],9:[15,16,18,19,20,8,14,39,24]},
 낭만:{5:[34,35,33,16,8],7:[34,35,33,36,16,8,7],8:[34,35,33,36,16,8,7,24],9:[34,35,33,36,16,8,7,24,9]},
 신고전:{5:[31,17,14,8,7],7:[31,17,14,32,8,7,16],8:[31,17,14,32,8,7,16,15],9:[31,17,14,32,8,7,16,15,24]}};
Object.assign(D.르네,{6:[8,9,7,10,11,24]});Object.assign(D.인상,{6:[25,0,1,2,26,8]});Object.assign(D.사실인상,{6:[39,37,38,0,2,8]});Object.assign(D.야수,{6:[43,45,46,44,21,8]});Object.assign(D.초현실,{6:[53,54,55,56,39,38]});Object.assign(D.팝아트,{6:[58,59,60,61,16,38]});Object.assign(D.바로크,{6:[15,16,18,19,20,8]});Object.assign(D.낭만,{6:[34,35,33,36,16,8]});Object.assign(D.신고전,{6:[31,17,14,32,8,7]});
const st={이성:()=>2,저코삼성:i=>P[i].c<=2?3:2};
const ds=ids=>{const t=ids.filter(i=>P[i].role==='탱커'),c=ids.filter(i=>P[i].role!=='탱커'&&P[i].role!=='수호요정').sort((a,b)=>P[b].c-P[a].c).slice(0,2);return {ids,t,c}};
const rg=d=>({c:d.c[R(d.c.length)],t:d.t[R(d.t.length)],ci:pick3(),ti:pick3()});
function team(d,s,g){const u=Array(37).fill(null);const f=[1,2,3,4,5,6,0],m=[8,9,10,11,12,7],b=[22,23,24,25,26,21,27];const sh=a=>{for(let i=a.length-1;i>0;i--){const k=R(i+1);[a[i],a[k]]=[a[k],a[i]]}};sh(f);sh(m);sh(b);
 for(const i of d.ids){const r=P[i].role;u[r==='탱커'||(i===17&&d.ids.includes(31))?f.pop():r==='전사'?m.pop():b.pop()]={id:i,star:s(i),gear:-1,items:g&&i===g.c?g.ci:g&&i===g.t?g.ti:[]}}
 return {units:u,gifts:[],paint:30,level:d.ids.length,round:22}}

const items=n=>n>5;
const duel=(a,b,s)=>{const x=ds(a),y=ds(b),it=items(a.length),X1=team(x,s,it?rg(x):null),Y1=team(y,s,it?rg(y):null),f=R(2);return M.duel(f?Y1:X1,f?X1:Y1,M.rng(R(1e9))).winner===f};
function field(ids,size,s,n){let w=0,t=0;for(const k in D){for(let q=0;q<n;q++){w+=duel(ids,D[k][size],s);t++}}return w/t}

for(const t of (process.env.TRY||'').split(';').filter(Boolean)){const [k,v]=t.split('=');if(!A.effects[k])throw Error('없는 시너지 '+k);A.effects[k][1]=v.split(',').map(Number)}
const pct=f=>Object.values(st).map(s=>Math.round(100*f(s))+'%').join(' / '),ids=t=>t.split(',').map(Number),nm=a=>a.map(i=>P[i].name).join(',');
const run=(a,b,s,n)=>{let w=0;for(let i=0;i<n;i++)w+=duel(a,b,s);return w/n};
if(mode==='decks'){const z=vs[0];for(const k in D)console.log(k,pct(s=>{let w=0,n=0;for(const j in D)if(j!==k){w+=run(D[k][z],D[j][z],s,12);n++}return w/n}))}
else if(mode==='field'){const a=ids(vs[0]);console.log(nm(a),pct(s=>field(a,a.length,s,20)))}
else if(mode==='vs'){const [a,b]=vs.map(ids);console.log(nm(a),'vs',nm(b),pct(s=>run(a,b,s,150)))}
else console.log('decks | field | vs');
