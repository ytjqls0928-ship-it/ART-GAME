// Runs one test in four processes and prints a table. First: node build.mjs
//   node run.mjs league 5      the twelve decks       node run.mjs combos 3       strong mixtures
//   node run.mjs artists 6     skills and items       node run.mjs revival 400    the ten revived masterpieces
//   node run.mjs quiz 1        the prism inspiration with a quiz
import {execFile} from 'node:child_process';import {fileURLToPath} from 'node:url';import {LAB} from './base.mjs';
const [,,job='league',n='']=process.argv,file=fileURLToPath(new URL(job+'.mjs',import.meta.url));
const add=(a,b)=>typeof a==='number'?a+b:Array.isArray(a)?a.map((x,i)=>x+b[i]):Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,k in a?k in b?add(a[k],b[k]):a[k]:b[k]]));
const T=(await Promise.all([0,1,2,3].map(i=>new Promise((ok,no)=>execFile(process.execPath,[file,i+'/4',n],{maxBuffer:1e9},(e,out)=>e?no(e):ok(JSON.parse(out))))))).reduce(add);
const pc=([w,k])=>(100*w/k).toFixed(0),name={B:'한 방',S:'연타',M:'기술',H:'회복',T:'버팀'};
if(job==='league'){for(const k in T.now.decks)console.log(k.padEnd(6),pc(T.now.decks[k]),'→',pc(T.plan.decks[k]));console.log('전투',(T.now.time/T.now.n/1000).toFixed(1),'→',(T.plan.time/T.plan.n/1000).toFixed(1)+'초')}
if(job==='combos')for(const k in T.now)console.log(k.padEnd(8),pc(T.now[k]),'→',pc(T.plan[k]));
if(job==='artists')for(const t of 'BSMHT')for(const v of ['now','plan']){const o=T[v][t],z=o.none;console.log(name[t],v.padEnd(4),'스킬 몫',pc([z.skill,z.skill+z.hit])+'%','한 번도 못 씀',pc([z.never,z.n])+'%','한 판에',(z.casts/z.n).toFixed(1)+'번','| 승률',Object.entries(o).map(([k,s])=>k+' '+pc([s.win,s.n])).join(' '))}
if(job==='revival')for(const x in T.plan)if(x!=='0')console.log(LAB.relics[x-44][0].padEnd(12),Object.keys(T.plan[x]).map(r=>r+' '+['now','plan'].map(v=>(d=>(d>0?'+':'')+d.toFixed(0))(100*T[v][x][r][0]/T[v][x][r][1]-100*T[v][0][r][0]/T[v][0][r][1])).join(' / ')).join('   '));
if(job==='quiz')for(const k in T.now)console.log(k.padEnd(18),pc(T.now[k]),'→',pc(T.plan[k]));
