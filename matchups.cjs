const fs=require('node:fs');
const {A,C}=Function(fs.readFileSync('artists.js','utf8')+'\n'+fs.readFileSync('combat.js','utf8')+';return {A:Atelier,C:Combat}')();
const {roles,plans,planGroup,stats,strike}=A;
const roster=Object.values(plans).concat([{
 spots:[[1,8],[2,9],[3,24],[4,13],[15,7],[16,6],[23,10],[25,11]],brush:6,shield:8
}]);
// Recommended lineup against randomized role-appropriate rows. Alternate the side each time.
const seedStart=3919;
let state=seedStart;
const rand=()=>((state=1664525*state+1013904223>>>0)/4294967296);
Math.random=rand;
function deploy(plan,side,change){
 const owner={units:Array(37).fill(null),gifts:[],paint:35,level:8};
 const placed=new Set();
 const sample=new Map(planGroup(plan,plan.spots).map(u=>[u.id,u]));
 for(const [slot,id] of plan.spots){
  let pos=slot;
  if(change){
   const choices=Array.from({length:14},(_,i)=>i+(['탱커','전사'].includes(roles[id])?0:14)).filter(i=>!placed.has(i));
   pos=choices[Math.floor(rand()*choices.length)];placed.add(pos);
  }
  owner.units[pos]={...sample.get(id),star:2,gear:id===plan.brush?0:id===plan.shield?1:-1}
 }
 const g=owner.units.filter(Boolean);
 return owner.units.flatMap((u,i)=>u?[{id:u.id,role:roles[u.id],side,pos:side?27-i:28+i,...stats(u,g,owner,i)}]:[])
}
function duel(a,b,side,randomized){
 const teams=[];teams[side]=deploy(a,side,popRun);teams[1-side]=deploy(b,1-side,randomized);
 const tick=C.create(teams,{attack:strike,move(){},heal(){},effect(){}});
 for(let i=0;i<1200;i++){
  const result=tick();if(result)return (result==='승리')===!side;
 }
 throw Error('timeout')
}
const runs=+(process.env.N||300);
// N=500 node matchups.cjs pop: compare completed Pop Art with ten lineups.
// Both sides use shuffled positions in their role rows in this mode.
const popRun=process.argv[2]==='pop';
const labels=[...Object.keys(plans),'르네상스'];
if(popRun){
 const others=A.builds.slice(1,6);
 labels.push('로코코','바로크','신고전주의','낭만주의','사실주의');
 others.forEach(([,ids],i)=>roster.push({
  spots:ids.map((id,j)=>[j,id]),brush:[23,19,14,36,29][i],shield:[16,8,31,8,39][i]
 }))
}
console.log('상대 순서 · '+labels.join(' | '));
for(let i=0;i<Object.keys(plans).length;i++){
 if(popRun&&roster[i]!==plans.팝아트)continue;
 const row=[];
 let total=0;
 for(let j=0;j<roster.length;j++){
  if(i===j){row.push('-');continue}
  let won=0;
  for(let r=0;r<runs;r++){
   state=seedStart*9973+r*119+17;
   won+=Number(duel(roster[i],roster[j],r%2,true))
  }
  total+=won;
  row.push((won/runs*100).toFixed(1))
 }
 const trials=runs*(roster.length-1);
 console.log(labels[i],row.join(' | '),total+'/'+trials,(total*100/trials).toFixed(2)+'%')
}
