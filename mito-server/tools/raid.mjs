// How long do the ink monsters hold out? Run after `node mito-server/prepare.mjs`.
//   node raid.mjs [games per team]
// Teams are what a class might plausibly field at 1-5, 2-5 … 5-5: weak, usual and strong. Seconds are fight time only.
import {Atelier as A,Combat,Match as M,Studio as X} from '../engine.gen.js';
const n=+process.argv[2]||60,rnd=M.rng(7),R=k=>Math.floor(rnd()*k);
const decks=[[8,9,24,7,11,12,6,16],[25,0,1,2,26,27,8,16],[39,37,38,2,25,0,8,26],[77,45,46,44,21,22,8,47],[53,54,55,56,57,39,18,38],[58,59,60,16,38,61,62,20],[15,16,18,19,20,8,14,39],[34,35,33,36,16,8,7,24],[31,17,14,32,8,7,16,15]];
// [units, share at 2 stars, share at 3 stars among 1-2 costs, finished items on the field]
const teams={약함:[[2,0,0,0],[4,.2,0,1],[5,.5,0,2],[6,.7,0,3],[7,.8,0,4]],보통:[[3,.1,0,1],[5,.5,0,2],[6,.85,0,4],[7,1,.1,5],[8,1,.3,7]],강함:[[4,.4,0,1],[6,.8,0,3],[7,1,.2,5],[8,1,.4,7],[9,1,.6,9]]};
const allow=M.raidTicks*.05;
function team(deck,[size,two,three,items]){
 const u=Array(37).fill(null),front=[3,2,4,1,5,6,0],mid=[10,9,11,8,12],back=[24,23,25,22,26,21,27];
 const ids=[...deck];for(let i=ids.length-1;i>0;i--){const k=R(i+1);[ids[i],ids[k]]=[ids[k],ids[i]]}
 // Cheap artists come first in a real game.
 const pick=ids.sort((a,b)=>A.painters[a].c+rnd()*1.5-A.painters[b].c-rnd()*1.5).slice(0,size);if(size>8)pick.push([42,29,6].find(i=>!pick.includes(i)));
 for(const id of pick){const role=A.painters[id].role,at=(role==='탱커'?front:role==='전사'?mid:back).shift();
  u[at]={id,star:A.painters[id].c<3&&rnd()<three?3:rnd()<two?2:1,gear:-1,items:[]}}
 for(let k=0;k<items;k++){const w=u.filter(x=>x&&x.items.length<3),x=w[R(w.length)],i=X.finished[R(X.finished.length)];if(x&&!x.items.includes(i))x.items.push(i)}
 return {units:u,gifts:[],paint:20,level:size,round:1}
}
function fight(p,foe){
 const sides=[p,foe].map((q,side)=>{const g=q.units.slice(0,28).filter(Boolean);
  return q.units.slice(0,28).flatMap((u,j)=>u?[{side,id:u.id,pos:side?27-j:28+j,role:u.monster?'괴물':A.roles[u.id],...A.stats(u,g,q,j)}]:[])});
 const tick=Combat.create(sides,{move(){},effect(){},heal(){},attack:(...a)=>A.strike(...a,rnd)},rnd);
 for(let i=1;i<=1200;i++){const r=tick();if(r)return [r!=='패배',i*.05,sides[0].filter(u=>u.hp>0).length/sides[0].length]}
 return [false,60,0]
}
for(let s=0;s<5;s++)for(const [name,rows] of Object.entries(teams)){
 const out=[];for(const d of decks)for(let i=0;i<n;i++)out.push(fight(team(d,rows[s]),M.raid(s*6+5)));
 const t=out.filter(o=>o[0]).map(o=>o[1]).sort((a,b)=>a-b),q=f=>(t[Math.floor(f*(t.length-1))]??0).toFixed(1);
 console.log((s+1)+'-5',name,'물리침',Math.round(100*out.filter(o=>o[0]&&o[1]<=allow).length/out.length)+'%','시간',q(.1),q(.5),q(.9),'남은 아군',Math.round(100*out.reduce((a,o)=>a+o[2],0)/out.length)+'%')
}
