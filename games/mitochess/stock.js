function poolTools(painters,unit,choices,getRound){
// Each limit is per artist. The practice server reads the same table.
const stockRules={"limits":[48,30,21,10,10],"decks":[[9,15,8,11,20,16,7,6],[16,2,21,20,22,23,0,1],[16,15,19,12,20,18,7,6]]};
// One row per player level. Columns are 1 through 5 paint per card.
// The table is a promise: stock, unlocks and other players never change it (the teacher's rule).
const odds=[
 [100, 0, 0, 0, 0],
 [100, 0, 0, 0, 0],
 [ 75,25, 0, 0, 0],
 [ 55,30,15, 0, 0],
 [ 45,33,21, 1, 0],
 [ 31,40,26, 3, 0],
 [ 19,33,42, 5, 1],
 [ 20,29,38,10, 3],
 [ 16,26,36,14, 8],
 [ 11,20,33,20,16]
];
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
// Every movement in a tier has the same chance, however many artists it has or copies are left (the teacher's rule).
// Artists of one movement and tier split that chance evenly.
function shares(ids,left){
 const open=ids.filter(id=>left[id]>0),sizes={},school=id=>painters[id].tags[0];
 for(const id of open)sizes[school(id)]=(sizes[school(id)]||0)+1;
 const raw=open.map(id=>1/sizes[school(id)]),total=raw.reduce((a,b)=>a+b,0);
 return new Map(open.map((id,i)=>[id,raw[i]/total]))
}
// Undefined only when no copy is left at all.
function drawArtist(ids,left,random=Math.random){
 const all=[...shares(ids,left)];
 let n=random();
 return (all.find(([,w])=>(n-=w)<0)??all.at(-1))?.[0]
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
return {drawArtist,shares,starter,stockRules,odds,copies,availableStock,botRoster}}
