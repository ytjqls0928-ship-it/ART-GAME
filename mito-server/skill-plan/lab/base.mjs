// Shared pieces for the measurements: decks, growth conditions, items, seeds.
import {LAB,Atelier as A,Match as M,Studio,Combat} from './lab.gen.mjs';
import {Skills} from './skills.gen.mjs';
export {LAB,A,M,Studio,Combat,Skills};
export const P=A.painters,N=P.map(p=>p.name);
export const D={인상:[8,25,16,0,1,2,29,27],후기인상:[4,39,5,3,41,25,42,0],야수:[46,77,45,47,44,4,5,3],초현실:[75,54,55,56,57,70,52,73],팝아트:[58,59,76,60,61,62,52,73],다다:[70,71,72,52,55,73,74,50],르네상스:[8,9,16,24,10,7,11,6],로코코:[65,21,22,23,25,27,1,29],바로크:[67,15,16,18,66,19,20,39],신고전:[31,17,14,32,63,21,22,23],낭만:[68,33,34,35,36,64,31,17],사실:[69,37,38,39,29,25,1,27]};
// Homes for artists that no reference deck uses.
export const X={입체추상:[50,51,48,49,74,73,8,7],인상2:[25,16,26,28,0,2,29,1],르네2:[8,9,13,24,12,7,11,6],초현실2:[53,54,55,56,57,39,30,75]};
export const home={};for(const [k,v] of [...Object.entries(D),...Object.entries(X)])for(const i of v)home[i]??=k;
export const live=P.flatMap((p,i)=>p.retired?[]:[i]);
let q=1;export const seed=n=>{q=n%2147483648;for(let z=0;z<6;z++)rnd()};export const rnd=()=>(q=(q*1103515245+12345)%2147483648)/2147483648,R=n=>Math.floor(rnd()*n);
const fin=Studio.finished;export const pick=()=>{const a=[];while(a.length<3){const x=fin[R(fin.length)];if(!a.includes(x))a.push(x)}return a};
const seals=new Set([41,42,25,0]);export const star=(m,c)=>m==='A'?2:m==='B'?(c===5?1:2):m==='C'?(c>=4?1:2):c===1?3:c>=4?1:2;
export const opt={fit:false,kit:null};
export const kitOf=i=>(opt.kit?.[i]||Skills.items(i)).slice(0,3);
// focus: {id,items} gives one artist a fixed set; the usual tank and carry keep random ones.
export function team(ids,mode,focus,level=8,round=22){const u=Array(37).fill(null),sh=a=>{for(let i=a.length-1;i>0;i--){const k=R(i+1);[a[i],a[k]]=[a[k],a[i]]}return a},f=sh([1,2,3,4,5,6,0]),m=sh([8,9,10,11,12,7]),b=sh([22,23,24,25,26,21,27]);
 const t=ids.filter(i=>P[i].role==='탱커'),c=ids.filter(i=>!['탱커','수호요정'].includes(P[i].role)).sort((a,b)=>P[b].c-P[a].c).slice(0,2),ci=c[R(c.length)],ti=t.length?t[R(t.length)]:-1,set1=opt.fit&&ci!=null?kitOf(ci):pick(),set2=opt.fit&&ti>=0?kitOf(ti):pick(),trio=[4,5].every(i=>ids.includes(i));let left=ids.includes(3)&&trio?4:trio?1:0;
 for(const i of ids){const r=P[i].role,o={id:i,star:star(mode,P[i].c),gear:-1,items:i===ci?set1:i===ti?set2:[]};if(focus&&i===focus.id)o.items=focus.items;if(left&&seals.has(i)){o.seal=true;left--}u[r==='탱커'?f.pop():r==='전사'?m.pop():b.pop()]=o}
 return {units:u,gifts:[],paint:30,level,round,seals:4}}
