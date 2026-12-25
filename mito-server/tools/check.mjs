// Rule regression check. Run after `node mito-server/prepare.mjs`; the last line must be OK.
import assert from 'node:assert';
import {Atelier as A,Match as M,Dream,poolTools} from '../engine.gen.js';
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
// unlock workshop
const G=(ids,st=2)=>{const w=Array(37).fill(null);ids.forEach((id,j)=>w[j]={id,star:st,gear:-1});return w};
assert.equal(A.workshopGoal(G([8,9,7,10]))[0],true);assert.equal(A.workshopGoal(G([8,9,7]))[0],false);
// handoff regression: 사실주의 1 / 3 / 4, 인상 1
for(const [n,g,b,pi] of [[1,'활성',0,20],[3,'은',null,40],[4,'금',45,60]]){const u=[39,37,38,29].slice(0,n).map(id=>({id,star:1,gear:-1}));console.log('사실',n,A.synergyGrade('사실주의',u),A.mainRate('사실주의',u),A.value('사실주의',n));}
console.log('인상1',JSON.stringify(A.synergyGrade('인상주의',[{id:0,star:1}])));
// saved board containing the retired artist still fights
M.duel({units:G([40,39,37]),gifts:[],paint:0,level:3},{units:G([8,9]),gifts:[],paint:0,level:3},M.rng(1));
for(const [n,ids] of A.builds){assert(!ids.includes(40));const g=ids.map(id=>({id,star:1,gear:-1}));console.log(n,[...new Set(g.flatMap(u=>sub(P[u.id])))].filter(t=>A.value(t,A.count(g,t))).map(t=>t+A.count(g,t)).join(' '))}
assert.deepEqual([2,3,5].map(n=>A.value('야수주의',n)),[10,20,28]);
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
const {formationLimit}=await import('../league.js'),screen=fs.readFileSync(new URL('../../games/mitochess/board.js',import.meta.url),'utf8');
const draftSeconds=+screen.match(/timing=\{[^}]*draft:(\d+)/)[1];
for(let r=1;r<=30;r++)assert.equal(formationLimit(r),90000+([7,14,20].includes(r)?draftSeconds*1000:0),'배치 제한 '+r);
console.log('OK');
