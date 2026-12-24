function poolTools(painters,unit,choices,getRound){
// Each limit is per artist. The practice server reads the same table.
const stockRules={"limits":[48,30,21,15,10],"decks":[[9,15,8,11,20,16,7,6],[16,2,21,20,22,23,0,1],[16,15,19,12,20,18,7,6]]};
// One row per player level. Columns are 1 through 5 paint per card.
const odds=[
 [100, 0, 0, 0, 0],
 [100, 0, 0, 0, 0],
 [ 75,25, 0, 0, 0],
 [ 55,30,15, 0, 0],
 [ 45,33,20, 2, 0],
 [ 30,40,25, 5, 0],
 [ 16,30,43,10, 1],
 [ 15,20,32,30, 3],
 [ 10,17,25,33,15],
 [  1, 4,15,30,50]
];
function shopWeights(level,available){
 const row=odds[level-1].map((w,i)=>available[i]?w:0);
 const total=row.reduce((sum,w)=>sum+w,0);
 if(!total||total===100)return row;
 // Missing tiers (in particular locked 5-costs) must not boost 4-costs.
 // Split the missing weight among the available 1–3 costs in their base ratio.
 const common=row[0]+row[1]+row[2];
 return row.map((w,i)=>common&&i>=3?w:w+(100-total)*w/(common||total))
}
function copies(u){return 3**(u.star-1)}
function availableStock(group){
 const left=painters.map(p=>stockRules.limits[p.c-1]);
 for(const p of group)if(p.life>0&&!p.ended){
  if(p.reserved!=null)left[p.reserved]-=p.reservedCount||1;
  for(const u of p.units)if(u)left[u.id]-=copies(u)
 }
 painters.forEach((p,id)=>{if(p.retired)left[id]=0});
 return left
}
function weightedArtist(ids,left){
 const total=ids.reduce((sum,i)=>sum+left[i],0);
 let n=Math.random()*total;
 return ids.find(i=>(n-=left[i])<0)
}
// Equal school weight for a full tier, retaining proportional depletion within it.
function drawArtist(ids,left,level,random=Math.random){
 const sizes=new Map(),school=id=>painters[id].tags[0];
 if(level<=3)for(const id of ids)sizes.set(school(id),(sizes.get(school(id))||0)+1);
 const weight=id=>Math.max(0,left[id])/(sizes.get(school(id))||1);
 let n=random()*ids.reduce((s,id)=>s+weight(id),0);
 return ids.find(id=>(n-=weight(id))<0)
}
function starter(random=Math.random){
 const pool=painters.flatMap((p,id)=>p.c===1&&!p.retired?[id]:[]);
 return pool[Math.floor(random()*pool.length)]
}
function botRoster(humans){
 const left=availableStock(humans);
 const r=Math.max(getRound(),...humans.map(p=>p.round||1));
 return stockRules.decks.slice(0,4-humans.length).map((deck,i)=>{
  const life=Math.max(0,100-humans.reduce((s,p)=>s+(p.botDamage?.[i]||0),0));
  const units=Array(37).fill(null),level=Math.min(8,3+Math.floor((Math.max(3,r)-3)/5));
  if(life){
   const positions=[3,9,18,4,13,21,23,24].slice(0,level);
   for(const [j,pos] of [...positions,28].entries()){
    const id=deck[j%8];
    let star=pos===28?1:1+Number(r>=7+j*2)+Number(r>=21+j*3);
    while(star&&left[id]<3**(star-1))star--;
    if(!star)continue;
    units[pos]={...unit(id),star};left[id]-=copies(units[pos])
   }
  }
  return {name:['수련정원','별빛화가','황금붓'][i],seat:'bot'+i,bot:true,botId:i,life,units,level,pic:[8,10,9][i],paint:[32,19,45][i],gifts:[]}
 })
}
return {drawArtist,starter,stockRules,odds,shopWeights,copies,availableStock,weightedArtist,botRoster}}
