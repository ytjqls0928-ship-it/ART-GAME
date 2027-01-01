// Win rates of whole decks with the items their artists recommend. Run after `node mito-server/prepare.mjs`.
//   node mito-server/tools/decks.mjs league 3         twelve reference decks against each other (one school each, allies filled in)
//   node mito-server/tools/decks.mjs combos 2         the strongest mixed line-ups known, against the twelve
//   node mito-server/tools/decks.mjs revival 400      what each revived masterpiece adds over a third recommended item
// Add the mito-server folder of another prepared copy of the repository to see "there -> here", for example the rules before a change.
// Four growth conditions: A all 2 stars, B the same but 5-cost artists 1 star, C 4 and 5 cost 1 star, E 1 cost 3 stars.
// Inspirations are left out, so treat 3 points as noise (league 5 takes about a minute).
import {execFile} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath,pathToFileURL} from 'node:url';
const me=fileURLToPath(import.meta.url),here=path.join(import.meta.dirname,'..'),[,,job='league',size='',other='',part='']=process.argv;
const D={인상:[8,25,16,0,1,2,29,27],후기인상:[4,39,5,3,41,25,42,0],야수:[46,77,45,47,44,4,5,3],초현실:[75,54,55,56,57,70,52,73],팝아트:[58,59,76,60,61,62,52,73],다다:[70,71,72,52,55,73,74,50],르네상스:[8,9,16,24,10,7,11,6],로코코:[65,21,22,23,25,27,1,29],바로크:[67,15,16,18,66,19,20,39],신고전:[31,17,14,32,63,21,22,23],낭만:[68,33,34,35,36,64,31,17],사실:[69,37,38,39,29,25,1,27]};
const more={입체추상:[50,51,48,49,74,73,8,7],인상2:[25,16,26,28,0,2,29,1],르네2:[8,9,13,24,12,7,11,6],초현실2:[53,54,55,56,57,39,30,75]};
const mixed={'인상6 바로2':[27,1,2,25,28,29,18,67],'초현5 후기3':[54,75,57,53,55,4,3,5],'초현6 바로2':[56,75,57,53,54,55,19,15],'낭만6 바로2':[35,64,33,34,68,36,15,19],'팝5 후기3':[59,58,61,76,62,3,4,5],'팝5 로코3':[59,61,58,60,62,65,22,21],'초현6 로코2':[75,54,55,56,57,53,21,22],'낭만6 로코2':[68,33,34,35,36,64,21,22],'팝6 신고2':[58,76,62,61,60,59,32,31],'로코4 신고4':[65,21,22,23,31,32,17,63]};
const wear={탱커:[45,47,50,51,52],전사:[44,45,46,47,50],명사수:[44,48,53],마법사:[48,49,53],수호요정:[48,49,51,53]},K=Object.keys(D);
if(!part){
 const ask=dir=>Promise.all([0,1,2,3].map(i=>new Promise((ok,no)=>execFile(process.execPath,[me,job,size||'-',dir,i+'/4'],{maxBuffer:1e9},(e,out)=>e?no(e):ok(JSON.parse(out)))))).then(a=>a.reduce((x,y)=>{for(const k in y)x[k]=x[k]?x[k].map((n,i)=>n+y[k][i]):y[k];return x}));
 const now=await ask(here),was=other&&await ask(path.resolve(other)),pc=a=>100*a[0]/a[1],show=(k,f)=>(was?f(was,k)+' → ':'')+f(now,k);
 if(job==='revival'){const all=JSON.parse(JSON.stringify(Object.keys(now)));for(const role in wear)for(const x of wear[role]){const k=role+x;if(all.includes(k))console.log(role.padEnd(5),x,show(k,(t,q)=>(d=>(d>0?'+':'')+d.toFixed(0))(pc(t[q])-pc(t[role+0]))))}}
 else for(const k of Object.keys(now).filter(k=>k!=='time'))console.log(k.padEnd(9),show(k,(t,q)=>pc(t[q]).toFixed(0)+'%'));
 if(now.time)console.log('전투',show('time',(t,q)=>(t[q][0]/t[q][1]/1000).toFixed(1)+'초'));
}else{
 const {Atelier:A,Match:M,Studio}=await import(pathToFileURL(path.join(other,'engine.gen.js'))),Skills=vm.runInNewContext(fs.readFileSync(path.join(other,'../games/mitochess/skills.js'),'utf8')+';Skills',{Atelier:A,Studio});
 const P=A.painters,[p4,parts]=part.split('/').map(Number),n=+size||{league:3,combos:2,revival:400}[job],out={};
 let q=1;const seed=x=>{q=x%2147483648;for(let z=0;z<6;z++)rnd()},rnd=()=>(q=(q*1103515245+12345)%2147483648)/2147483648,R=x=>Math.floor(rnd()*x);
 const star=(m,c)=>m==='A'?2:m==='B'?(c===5?1:2):m==='C'?(c>=4?1:2):c===1?3:c>=4?1:2,kit=i=>Skills.items(i).slice(0,3),seals=new Set([41,42,25,0]);
 const any=()=>{const a=[];while(a.length<3){const x=Studio.finished[R(36)];if(!a.includes(x))a.push(x)}return a};
 // One tank and one carry wear three items each; `focus` gives one artist a fixed set instead.
 const team=(ids,mode,fit=true,focus)=>{const u=Array(37).fill(null),sh=a=>{for(let i=a.length-1;i>0;i--){const k=R(i+1);[a[i],a[k]]=[a[k],a[i]]}return a},f=sh([1,2,3,4,5,6,0]),m=sh([8,9,10,11,12,7]),b=sh([22,23,24,25,26,21,27]);
  const t=ids.filter(i=>P[i].role==='탱커'),c=ids.filter(i=>!['탱커','수호요정'].includes(P[i].role)).sort((a,b)=>P[b].c-P[a].c).slice(0,2),ci=c[R(c.length)],ti=t.length?t[R(t.length)]:-1,one=fit?kit(ci):any(),two=fit&&ti>=0?kit(ti):any(),trio=[4,5].every(i=>ids.includes(i));let left=ids.includes(3)&&trio?4:trio?1:0;
  for(const i of ids){const r=P[i].role,o={id:i,star:star(mode,P[i].c),gear:-1,items:i===focus?.id?focus.items:i===ci?one:i===ti?two:[]};if(left&&seals.has(i)){o.seal=true;left--}u[r==='탱커'?f.pop():r==='전사'?m.pop():b.pop()]=o}
  return {units:u,gifts:[],paint:30,level:8,round:22,seals:4}};
 const add=(k,won)=>{const o=out[k]??=[0,0];o[0]+=won;o[1]++};
 if(job==='league')for(let g=p4;g<n*parts;g+=parts)for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(const m of 'ABCE'){seed(g*100003+i*1009+j*131+m.charCodeAt(0));
  const r=M.duel(team(D[K[i]],m,g%2===1),team(D[K[j]],m,g%2===1),M.rng(R(1e9)));add(K[i],r.winner===0);add(K[j],r.winner===1);out.time??=[0,0];out.time[0]+=r.time;out.time[1]++}
 if(job==='combos')for(const [j,[name,ids]] of Object.entries(mixed).entries())for(const m of 'ABCE')for(const [w,k] of K.entries())for(let s=0;s<n;s++){if((j+w+s)%parts!==p4)continue;
  seed(j*7919+w*131+s*17+m.charCodeAt(0));const side=R(2),a=team(ids,m),b=team(D[k],m);add(name,M.duel(side?b:a,side?a:b,M.rng(R(1e9))).winner===side)}
 if(job==='revival'){const home={};for(const ids of [...Object.values(D),...Object.values(more)])for(const i of ids)home[i]??=ids;
  for(const role in wear){const ids=P.flatMap((p,i)=>!p.retired&&p.role===role&&home[i]?[i]:[]);
   for(let w=p4;w<n;w+=parts){const id=ids[w%ids.length],k=K[(w*5+Math.floor(w/12))%12],m='ABCE'[(w>>2)%4];
    for(const x of [0,...wear[role]]){const own=kit(id);seed(w*4373+role.charCodeAt(0));const s=R(2),a=team(home[id],m,true,{id,items:x?[own[0],own[1],x]:own}),b=team(D[k].filter(i=>i!==id),m);
     add(role+x,M.duel(s?b:a,s?a:b,M.rng(R(1e9))).winner===s)}}}}
 console.log(JSON.stringify(out))}
