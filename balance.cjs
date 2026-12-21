// node balance.cjs > balance.json. Reproducible, paired-side tests of fixed lineups.
const fs=require('node:fs');
const {A,C,S}=Function(fs.readFileSync('artists.js','utf8')+'\n'+fs.readFileSync('combat.js','utf8')+';return {A:Atelier,C:Combat,S:Studio}')();
const builds=A.builds.map(([name,ids])=>({name,ids}));
builds.push({name:'뒤샹·추상',ids:[48,49,50,51,52,8,16,20]});
builds.push({name:'조각가·추상',ids:[8,16,24,7,48,49,50,51]});
let seed;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function board({name,ids},gear){
 const p=A.plans[name];
 const cards=p?A.planGroup(p,p.spots):ids.map(A.unit);
 const owner={units:Array(37).fill(null),level:8,paint:50,gifts:[],technique:name==='초현실주의'?'auto':null};
 const tank=cards.find(x=>A.roles[x.id]==='탱커')||cards[0];
 const carry=cards.filter(x=>x!==tank).sort((a,b)=>A.painters[b.id].baseAtk-A.painters[a.id].baseAtk)[0];
 for(const u of cards){
  const front=['탱커','전사'].includes(A.roles[u.id]);
  const cells=Array.from({length:14},(_,j)=>j+(front?0:14)).filter(i=>!owner.units[i]);
  const i=cells[Math.floor(Math.random()*cells.length)];
  owner.units[i]={...u,star:2,items:gear?(u===tank?[8]:u===carry?[20]:[]):[]};
 }
 return owner;
}
function fight(home,away){
 const teams=[home,away].map((p,side)=>{
  const g=p.units.filter(Boolean);
  return p.units.flatMap((u,j)=>u?[{side,pos:side?27-j:28+j,id:u.id,role:A.roles[u.id],...A.stats(u,g,p,j)}]:[])
 });
 const tick=C.create(teams,{attack:A.strike,move(){},effect(){},heal(){}});
 for(let i=0;i<1201;i++){const r=tick();if(r)return +(r==='승리')}
 throw Error('timeout')
}
function pair(a,b,start,gearA,gearB){
 seed=start;const x=board(a,gearA),y=board(b,gearB);
 const s=seed,first=fight(x,y);seed=s;const second=fight(y,x);
 return [first+1-second,first+second];
}
const reps=Number(process.env.N||60),result=[];
for(const [left,right] of [[0,0],[1,1],[1,0]]){
 let home=0,n=0;
 const rows=builds.map(({name})=>({name,wins:0,total:0}));
 for(let i=0;i<builds.length;i++)for(let j=left===right?i+1:0;j<builds.length;j++){
  if(i===j)continue;
  for(let k=0;k<reps;k++){
   const [w,h]=pair(builds[i],builds[j],177123+i*8071+j*577+k*167,left,right);
   rows[i].wins+=w;rows[i].total+=2;
   if(left===right){rows[j].wins+=2-w;rows[j].total+=2}
   home+=h;n+=2;
  }
 }
 result.push({left,right,n,home,rows});
}
console.log(JSON.stringify(result,null,2))
